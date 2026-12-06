import { useId, useState, type KeyboardEvent } from "react";
import { Check, FileText, Quote } from "lucide-react";

/**
 * The part of Minutes that saves a teacher the most time, and the part the
 * site never showed: an official syllabus becomes a class-by-class plan that
 * fits the real timetable, then a ready deck for each class, and finally an
 * honest measure of what was actually taught.
 *
 * Each step shows the artefact rather than describing it, because "a ready
 * 40-minute deck for class 7" only lands when you can see the deck.
 */

type Step = {
  key: string;
  label: string;
  caption: string;
  heading: string;
  body: string;
};

const STEPS: Step[] = [
  {
    key: "syllabus",
    label: "Syllabus",
    caption: "Upload it once",
    heading: "Start from the official document.",
    body: "The approved syllabus is the source of truth. Every later step hangs off it, which is why nothing gets invented along the way.",
  },
  {
    key: "plan",
    label: "Plan",
    caption: "Fitted to your timetable",
    heading: "45 syllabus hours into 36 real classes.",
    body: "The plan is built against the classes you actually have, not the ones the syllabus assumes. You can move a topic and the rest re-fits.",
  },
  {
    key: "deck",
    label: "Deck",
    caption: "Ready before you walk in",
    heading: "Walk into class 7 with the deck already made.",
    body: "A projector-ready deck and a teaching plan for that class, paced for the period and the size of the room.",
  },
  {
    key: "coverage",
    label: "Coverage",
    caption: "Measured, not assumed",
    heading: "Two honest numbers, and the evidence behind them.",
    body: "Classes held is attendance. Syllabus actually taught is a different number, and Minutes will only claim a topic when the lecture transcript shows it was covered.",
  },
];

const UNITS = [
  { n: "Unit 1", name: "Cell structure and function", hours: 8 },
  { n: "Unit 2", name: "Photosynthesis", hours: 10 },
  { n: "Unit 3", name: "Cellular respiration", hours: 9 },
  { n: "Unit 4", name: "Genetics and inheritance", hours: 10 },
  { n: "Unit 5", name: "Ecology and ecosystems", hours: 8 },
];

const PLAN = [
  {
    cls: "Class 05",
    topic: "Light-dependent reactions",
    unit: "Unit 2",
    state: "done",
  },
  {
    cls: "Class 06",
    topic: "Photosystems I and II",
    unit: "Unit 2",
    state: "done",
  },
  { cls: "Class 07", topic: "The Calvin cycle", unit: "Unit 2", state: "next" },
  {
    cls: "Class 08",
    topic: "Photorespiration",
    unit: "Unit 2",
    state: "planned",
  },
  {
    cls: "Class 09",
    topic: "Unit 2 review and problems",
    unit: "Unit 2",
    state: "planned",
  },
] as const;

const SLIDES = [
  {
    n: "01",
    t: "Where we left off",
    d: "Light reactions produced ATP and NADPH",
  },
  { n: "02", t: "The question", d: "How does a plant turn CO₂ into sugar?" },
  { n: "03", t: "Three stages", d: "Fixation → reduction → regeneration" },
  { n: "04", t: "Worked example", d: "Counting carbons through one turn" },
  { n: "05", t: "Check for understanding", d: "Two questions for the room" },
  { n: "06", t: "Before next class", d: "Chapter 8 diagrams" },
];

const COVERAGE = [
  { name: "Unit 1 · Cell structure", pct: 100 },
  { name: "Unit 2 · Photosynthesis", pct: 72 },
  { name: "Unit 3 · Cellular respiration", pct: 48 },
  { name: "Unit 4 · Genetics", pct: 0 },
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

        <div className="demo-window">
          <div className="demo-toolbar">
            <strong>Minutes</strong>
            <span className="text-muted-foreground">
              BIO-101 · {step.label}
            </span>
          </div>

          <div className="demo-content">
            {active === 0 && (
              <>
                <p className="section-label mb-3">Syllabus as uploaded</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                  <FileText size={16} aria-hidden className="text-signal" />
                  BIO-101_syllabus_2026.pdf · 5 units · 45 hours
                </div>
                <ul className="demo-result-list">
                  {UNITS.map((u) => (
                    <li key={u.n} className="demo-result">
                      <div>
                        <span className="font-medium">{u.name}</span>
                        <small>
                          {u.n} · {u.hours} hours
                        </small>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {active === 1 && (
              <>
                <p className="section-label mb-3">Class-by-class plan</p>
                <p className="mb-4 text-sm text-muted-foreground">
                  Mon, Wed, Thu · 50 minutes · 36 classes this semester
                </p>
                <ul className="demo-result-list">
                  {PLAN.map((p) => (
                    <li
                      key={p.cls}
                      className="demo-result"
                      aria-current={p.state === "next" ? "step" : undefined}
                      style={
                        p.state === "next"
                          ? {
                              borderColor: "var(--signal)",
                              background: "var(--ember-soft)",
                            }
                          : undefined
                      }
                    >
                      <div>
                        <span className="font-medium">{p.topic}</span>
                        <small>
                          {p.cls} · {p.unit}
                          {p.state === "done" && " · taught"}
                          {p.state === "next" && " · next"}
                        </small>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {active === 2 && (
              <>
                <p className="section-label mb-3">
                  Class 07 · The Calvin cycle
                </p>
                <p className="mb-4 text-sm text-muted-foreground">
                  6 slides · paced for 40 minutes of teaching
                </p>
                <ul className="demo-result-list">
                  {SLIDES.map((s) => (
                    <li key={s.n} className="demo-result">
                      <div>
                        <span className="font-medium">
                          {s.n} · {s.t}
                        </span>
                        <small>{s.d}</small>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-sm text-muted-foreground">
                  Every slide traces back to a line in Unit 2. Nothing is added
                  that the syllabus does not ask for.
                </p>
              </>
            )}

            {active === 3 && (
              <>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="section-label">Classes held</p>
                    <p className="display-md mt-1">24</p>
                    <p className="text-sm text-muted-foreground">of 36</p>
                  </div>
                  <div>
                    <p className="section-label text-signal">Syllabus taught</p>
                    <p className="display-md mt-1 text-signal">61%</p>
                    <p className="text-sm text-muted-foreground">
                      from transcripts
                    </p>
                  </div>
                </div>

                {COVERAGE.map((c) => (
                  <div key={c.name} className="progress-row">
                    <div>
                      <span>{c.name}</span>
                      <span>{c.pct}%</span>
                    </div>
                    <div
                      className="progress-track"
                      role="meter"
                      aria-label={c.name}
                      aria-valuenow={c.pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="progress-fill"
                        style={{ width: `${c.pct}%` }}
                      />
                    </div>
                  </div>
                ))}

                <div className="course-answer mt-5">
                  <p className="text-sm">
                    “…and that's really the part next week's exam depends on —
                    the Calvin cycle specifically.”
                  </p>
                  <span className="course-source mt-4">
                    <Quote size={14} aria-hidden />
                    Evidence for Unit 2 · Class 07 · 31:14
                  </span>
                </div>
              </>
            )}
          </div>

          <p className="demo-caption">
            Illustrative product interface with sample course data.
          </p>
        </div>
      </div>
    </div>
  );
}
