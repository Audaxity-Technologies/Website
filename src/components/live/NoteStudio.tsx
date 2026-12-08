import { useEffect, useId, useRef, useState } from "react";
import {
  AlertTriangle,
  Highlighter,
  Pause,
  Play,
  Search,
  Sigma,
  Volume2,
} from "lucide-react";
import { useReducedMotion } from "./useOnScreen";
import { CycleDiagram } from "./deck/slide-visuals";

/**
 * Two things a note can do that a transcript cannot, demonstrated one at a
 * time instead of side by side.
 *
 * The first version put the note in one column and its controls in another.
 * On anything narrower than a desktop that stacks, so the play button ended
 * up a screen below the thing it moves: you pressed it, and the effect
 * happened off-screen above. The demonstration was there and nobody could
 * see it happen.
 *
 * So each capability is now a panel of its own, with a heading saying what
 * to do, and the control that starts it sits in the same frame as the thing
 * it changes. The lecture's toolbar is sticky inside the note, so the play
 * button and the beat it is speaking stay visible however far the note has
 * scrolled itself.
 *
 *   **It teaches itself back.** The note walks its own parts, marking each
 *   one and explaining it. Not reading the page aloud: pointing at it.
 *   Every beat is anchored to an element that exists.
 *
 *   **The course answers.** Cited back to the class and minute it came
 *   from — and when the course does not cover it, that is the answer. A
 *   tutor that quietly fills gaps is worse than none at all when a student
 *   is being examined on the output, so the refusal is on the page.
 */

type Anchor = "explain" | "diagram" | "define" | "stress" | "wrong";

const BEATS: { anchor: Anchor; say: string }[] = [
  {
    anchor: "explain",
    say: "Start here. Three turns of the cycle, and the thing to follow is the carbon — not any one molecule.",
  },
  {
    anchor: "diagram",
    say: "Now look at the arrow coming back round on the right. That one arrow is the entire reason this is called a cycle.",
  },
  {
    anchor: "define",
    say: "Regeneration is the word she used for it. Five of the six G3P go into rebuilding RuBP.",
  },
  {
    anchor: "stress",
    say: "She said this twice in the class and wrote it on the board. If you keep one line from today, keep this one.",
  },
  {
    anchor: "wrong",
    say: "And this is where most of the room went wrong in the questions afterwards. Six are made. One is yours.",
  },
];

const ASKS: {
  q: string;
  a: string;
  sources?: string[];
  refused?: boolean;
}[] = [
  {
    q: "Why does only one G3P leave?",
    a: "Six G3P are made across three turns, but five are needed to regenerate RuBP so the cycle can run again. The sixth is the net product — the one the plant actually keeps.",
    sources: ["Class 7 · 24:10", "Chapter 8 · figure 8.4"],
  },
  {
    q: "What's on the exam from this unit?",
    a: "Your teacher said next week's exam depends on the Calvin cycle specifically, and to review the Chapter 8 flowcharts before anything else. Unit 2 point 4 is the syllabus line it maps to.",
    sources: ["Class 7 · 31:14", "Unit 2 syllabus · point 4"],
  },
  {
    q: "How does this connect to the light reactions?",
    a: "The light reactions produced the ATP and NADPH and nothing else — no sugar. The Calvin cycle is where that energy is spent: nine ATP and six NADPH per three turns.",
    sources: ["Class 5 · 11:38", "Class 7 · 02:40"],
  },
  {
    q: "Will this be in the practical exam?",
    a: "Your course material doesn't cover the practical assessment for this unit. Nothing in the seven classes so far or the syllabus mentions it — ask your teacher rather than taking an answer from me.",
    refused: true,
  },
];

const VOICES = ["English (India)", "हिन्दी", "English (UK)"];
const STYLES = ["Detailed", "Simple", "Exam-focused", "By example"];

