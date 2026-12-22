import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, MicOff, Quote } from "lucide-react";
import { useOnScreen, useReducedMotion } from "@/components/live/useOnScreen";
import { LiveOrb, type OrbMode } from "./LiveOrb";
import { newLevels, type Levels } from "./orbLevels";

/**
 * Audaxity Live, the way it runs in the app: you speak, the orb listens,
 * searches what you recorded, and answers aloud with the words it came from.
 *
 * The talk here is scripted, but the orb is the app's own and moves to the
 * levels it is given. "Use my voice" hands it the visitor's microphone
 * instead, as the app's browser preview does: it only draws, and nothing is
 * recorded or sent.
 */

type Turn = {
  key: string;
  chip: string;
  you: string;
  answer: string;
  source: { when: string; where: string; quote: string };
};

const TURNS: Turn[] = [
  {
    key: "promise",
    chip: "What did I promise Priya?",
    you: "What did I promise Priya?",
    answer: "You said you would send her the invoice by Friday.",
    source: {
      when: "Tuesday, 4:12 pm",
      where: "Call with Priya",
      quote: "I’ll send you the invoice by Friday.",
    },
  },
  {
    key: "hindi",
    chip: "Kal Ma ne kya kaha tha?",
    you: "Kal Ma ne kya kaha tha?",
    answer: "Unhone kaha tha, lab ko phone kar dena, report ke liye.",
    source: {
      when: "Yesterday, 6:20 pm",
      where: "Call with Ma",
      quote: "Kal lab ko phone kar dena, report ke liye.",
    },
  },
  {
    key: "advice",
    chip: "Should I pay the agency upfront?",
    you: "Should I pay the agency upfront?",
    answer:
      "Last time you did, the video came two weeks late. You said: milestones only.",
    source: {
      when: "February",
      where: "Review after demo day",
      quote: "Never pay an agency a hundred percent upfront.",
    },
  },
];

type Phase = "idle" | "listening" | "thinking" | "speaking" | "shown";

const STATUS: Record<Phase, string> = {
  idle: "Tap a question",
  listening: "Listening…",
  thinking: "Thinking…",
  speaking: "Speaking…",
  shown: "Listening…",
};

const ORB: Record<Phase, OrbMode> = {
  idle: "idle",
  listening: "listening",
  thinking: "thinking",
  speaking: "speaking",
  shown: "listening",
};

const words = (text: string) => text.split(" ");

