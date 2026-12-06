import { useEffect, useState } from "react";
import { Check, Mic } from "lucide-react";
import { useOnScreen, useReducedMotion } from "./useOnScreen";

/**
 * The hero demo: one sentence, and everything the company does to it.
 *
 * The previous hero was a transcript beside a list of extracted items — two
 * columns of prose that a visitor has to read before anything makes sense.
 * This shows the same idea as a machine instead: a sentence goes in at the
 * top, moves through four stages, and stops at a person. The stop is the
 * part worth seeing, because "it asks before it acts" is the thing that
 * separates this from every other recorder.
 *
 * The two scenes cover both products from one component — a classroom for
 * Minutes, a meeting for the band — which is how a visitor learns there are
 * two products without reading a word about either.
 */

type Scene = {
  key: string;
  tab: string;
  where: string;
  said: string;
  /** One chip revealed per stage, in order. */
  found: string[];
  action: string;
  actionNote: string;
};

const SCENES: Scene[] = [
  {
    key: "class",
    tab: "In a lecture",
    where: "BIO-101 · Class 7",
    said: "Next week's exam depends on the Calvin cycle, so review Chapter 8 first.",
    found: ["Exam topic", "Linked to Unit 2", "Reading for 42 students"],
    action: "Add “Read Chapter 8” to the class",
    actionNote: "Goes to the students once you approve",
  },
  {
    key: "meeting",
    tab: "In a meeting",
    where: "Project review · Monday",
    said: "I'll send the updated deck by Wednesday evening, once finance signs off.",
    found: ["A promise, not an idea", "Priya owns it", "Blocked on finance"],
    action: "Remind Priya on Wednesday",
    actionNote: "Nothing is sent until you say so",
  },
];

const STAGES = ["Heard", "Understood", "Remembered", "Ready"] as const;

export function HeroMachine() {
  const reduced = useReducedMotion();
  const { ref, intersecting } = useOnScreen<HTMLDivElement>(0.25);

  const [sceneIndex, setSceneIndex] = useState(0);
  const [step, setStep] = useState(0);
  const [approved, setApproved] = useState(false);

  const scene = SCENES[sceneIndex]!;

  // Walk the stages, then hold at the approval step until a person acts.
  useEffect(() => {
    if (reduced) {
      setStep(STAGES.length);
      return;
    }
    if (!intersecting || approved) return;

    const id = window.setInterval(
      () => setStep((s) => (s >= STAGES.length ? s : s + 1)),
      900,
    );
    return () => window.clearInterval(id);
  }, [intersecting, reduced, approved, sceneIndex]);

  const switchScene = (i: number) => {
    setSceneIndex(i);
    setStep(reduced ? STAGES.length : 0);
    setApproved(false);
  };

  const done = step >= STAGES.length;

  return (
    <div
      ref={ref}
      className="machine"
      aria-label="How Audaxity works, in one example"
    >
      <div className="machine-tabs" role="tablist" aria-label="Example">
        {SCENES.map((s, i) => (
          <button
            key={s.key}
            role="tab"
            type="button"
            aria-selected={i === sceneIndex}
            onClick={() => switchScene(i)}
          >
            {s.tab}
          </button>
        ))}
        <span className="machine-where">{scene.where}</span>
      </div>

      {/* 1 — what was said */}
      <div className="machine-said">
        <span className="machine-mic" aria-hidden>
          <Mic size={13} />
        </span>
        <p>“{scene.said}”</p>
      </div>

      {/* 2 — the stages it passes through */}
      <ol className="machine-track">
        {STAGES.map((label, i) => {
          const state = step > i ? "done" : step === i ? "live" : "idle";
          return (
            <li key={label} className={`is-${state}`}>
              <span className="machine-pip" aria-hidden />
              <span className="machine-label">{label}</span>
            </li>
          );
        })}
      </ol>

      {/* 3 — what it found, one chip per stage */}
      <ul className="machine-found">
        {scene.found.map((f, i) => (
          <li key={f} data-shown={step > i + 1 ? "yes" : "no"}>
            {f}
          </li>
        ))}
      </ul>

      {/* 4 — and then it stops, and waits */}
      <div className={`machine-gate ${done ? "is-ready" : ""}`}>
        {approved ? (
          <p className="machine-approved">
            <Check size={15} aria-hidden /> Done — because you said so.
          </p>
        ) : (
          <>
            <div>
              <p className="machine-action">{scene.action}</p>
              <p className="machine-note">{scene.actionNote}</p>
            </div>
            <button
              type="button"
              disabled={!done}
              onClick={() => setApproved(true)}
            >
              Approve
            </button>
          </>
        )}
      </div>

      {approved && (
        <button
          type="button"
          className="machine-replay"
          onClick={() => switchScene(sceneIndex)}
        >
          Run it again
        </button>
      )}
    </div>
  );
}
