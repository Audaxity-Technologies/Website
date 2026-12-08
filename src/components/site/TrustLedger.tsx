import { useState } from "react";

/**
 * Two visual pieces for a page that was otherwise a wall of prose.
 *
 * `RetentionTimeline` draws what happens to one recording over time, with a
 * handle you drag to move through it — the honest answer to "what happens to
 * my audio" is a timeline, so it is drawn as one.
 *
 * `KeptOrNever` is a ledger: what is stored on one side, what is never
 * collected on the other. The second column is the one that builds trust,
 * and it is almost always missing from privacy pages.
 */

const STAGES = [
  {
    at: 0,
    label: "You press record",
    kept: "Audio, in 45-second pieces",
    note: "The app shows it is recording, and the band's light is on. Stopping is one tap.",
  },
  {
    at: 1,
    label: "A few seconds later",
    kept: "Text of what was said",
    note: "Each piece is transcribed. One failed piece does not lose the conversation.",
  },
  {
    at: 2,
    label: "Once the session ends",
    kept: "Promises, decisions and dates — each with the words it came from",
    note: "Anything the system cannot quote is dropped rather than guessed at.",
  },
  {
    at: 3,
    label: "When you delete it",
    kept: "Nothing from this conversation alone",
    note: "Audio, text and the facts only this conversation supported all go. Facts other conversations also support survive, because they were not only yours to delete.",
  },
];

export function RetentionTimeline() {
  const [at, setAt] = useState(0);
  const stage = STAGES[at]!;

  return (
    <div className="retention">
      <div className="retention-head">
        <p className="section-label">One recording, start to finish</p>
        <p className="retention-hint">Move through it</p>
      </div>

      <div className="retention-track">
        <div
          className="retention-fill"
          style={{ width: `${(at / (STAGES.length - 1)) * 100}%` }}
        />
        {STAGES.map((s, i) => (
          <button
            key={s.label}
            type="button"
            className={`retention-stop ${i <= at ? "is-passed" : ""} ${i === at ? "is-here" : ""}`}
            style={{ left: `${(i / (STAGES.length - 1)) * 100}%` }}
            onClick={() => setAt(i)}
            aria-current={i === at ? "step" : undefined}
            aria-label={s.label}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
          </button>
        ))}
      </div>

      <div className="retention-detail" aria-live="polite">
        <p className="retention-when">{stage.label}</p>
        <p className="retention-kept">{stage.kept}</p>
        <p className="retention-note">{stage.note}</p>
      </div>

      <input
        type="range"
        min={0}
        max={STAGES.length - 1}
        value={at}
        onChange={(e) => setAt(Number(e.target.value))}
        className="sr-only"
        aria-label="Point in the recording's life"
      />
    </div>
  );
}

const KEPT = [
  "What was said, as text",
  "Promises and decisions, with the exact words",
  "Who said them, when a name was spoken aloud",
  "The audio, until you or the retention setting removes it",
  "A rough place, only if you turn it on",
];

const NEVER = [
  "A voiceprint of anyone but you — and even yours cannot identify a speaker today",
  "Transcript text in our logs",
  "Your exact location, heading, speed or altitude",
  "Anything at all while you are not recording",
  "Your conversations as training data",
];

export function KeptOrNever() {
  return (
    <div className="ledger">
      <section className="ledger-side is-kept">
        <p className="section-label">What is stored</p>
        <ul>
          {KEPT.map((k) => (
            <li key={k}>{k}</li>
          ))}
        </ul>
      </section>

      <section className="ledger-side is-never">
        <p className="section-label">What is never collected</p>
        <ul>
          {NEVER.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