export function LiveTalk() {
  const reduced = useReducedMotion();
  const { ref, onScreen, intersecting } = useOnScreen<HTMLDivElement>(0.3);

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [said, setSaid] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [mic, setMic] = useState<"off" | "on" | "refused">("off");

  const levels = useRef<Levels>(newLevels());
  const timers = useRef<number[]>([]);
  const phaseRef = useRef<Phase>("idle");
  const stopMic = useRef<(() => void) | null>(null);

  const turn = TURNS[index]!;

  const clear = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  const after = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const enter = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  }, []);

  /** Play one turn from the first word to the source. */
  const play = useCallback(
    (i: number) => {
      const t = TURNS[i]!;
      const you = words(t.you);
      const answer = words(t.answer);

      clear();
      setIndex(i);
      setSaid(0);
      setAnswered(0);

      if (reduced) {
        setSaid(you.length);
        setAnswered(answer.length);
        enter("shown");
        return;
      }

      enter("listening");

      let at = 500;

      you.forEach((_, w) => after((at += 230), () => setSaid(w + 1)));
      after((at += 650), () => enter("thinking"));
      after((at += 1500), () => enter("speaking"));
      answer.forEach((_, w) => after((at += 190), () => setAnswered(w + 1)));
      after((at += 500), () => enter("shown"));
      after((at += 4200), () => play((i + 1) % TURNS.length));
    },
    [after, clear, enter, reduced],
  );

  // Run while the room is in view; settle when it is not.
  const started = useRef(false);

  useEffect(() => {
    if (mic === "on") return;

    if (intersecting && !started.current) {
      started.current = true;
      play(index);
    }

    if (!intersecting && started.current && !reduced) {
      started.current = false;
      clear();
    }
  }, [intersecting, mic, play, index, clear, reduced]);

  useEffect(() => clear, [clear]);

  // A made-up voice for the scripted talk: enough to make the orb move the
  // way it does for a real one. The app's own browser demo does the same.
  useEffect(() => {
    if (mic === "on" || reduced) return;

    let t = Math.random() * 10;

    const id = window.setInterval(() => {
      t += 0.08;

      const env = Math.min(
        1,
        Math.max(0, 0.35 + 0.45 * Math.sin(t * 2.1) + 0.25 * Math.sin(t * 7.3)),
      );
      const lv = levels.current;
      const p = phaseRef.current;

      lv.mic =
        p === "listening" ? [env, env * 0.8, env, env * 0.6] : [0, 0, 0, 0];
      lv.voice =
        p === "speaking" ? [env, env * 0.8, env, env * 0.6] : [0, 0, 0, 0];
    }, 80);

    return () => window.clearInterval(id);
  }, [mic, reduced]);

  const endMic = useCallback(() => {
    stopMic.current?.();
    stopMic.current = null;
    levels.current.mic = [0, 0, 0, 0];
    setMic("off");
    started.current = false;
  }, []);

  const startMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const context = new AudioContext();
      const analyser = context.createAnalyser();

      analyser.fftSize = 256;
      context.createMediaStreamSource(stream).connect(analyser);

      const bins = new Uint8Array(analyser.frequencyBinCount);
      const mean = (from: number, to: number) => {
        let sum = 0;

        for (let i = from; i < to; i += 1) sum += bins[i]!;

        return Math.min(1, (sum / (to - from) / 255) * 1.8);
      };

      const id = window.setInterval(() => {
        analyser.getByteFrequencyData(bins);
        levels.current.mic = [
          mean(1, 48),
          mean(1, 6),
          mean(6, 24),
          mean(24, 64),
        ];
        levels.current.voice = [0, 0, 0, 0];
      }, 80);

      stopMic.current = () => {
        window.clearInterval(id);
        stream.getTracks().forEach((track) => track.stop());
        void context.close();
      };

      clear();
      setSaid(0);
      setAnswered(0);
      enter("listening");
      setMic("on");
    } catch {
      setMic("refused");
    }
  };

  useEffect(() => () => stopMic.current?.(), []);

  // Leaving the room ends the microphone, as leaving the app's does.
  useEffect(() => {
    if (!intersecting && mic === "on") endMic();
  }, [intersecting, mic, endMic]);

  const you = words(turn.you).slice(0, said).join(" ");
  const answer = words(turn.answer).slice(0, answered).join(" ");
  const live = mic === "on";

  return (
    <div ref={ref} className="talk" data-phase={phase} data-mic={mic}>
      <div className="talk-room">
        <p className="talk-pill">
          <i /> Audaxity Live
        </p>

        <div className="talk-orb">
          <LiveOrb
            mode={live ? "listening" : ORB[phase]}
            levels={levels}
            paused={!onScreen}
            still={reduced}
          />
        </div>

        <p className="talk-status">
          {live ? "Listening to you…" : STATUS[phase]}
        </p>

        <div className="talk-lines" aria-live="polite">
          {live ? (
            <p className="talk-note">
              The orb is moving to your voice. Nothing is recorded or sent.
            </p>
          ) : (
            <>
              <p className="talk-you" data-on={said > 0}>
                {you || " "}
              </p>
              <p className="talk-answer" data-on={answered > 0}>
                {answer || " "}
              </p>
            </>
          )}
        </div>

        <figure className="talk-source" data-on={!live && phase === "shown"}>
          <Quote size={15} aria-hidden />
          <div>
            <blockquote>“{turn.source.quote}”</blockquote>
            <figcaption>
              {turn.source.where}, {turn.source.when}
            </figcaption>
          </div>
        </figure>
      </div>

      <div className="talk-side">
        <ul className="talk-chips">
          {TURNS.map((t, i) => (
            <li key={t.key}>
              <button
                type="button"
                aria-pressed={!live && i === index}
                onClick={() => {
                  if (live) endMic();
                  started.current = true;
                  play(i);
                }}
              >
                {t.chip}
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="talk-mic"
          aria-pressed={live}
          onClick={live ? endMic : startMic}
        >
          {live ? <MicOff size={18} /> : <Mic size={18} />}
          {live ? "Stop" : "Move it with your voice"}
        </button>
        {mic === "refused" && (
          <p className="talk-refused" role="status">
            The microphone was not allowed, so the orb keeps to its own script.
          </p>
        )}
      </div>
    </div>
  );
}