export function NoteStudio() {
  const id = useId();
  const reduced = useReducedMotion();
  const [beat, setBeat] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [asked, setAsked] = useState(0);
  const [voice, setVoice] = useState(0);
  const [style, setStyle] = useState(0);
  const noteRef = useRef<HTMLDivElement>(null);

  /* The lecture walks itself. Each beat holds long enough to be read. */
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(
      () =>
        setBeat((b) => {
          if (b + 1 >= BEATS.length) {
            setPlaying(false);
            return b;
          }
          return b + 1;
        }),
      beat < 0 ? 300 : 4200,
    );
    return () => window.clearTimeout(timer);
  }, [playing, beat]);

  /*
   * The note moves to the part being explained, as it would for a reader.
   *
   * Scrolled by hand rather than with scrollIntoView, which also scrolls the
   * page and would yank the window every beat.
   */
  useEffect(() => {
    if (beat < 0 || reduced) return;
    const box = noteRef.current;
    const el = box?.querySelector<HTMLElement>(
      `[data-anchor="${BEATS[beat]!.anchor}"]`,
    );
    if (!box || !el) return;
    box.scrollTo({
      top: el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2,
      behavior: "smooth",
    });
  }, [beat, reduced]);

  const live = (anchor: Anchor) => beat >= 0 && BEATS[beat]!.anchor === anchor;
  const answer = ASKS[asked]!;

  function toggle() {
    if (playing) return setPlaying(false);
    if (beat + 1 >= BEATS.length) setBeat(-1);
    setPlaying(true);
  }

  return (
    <div className="note-demos">
      {/* ------------------------------------------------ the note, teaching */}
      <section className="note-demo" aria-labelledby={`${id}-lecture`}>
        <div className="note-demo-intro">
          <p className="note-demo-step">One</p>
          <h3 id={`${id}-lecture`}>Press play. The note teaches the class.</h3>
          <p>
            It moves to each part of the page, marks it, and explains that part
            — the way a teacher points at a board. It never reads the note aloud
            to you.
          </p>
          <div className="note-chip-row" role="group" aria-label="Voice">
            {VOICES.map((v, index) => (
              <button
                key={v}
                type="button"
                aria-pressed={voice === index}
                onClick={() => setVoice(index)}
              >
                {v}
              </button>
            ))}
          </div>
          <div
            className="note-chip-row"
            role="group"
            aria-label="Explanation style"
          >
            {STYLES.map((s, index) => (
              <button
                key={s}
                type="button"
                aria-pressed={style === index}
                onClick={() => setStyle(index)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="note-player">
          <div className="note-player-bar">
            <button type="button" className="note-play" onClick={toggle}>
              {playing ? (
                <>
                  <Pause size={14} aria-hidden /> Pause
                </>
              ) : (
                <>
                  <Play size={14} aria-hidden />{" "}
                  {beat < 0 ? "Play the lecture" : "Resume"}
                </>
              )}
            </button>
            <span className="note-beat-count">
              {beat < 0
                ? `BIO-101 · Class 7 · ${BEATS.length} beats`
                : `Beat ${beat + 1} of ${BEATS.length}`}
            </span>
          </div>

          <p className="note-saying" aria-live="polite" data-idle={beat < 0}>
            <Volume2 size={15} aria-hidden />
            <span>
              {beat < 0
                ? "Nothing is being said yet. Press play and watch the page move."
                : BEATS[beat]!.say}
            </span>
          </p>

          <article className="note-doc" ref={noteRef} aria-label="Class note">
            <header className="note-doc-head">
              <span>BIO-101 · Class 7 · 11 March</span>
              <h4>Why it is called a cycle</h4>
            </header>

            <p data-anchor="explain" data-live={live("explain")}>
              Across three turns, three CO₂ enter and six G3P are made. The
              thing to follow is the carbon, not any one molecule — the
              molecules are rearranged constantly, and the count is the only
              part that stays honest.
            </p>

            <figure data-anchor="diagram" data-live={live("diagram")}>
              <CycleDiagram />
              <figcaption>
                Drawn in class at 09:14, and again at 17:02 with the
                regeneration arrow added.
              </figcaption>
            </figure>

            <dl data-anchor="define" data-live={live("define")}>
              <dt>Regeneration</dt>
              <dd>
                Rebuilding RuBP from five of the six G3P, so the next turn has
                something to start from.
              </dd>
              <dt>Net product</dt>
              <dd>The single G3P that leaves the cycle per three turns.</dd>
            </dl>

            <p className="note-formula">
              <Sigma size={14} aria-hidden /> 3 CO₂ + 9 ATP + 6 NADPH → 1 G3P
            </p>

            <p
              className="note-stress"
              data-anchor="stress"
              data-live={live("stress")}
            >
              <Highlighter size={14} aria-hidden />
              <span>
                <strong>She stressed this:</strong> follow the carbon, not the
                molecule.
              </span>
            </p>

            <p
              className="note-wrong"
              data-anchor="wrong"
              data-live={live("wrong")}
            >
              <AlertTriangle size={14} aria-hidden />
              <span>
                <strong>Commonly got wrong:</strong> that all six G3P leave the
                cycle. Five of them never go anywhere.
              </span>
            </p>
          </article>
        </div>
      </section>

      {/* ------------------------------------------------ the course, asked */}
      <section className="note-demo" aria-labelledby={`${id}-ask`}>
        <div className="note-demo-intro">
          <p className="note-demo-step">Two</p>
          <h3 id={`${id}-ask`}>
            Ask the course. Check where it answered from.
          </h3>
          <p>
            Seven classes, the slides and the syllabus, searched together. Every
            answer cites the class and the minute, so a student can go back and
            hear it said.
          </p>
          <p className="note-demo-nudge">
            Try the last one. The course doesn’t cover it.
          </p>
        </div>

        <div className="note-asker">
          <div className="note-ask-list" role="group" aria-label="Questions">
            {ASKS.map((item, index) => (
              <button
                key={item.q}
                type="button"
                aria-pressed={asked === index}
                onClick={() => setAsked(index)}
              >
                <Search size={13} aria-hidden />
                {item.q}
              </button>
            ))}
          </div>
          <div
            className="note-answer"
            data-refused={answer.refused ?? false}
            aria-live="polite"
          >
            <p>{answer.a}</p>
            {answer.sources ? (
              <ul className="classroom-sources">
                {answer.sources.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            ) : (
              <p className="note-refusal-note">
                No source, and no answer invented to fill the gap. That is the
                behaviour, not a failure of it.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
