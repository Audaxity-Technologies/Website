import { useEffect, useId, useState } from "react";
import { Mic, FileText, Volume2, MessagesSquare } from "lucide-react";
import { useOnScreen, useReducedMotion } from "./useOnScreen";
import { CycleDiagram } from "./deck/slide-visuals";

/**
 * What Minutes actually is, in the place people decide whether to read on.
 *
 * The hero used to show a finished class deck, which made the product look
 * like a slide generator — the one thing it is least interesting for. The
 * real shape is a chain: a class is recorded, it becomes a note with the
 * diagram the teacher drew, the note can perform itself out loud, and the
 * whole course can be asked a question. So the hero walks that chain.
 *
 * Each stage holds the screen for a few seconds and then hands on. The rail
 * is clickable, so anyone who wants to stop and look can.
 */

type StageKey = "record" | "note" | "lecture" | "ask";

const STAGES: {
  key: StageKey;
  label: string;
  short: string;
  caption: string;
  Icon: typeof Mic;
  /** Items revealed one at a time before the stage hands on. */
  steps: number;
}[] = [
  {
    key: "record",
    short: "The class",
    label: "The class happens",
    caption: "Recorded in the room, with the timings kept.",
    Icon: Mic,
    steps: 5,
  },
  {
    key: "note",
    short: "The note",
    label: "It becomes a note",
    caption: "Explanation, definitions, the diagram, what she stressed.",
    Icon: FileText,
    steps: 5,
  },
  {
    key: "lecture",
    short: "The lecture",
    label: "The note teaches it back",
    caption: "It moves to each part and explains it out loud.",
    Icon: Volume2,
    steps: 3,
  },
  {
    key: "ask",
    short: "The answer",
    label: "Ask the whole course",
    caption: "Answered from your material, with the class it came from.",
    Icon: MessagesSquare,
    steps: 4,
  },
];

const TRANSCRIPT = [
  { t: "00:24", line: "So where does the carbon actually come from?" },
  {
    t: "09:14",
    line: "It's called a cycle because RuBP is remade at the end.",
  },
  { t: "17:02", line: "Three turns. Follow the carbon, not the molecule." },
  { t: "24:10", line: "Six G3P made. Five rebuild RuBP. One leaves." },
  { t: "31:14", line: "Next week's exam depends on this. Flowcharts first." },
];

/** The beats the lecture player walks, each aimed at one part of the note. */
const BEATS: { anchor: "diagram" | "emphasis" | "wrong"; say: string }[] = [
  {
    anchor: "diagram",
    say: "Look at the arrow coming back round. That one arrow is the whole reason this is a cycle.",
  },
  {
    anchor: "emphasis",
    say: "She said this twice in the class. If you keep one line, keep this one.",
  },
  {
    anchor: "wrong",
    say: "And here is where most of the room went wrong — six are made, but only one is yours.",
  },
];

const SOURCES = [
  "Class 7 · 24:10",
  "Class 5 · 11:38",
  "Unit 2 syllabus · point 4",
];

