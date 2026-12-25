import { useId, useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { LoopVideo } from "./LoopVideo";

/**
 * The part of Minutes that saves a teacher the most time, and the part the
 * site never showed: an official syllabus becomes a class-by-class plan that
 * fits the real timetable, then a ready deck for each class, and finally an
 * honest measure of what was actually taught.
 *
 * Each step plays a recording of the real product doing it, because "a ready
 * deck for every class" only lands when you can see the deck.
 */

type Step = {
  key: string;
  label: string;
  caption: string;
  heading: string;
  body: string;
  /** What the recording shows, for people who cannot see it. */
  clip: string;
};

const STEPS: Step[] = [
  {
    key: "syllabus",
    label: "Syllabus",
    caption: "Upload it once",
    heading: "Start from the official document.",
    body: "Your approved syllabus sets the topics and hours for the course.",
    clip: "A one-page syllabus is uploaded and Minutes lists its units and topics for the teacher to check.",
  },
  {
    key: "plan",
    label: "Plan",
    caption: "Fitted to your timetable",
    heading: "18 topics into 34 dated classes.",
    body: "Fit the topics to your available periods. Review and adjust the plan before teaching.",
    clip: "A teacher generates a teaching plan and gets every class of the semester with its date and topic.",
  },
  {
    key: "deck",
    label: "Deck",
    caption: "Ready before you walk in",
    heading: "Walk into class with the deck already made.",
    body: "Slides, diagrams and speaker notes, paced for the class. Review them before you teach.",
    clip: "A teacher generates material for one class, and slides, a lesson plan and class questions arrive.",
  },
  {
    key: "coverage",
    label: "Coverage",
    caption: "Measured, not assumed",
    heading: "See what was held. Check what was taught.",
    body: "Compare teaching with the plan, and check coverage against the lecture transcript.",
    clip: "A chart compares syllabus covered with term elapsed, then a course opens to show what was taught and when.",
  },
];

export function SyllabusToDeck() {
  const [active, setActive] = useState(0);
  const id = useId();
  const step = STEPS[active]!;

  function moveTab(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys: Record<string, number> = {
      ArrowRight: (index + 1) % STEPS.length,
      ArrowLeft: (index + STEPS.length - 1) % STEPS.length,
      Home: 0,
      End: STEPS.length - 1,
    };
    const next = keys[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label="How a syllabus becomes a class deck"
        className="audience-tabs"
      >
        {STEPS.map((s, i) => (
          <button
            key={s.key}
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`${id}-panel`}
            tabIndex={active === i ? 0 : -1}
            type="button"
            onClick={() => setActive(i)}
            onKeyDown={(e) => moveTab(e, i)}
          >
            {i + 1}. {s.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
        tabIndex={0}
        className="audience-workspace"
      >
        <div>
          <p className="section-label">{step.caption}</p>
          <h3 className="display-md mt-3">{step.heading}</h3>
          <p className="mt-5 text-muted-foreground">{step.body}</p>

          {active === 3 && (
            <ul className="check-list mt-7">
              <li>
                <Check aria-hidden />
                <span>A topic counts only when the transcript shows it</span>
              </li>
              <li>
                <Check aria-hidden />
                <span>Attendance and teaching are reported separately</span>
              </li>
            </ul>
          )}
        </div>

        <div>
          <LoopVideo
            key={step.key}
            name={`minutes-loop-${step.key}`}
            label={step.clip}
            width={1200}
            height={900}
          />
        </div>
      </div>
    </div>
  );
}
