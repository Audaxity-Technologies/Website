import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  AlertTriangle,
  BookOpen,
  Highlighter,
  LoaderCircle,
  MessageCircle,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sigma,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";
import { useReducedMotion } from "./useOnScreen";
import { CycleDiagram } from "./deck/slide-visuals";
import content from "@/content/note-demo.json";

type Language = "en" | "hi";
type Mode = "read" | "listen" | "ask";
type Playback = "idle" | "loading" | "playing" | "paused" | "ended" | "error";
type Clip = { kind: "lecture" | "answer"; index: number; language: Language };
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult:
    | ((event: {
        results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
      }) => void)
    | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
  stop(): void;
}
type VoiceWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
const MODES = [
  { id: "read", label: "Read", icon: BookOpen },
  { id: "listen", label: "Listen", icon: Volume2 },
  { id: "ask", label: "Ask", icon: MessageCircle },
] as const;
const time = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Public sample: real Kokoro audio, with note highlighting driven by the audio. */
export function NoteStudio() {
  const id = useId();
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<Mode>("read");
  const [language, setLanguage] = useState<Language>("en");
  const [beat, setBeat] = useState(-1);
  const [playback, setPlayback] = useState<Playback>("idle");
  const [asked, setAsked] = useState(0);
  const [question, setQuestion] = useState("");
  const [heard, setHeard] = useState("");
  const [unmatched, setUnmatched] = useState(false);
  const [message, setMessage] = useState("");
  const [micSupported, setMicSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const noteRef = useRef<HTMLElement>(null);
  const recognitionRef = useRef<Recognition | null>(null);
  const clipRef = useRef<Clip | null>(null);
  const requestRef = useRef(0);
  const answer = content.questions[asked]!;
  const active = beat >= 0 ? content.beats[beat] : undefined;
  const busy = playback === "playing" || playback === "loading";

  useEffect(() => {
    const voiceWindow = window as VoiceWindow;
    setMicSupported(
      Boolean(
        voiceWindow.SpeechRecognition || voiceWindow.webkitSpeechRecognition,
      ),
    );
    const audio = audioRef.current;
    return () => {
      requestRef.current += 1;
      audio?.pause();
      const recognition = recognitionRef.current;
      recognitionRef.current = null;
      recognition?.abort();
    };
  }, []);

  useEffect(() => {
    if (mode !== "listen" || beat < 0) return;
    const box = noteRef.current;
    const target = box?.querySelector<HTMLElement>(
      `[data-anchor="${content.beats[beat]!.anchor}"]`,
    );
    if (!box || !target) return;
    box.scrollTo({
      top: target.offsetTop - box.clientHeight / 2 + target.clientHeight / 2,
      behavior: reduced ? "instant" : "smooth",
    });
  }, [beat, mode, reduced]);

  function stop() {
    requestRef.current += 1;
    clipRef.current = null;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    }
    recognitionRef.current?.abort();
    recognitionRef.current = null;
    setListening(false);
    setPlayback("idle");
    setElapsed(0);
    setDuration(0);
    setMessage("");
  }

  async function startClip(clip: Clip) {
    const audio = audioRef.current;
    if (!audio) return;
    const request = ++requestRef.current;
    clipRef.current = clip;
    setMessage("");
    setPlayback("loading");
    setElapsed(0);
    setDuration(0);
    if (clip.kind === "lecture") setBeat(clip.index);
    audio.src = (
      clip.kind === "lecture"
        ? content.beats[clip.index]!
        : content.questions[clip.index]!
    ).audio[clip.language];
    try {
      await audio.play();
    } catch (error) {
      if (
        request !== requestRef.current ||
        (error instanceof DOMException && error.name === "AbortError")
      )
        return;
      setPlayback("error");
      setMessage("Audio could not start. Press play to try again.");
    }
  }

  function changeMode(next: Mode) {
    stop();
    setHeard("");
    setUnmatched(false);
    setMode(next);
  }
  function changeLanguage(next: Language) {
    if (language === next) return;
    stop();
    setLanguage(next);
    setBeat(-1);
    setHeard("");
    setUnmatched(false);
  }
  function changeTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % 3
        : event.key === "ArrowLeft"
          ? (index + 2) % 3
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? 2
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    changeMode(MODES[next]!.id);
    document.getElementById(`${id}-${MODES[next]!.id}`)?.focus();
  }

  function toggle(kind: Clip["kind"]) {
    const audio = audioRef.current;
    if (!audio) return;
    if (clipRef.current?.kind === kind && busy) {
      requestRef.current += 1;
      audio.pause();
      setPlayback("paused");
      return;
    }
    if (clipRef.current?.kind === kind && playback === "paused") {
      const request = ++requestRef.current;
      setPlayback("loading");
      void audio.play().catch(() => {
        if (request === requestRef.current) {
          setPlayback("error");
          setMessage("Press play to retry the audio.");
        }
      });
      return;
    }
    recognitionRef.current?.abort();
    if (kind === "lecture") setMode("listen");
    void startClip({ kind, index: kind === "lecture" ? 0 : asked, language });
  }

  function pickQuestion(index: number, spokenQuestion = "") {
    stop();
    setUnmatched(false);
    setAsked(index);
    setHeard(spokenQuestion || content.questions[index]!.question[language]);
    void startClip({ kind: "answer", index, language });
  }

  function ask(text: string) {
    const normalized = text.trim().toLowerCase();
    if (!normalized) return;
    setQuestion("");
    let index: number | undefined;
    if (/practical|प्रैक्टिकल|प्रायोगिक/.test(normalized)) index = 3;
    else if (/exam|revis|परीक्षा|दोहरा|रिविजन/.test(normalized)) index = 1;
    else if (/light|reaction|प्रकाश|atp|nadph/.test(normalized)) index = 2;
    else if (
      /g.?3.?p|g three|जी.*थ्री|five|one|leave|regenerat|calvin|कैल्विन|पाँच|पांच|छह|बाहर|क्यों/.test(
        normalized,
      )
    )
      index = 0;
    else if (/simpl|again|repeat|explain|समझ|फिर|दोबारा|सरल/.test(normalized))
      index = asked;
    if (index !== undefined) {
      pickQuestion(index, text);
      return;
    }
    stop();
    setUnmatched(true);
    setHeard(text);
    setMessage(
      language === "hi"
        ? "इस नमूने में नीचे दिए गए चार सवालों का अभ्यास कर सकते हैं। कोई एक चुनिए या बोलकर पूछिए।"
        : "This preview covers the four sample questions below. Choose one, or ask it in your own words.",
    );
  }

  function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(question);
  }
  function listen() {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    stop();
    const voiceWindow = window as VoiceWindow;
    const Constructor =
      voiceWindow.SpeechRecognition || voiceWindow.webkitSpeechRecognition;
    if (!Constructor) {
      setMessage(
        "Voice input is unavailable in this browser. You can type a question instead.",
      );
      return;
    }
    const recognition = new Constructor();
    recognitionRef.current = recognition;
    recognition.lang = language === "hi" ? "hi-IN" : "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;
      const result = event.results[0];
      if (result?.isFinal) ask(result[0].transcript);
    };
    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) return;
      setListening(false);
      if (event.error !== "aborted")
        setMessage(
          event.error === "not-allowed"
            ? "Microphone access was not granted. Type a question or choose an example."
            : "I couldn’t hear that. Try again, or type your question.",
        );
    };
    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
        setListening(false);
      }
    };
    try {
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      setMessage(
        "Voice input could not start. Type a question or choose an example.",
      );
    }
  }

  const live = (anchor: string) =>
    mode === "listen" && active?.anchor === anchor;
  const playLabel =
    clipRef.current?.kind === "lecture" && busy
      ? "Pause lecture"
      : clipRef.current?.kind === "lecture" && playback === "paused"
        ? "Resume lecture"
        : playback === "ended"
          ? "Replay lecture"
          : "Play lecture";

  return (
    <div className="note-studio">
      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => {
          if (clipRef.current && !audioRef.current?.paused)
            setPlayback("playing");
        }}
        onWaiting={() => {
          if (clipRef.current) setPlayback("loading");
        }}
        onTimeUpdate={() => setElapsed(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => {
          const clip = clipRef.current;
          if (clip?.kind === "lecture" && clip.index + 1 < content.beats.length)
            void startClip({ ...clip, index: clip.index + 1 });
          else setPlayback("ended");
        }}
        onError={() => {
          if (clipRef.current) {
            setPlayback("error");
            setMessage("We couldn’t load the audio. Press play to try again.");
          }
        }}
      />
      <header className="note-studio-header">
        <div>
          <p className="note-studio-context">BIO-101 · Class 7</p>
          <h3>One note. Three ways to learn.</h3>
        </div>
        <span className="note-sample-label">Interactive sample</span>
      </header>
      <div className="note-studio-toolbar">
        <div
          className="note-mode-tabs"
          role="tablist"
          aria-label="Ways to use the note"
        >
          {MODES.map((item, index) => (
            <button
              key={item.id}
              id={`${id}-${item.id}`}
              role="tab"
              type="button"
              aria-selected={mode === item.id}
              aria-controls={`${id}-panel`}
              tabIndex={mode === item.id ? 0 : -1}
              onClick={() => changeMode(item.id)}
              onKeyDown={(e) => changeTab(e, index)}
            >
              <item.icon size={16} aria-hidden />
              {item.label}
            </button>
          ))}
        </div>
        <div
          className="note-language"
          role="group"
          aria-label="Spoken language"
        >
          <span>Spoken language</span>
          {content.languages.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={language === item.id}
              onClick={() => changeLanguage(item.id as Language)}
              lang={item.id}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="note-mode-description">
        <p>
          {mode === "read"
            ? "Read the explanation, follow the diagram, and revisit what your teacher stressed."
            : mode === "listen"
              ? "Hear a female teaching voice explain each part. The matching passage lights up as she speaks."
              : "Talk to your notes, voice to voice, as you would with your teacher. Ask, listen, then follow up."}
        </p>
        {mode === "read" && (
          <button
            className="note-play"
            type="button"
            onClick={() => toggle("lecture")}
          >
            <Play size={15} aria-hidden />
            Play lecture
          </button>
        )}
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${mode}`}
        className="note-study-main"
        data-mode={mode}
      >
        <article
          className="note-doc"
          ref={noteRef}
          aria-label="Sample class note"
          tabIndex={0}
        >
          <header className="note-doc-head">
            <span>Photosynthesis · sample class note</span>
            <h4>Why it is called a cycle</h4>
          </header>
          <p data-anchor="explain" data-live={live("explain")}>
            Across three turns, three CO₂ enter and six G3P are made. Follow the
            carbon through the process: molecules are rearranged, while the
            total carbon is accounted for.
          </p>
          <figure data-anchor="diagram" data-live={live("diagram")}>
            <CycleDiagram />
            <figcaption>
              Follow the regeneration arrow back to the start.
            </figcaption>
          </figure>
          <dl data-anchor="define" data-live={live("define")}>
            <dt>Regeneration</dt>
            <dd>Five of the six G3P rebuild RuBP, ready for the next turn.</dd>
            <dt>Net product</dt>
            <dd>One G3P leaves per three turns.</dd>
          </dl>
          <p className="note-formula">
            <Sigma size={14} aria-hidden />3 CO₂ + 9 ATP + 6 NADPH → 1 G3P
          </p>
          <p
            className="note-stress"
            data-anchor="stress"
            data-live={live("stress")}
          >
            <Highlighter size={14} aria-hidden />
            <span>
              <strong>Teacher’s emphasis:</strong> follow the carbon, not one
              individual molecule.
            </span>
          </p>
          <p
            className="note-wrong"
            data-anchor="wrong"
            data-live={live("wrong")}
          >
            <AlertTriangle size={14} aria-hidden />
            <span>
              <strong>Common mistake:</strong> all six G3P leave. Five stay to
              regenerate RuBP; only one is the net product.
            </span>
          </p>
        </article>
        {mode === "listen" && (
          <aside className="note-tutor" aria-label="Lecture player">
            <div className="note-tutor-heading">
              <Volume2 size={18} aria-hidden />
              <p>
                {language === "hi"
                  ? "हिन्दी में समझिए"
                  : "Let’s understand it together"}
              </p>
            </div>
            <p className="note-voice-caption">
              {language === "hi"
                ? "हिन्दी · शिक्षिका की आवाज़"
                : "English · female teaching voice"}
            </p>
            <div className="note-audio-actions">
              <button
                className="note-play"
                type="button"
                onClick={() => toggle("lecture")}
              >
                {busy && clipRef.current?.kind === "lecture" ? (
                  <Pause size={15} aria-hidden />
                ) : playback === "ended" ? (
                  <RotateCcw size={15} aria-hidden />
                ) : (
                  <Play size={15} aria-hidden />
                )}
                {playLabel}
              </button>
              <span>
                {beat >= 0
                  ? `Part ${beat + 1} of ${content.beats.length}`
                  : "5 short explanations"}
              </span>
            </div>
            <div className="note-audio-progress">
              <progress
                value={elapsed}
                max={duration || 1}
                aria-label="Current explanation progress"
              />
              <span>
                {time(elapsed)} / {time(duration)}
              </span>
            </div>
            <div className="note-teacher-caption" lang={language}>
              <h4>
                {active?.title[language] ||
                  (language === "hi"
                    ? "सुनिए और नोट्स के साथ समझिए"
                    : "Listen and follow the note")}
              </h4>
              <p>
                {active?.speech[language] ||
                  (language === "hi"
                    ? "लेक्चर शुरू कीजिए। जिस हिस्से को समझाया जा रहा है, वह नोट्स में चमकेगा।"
                    : "Press play to hear the explanation. The part being taught is highlighted in the note.")}
              </p>
            </div>
            <div className="note-audio-skip">
              <button
                type="button"
                disabled={beat <= 0}
                onClick={() =>
                  void startClip({ kind: "lecture", index: beat - 1, language })
                }
              >
                <SkipBack size={14} aria-hidden />
                Previous
              </button>
              <button
                type="button"
                disabled={beat >= content.beats.length - 1}
                onClick={() =>
                  void startClip({ kind: "lecture", index: beat + 1, language })
                }
              >
                Next part
                <SkipForward size={14} aria-hidden />
              </button>
            </div>
          </aside>
        )}
        {mode === "ask" && (
          <aside
            className="note-tutor note-conversation"
            aria-label="Talk to the sample note"
          >
            <div className="note-tutor-heading">
              <MessageCircle size={18} aria-hidden />
              <p>Ask. Listen. Ask again.</p>
            </div>
            <p className="note-voice-caption">
              Try a sample question by voice or text.
            </p>
            <form onSubmit={submitQuestion} className="note-question-form">
              <label htmlFor={`${id}-question`}>Your question</label>
              <div>
                <input
                  id={`${id}-question`}
                  value={question}
                  maxLength={300}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={
                    language === "hi"
                      ? "कैल्विन चक्र के बारे में पूछिए…"
                      : "Ask about this note…"
                  }
                />
                <button
                  type="submit"
                  aria-label="Ask this question"
                  disabled={!question.trim()}
                >
                  <Send size={17} aria-hidden />
                </button>
              </div>
            </form>
            <button
              type="button"
              className="note-mic"
              data-listening={listening}
              onClick={listen}
              disabled={!micSupported}
            >
              <Mic size={17} aria-hidden />
              {listening ? "Stop listening" : "Speak your question"}
            </button>
            {!micSupported && (
              <p className="note-input-hint">
                Voice input isn’t available here. Type or choose a question.
              </p>
            )}
            {listening && (
              <p className="note-input-hint" role="status">
                Listening… ask about the sample note.
              </p>
            )}
            <div
              className="note-sample-questions"
              aria-label="Sample questions"
            >
              {content.questions.map((item, index) => (
                <button
                  type="button"
                  key={item.id}
                  aria-pressed={!unmatched && asked === index}
                  onClick={() => pickQuestion(index)}
                  lang={language}
                >
                  {item.question[language]}
                </button>
              ))}
            </div>
            {heard && (
              <p className="note-heard" lang={language}>
                <strong>You asked</strong>
                {heard}
              </p>
            )}
            <div
              className="note-answer"
              data-refused={unmatched || answer.refused}
              lang={language}
              aria-live="polite"
            >
              <p>{unmatched ? message : answer.answer[language]}</p>
              {!unmatched && answer.sources.length > 0 && (
                <ul className="classroom-sources">
                  {answer.sources.map((source) => (
                    <li key={source}>{source}</li>
                  ))}
                </ul>
              )}
              {!unmatched && (
                <button
                  type="button"
                  className="note-answer-play"
                  onClick={() => toggle("answer")}
                >
                  {busy && clipRef.current?.kind === "answer" ? (
                    <Pause size={15} aria-hidden />
                  ) : (
                    <Volume2 size={15} aria-hidden />
                  )}
                  {busy && clipRef.current?.kind === "answer"
                    ? "Pause answer"
                    : playback === "paused" &&
                        clipRef.current?.kind === "answer"
                      ? "Resume answer"
                      : "Hear this answer"}
                </button>
              )}
            </div>
            <p className="note-input-hint">
              This public preview answers the four sample questions above.
              Minutes uses your own course material.
            </p>
          </aside>
        )}
      </div>
      <footer className="note-studio-footer">
        <span role="status">
          {playback === "loading" && (
            <LoaderCircle
              size={13}
              aria-hidden
              className="note-audio-loading"
            />
          )}
          {(!unmatched && message) ||
            "Sample course material · audio plays only when you choose"}
        </span>
      </footer>
    </div>
  );
}