export function ClassroomLive({ narrow = false }: { narrow?: boolean }) {
  const id = useId();
  const { ref, intersecting } = useOnScreen<HTMLDivElement>(0.25);
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const [tick, setTick] = useState(0);

  const current = STAGES[stage]!;

  useEffect(() => {
    if (reduced) {
      setTick(99);
      return;
    }
    if (!intersecting) return;
    const timer = window.setInterval(() => {
      setTick((previous) => {
        const next = previous + 1;
        // Two beats of silence at the end, so the finished state is legible.
        if (next > current.steps + 2) {
          setStage((s) => (s + 1) % STAGES.length);
          return 0;
        }
        return next;
      });
    }, 760);
    return () => window.clearInterval(timer);
  }, [intersecting, reduced, current.steps]);

  /* Picking a stage moves the story there; it keeps running from that point. */
  function choose(index: number) {
    setStage(index);
    setTick(0);
  }

  const shown = (index: number) => reduced || tick > index;
  /* The last beat stays marked once the walk is over, rather than going dark. */
  const beat = Math.min(Math.max(tick, 1), BEATS.length);

  return (
    <div className="classroom-live" data-narrow={narrow} ref={ref}>
      <div
        className="classroom-rail"
        role="tablist"
        aria-label="How Minutes works"
      >
        {STAGES.map((s, index) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            id={`${id}-tab-${s.key}`}
            aria-selected={index === stage}
            aria-controls={`${id}-panel`}
            tabIndex={index === stage ? 0 : -1}
            className="classroom-rail-item"
            onClick={() => choose(index)}
          >
            <s.Icon size={15} aria-hidden />
            <span>
              <strong>{narrow ? s.short : s.label}</strong>
              <small>{s.caption}</small>
            </span>
          </button>
        ))}
      </div>

      <div
        className="classroom-progress"
        aria-hidden="true"
        style={{
          ["--story-progress" as string]: `${
            ((stage + Math.min(tick, current.steps + 2) / (current.steps + 2)) /
              STAGES.length) *
            100
          }%`,
        }}
      />

      <div
        className="classroom-stage"
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${current.key}`}
        data-stage={current.key}
      >
        <div className="classroom-stage-bar">
          <span className="classroom-course">BIO-101 · Class 7</span>
          <span className="classroom-state">
            {current.key === "record" ? (
              <>
                <em className="classroom-dot" aria-hidden /> Recording · 40 min
              </>
            ) : current.key === "note" ? (
              "Note · the Calvin cycle"
            ) : current.key === "lecture" ? (
              "Lecture · English (India)"
            ) : (
              "Across 7 classes + syllabus"
            )}
          </span>
        </div>

        {current.key === "record" && (
          <div className="classroom-record">
            <div className="classroom-wave" aria-hidden>
              {Array.from({ length: 28 }, (_, i) => (
                <i key={i} style={{ animationDelay: `${(i % 7) * 0.11}s` }} />
              ))}
            </div>
            <ol className="classroom-transcript">
              {TRANSCRIPT.map((row, index) => (
                <li key={row.t} data-shown={shown(index)}>
                  <span>{row.t}</span>
                  <p>{row.line}</p>
                </li>
              ))}
            </ol>
          </div>
        )}

        {current.key === "note" && (
          <div className="classroom-note">
            <h3 data-shown={shown(0)}>Why it is called a cycle</h3>
            <p data-shown={shown(1)}>
              RuBP is regenerated at the end of the third turn, which is the
              only reason the next turn has anything to start from.
            </p>
            <div className="classroom-note-art" data-shown={shown(2)}>
              <CycleDiagram />
            </div>
            <dl data-shown={shown(3)}>
              <dt>Regeneration</dt>
              <dd>
                Rebuilding RuBP from five of the six G3P, so the cycle can run
                again.
              </dd>
            </dl>
            <p className="classroom-note-flag" data-shown={shown(4)}>
              <strong>She stressed:</strong> follow the carbon, not the
              molecule.
            </p>
          </div>
        )}

        {current.key === "lecture" && (
          <div className="classroom-lecture">
            <div className="classroom-lecture-note">
              <div
                className="classroom-anchor"
                data-live={reduced || beat === 1}
              >
                <CycleDiagram />
              </div>
              <p className="classroom-anchor" data-live={beat === 2}>
                <strong>She stressed:</strong> follow the carbon, not the
                molecule.
              </p>
              <p className="classroom-anchor" data-live={beat === 3}>
                <strong>Often wrong:</strong> that all six G3P leave the cycle.
              </p>
            </div>
            <div className="classroom-speaking" aria-live="polite">
              <span className="classroom-speaking-icon" aria-hidden>
                <Volume2 size={15} />
                <i />
                <i />
                <i />
              </span>
              <p>{BEATS[beat - 1]!.say}</p>
            </div>
            <p className="classroom-foot">
              It scrolls to each part, marks it, and explains it — rather than
              reading the page back to you.
            </p>
          </div>
        )}

        {current.key === "ask" && (
          <div className="classroom-ask">
            <p className="classroom-question" data-shown={shown(0)}>
              I missed Tuesday. What do I need for the exam?
            </p>
            <div className="classroom-answer" data-shown={shown(1)}>
              <p>
                Class 7 covered the Calvin cycle: the three stages, the carbon
                across three turns, and what it costs in ATP and NADPH. Your
                teacher said the exam depends on it and to start with the
                Chapter 8 flowcharts.
              </p>
            </div>
            <ul className="classroom-sources" data-shown={shown(2)}>
              {SOURCES.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <p className="classroom-foot" data-shown={shown(3)}>
              Answered only from your course material. Where it isn’t covered,
              it says so instead of filling the gap.
            </p>
          </div>
        )}
      </div>

      <p className="preview-disclosure">
        Interactive sample · Illustrative course content
      </p>
    </div>
  );
}
