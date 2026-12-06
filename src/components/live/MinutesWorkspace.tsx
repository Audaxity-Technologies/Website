import { useId, useState, type KeyboardEvent } from "react";
import { Check, Quote } from "lucide-react";

const AUDIENCES = [
  {
    key: "students",
    label: "Students",
    title: "Pick up where the lecture left off.",
    body: "Revisit the explanation, follow its course connections, and ask a question without searching a whole recording.",
    benefits: [
      "Structured notes from the lecture",
      "Answers linked to the source",
      "Assignments and announcements together",
    ],
  },
  {
    key: "teachers",
    label: "Teachers",
    title: "See what you’ve covered, and what needs attention.",
    body: "Compare the teaching record with your syllabus. Use the gaps to plan your next class.",
    benefits: [
      "Syllabus coverage by topic",
      "A record of concepts taught",
      "Context for the next lecture",
    ],
  },
  {
    key: "departments",
    label: "Departments",
    title: "Understand progress across a course.",
    body: "Bring course records together so a department can review coverage and support its teachers.",
    benefits: [
      "Course-level coverage in one view",
      "Shared academic records",
      "A starting point for a useful discussion",
    ],
  },
] as const;
const QUESTIONS = [
  {
    q: "How does the Calvin cycle connect to light reactions?",
    a: "The light reactions supply ATP and NADPH. The Calvin cycle uses that energy and reducing power to fix carbon dioxide into sugars.",
    source: "Lecture 15 · 18:32 / Syllabus §4.2",
  },
  {
    q: "What should I prepare for the next class?",
    a: "Review the Chapter 8 diagrams before Thursday’s quiz. The announcement is saved alongside this lecture, so you can return to the original instruction.",
    source: "Lecture 15 · 43:20",
  },
] as const;

export function MinutesWorkspace() {
  const [active, setActive] = useState(0);
  const [question, setQuestion] = useState(0);
  const id = useId();
  const audience = AUDIENCES[active]!;
  function moveTab(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys: Record<string, number> = {
      ArrowRight: (index + 1) % 3,
      ArrowLeft: (index + 2) % 3,
      Home: 0,
      End: 2,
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
        aria-label="Explore Minutes by role"
        className="audience-tabs"
      >
        {AUDIENCES.map((a, i) => (
          <button
            key={a.key}
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={active === i}
            aria-controls={`${id}-panel`}
            tabIndex={active === i ? 0 : -1}
            type="button"
            onClick={() => setActive(i)}
            onKeyDown={(e) => moveTab(e, i)}
          >
            {a.label}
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
          <h3 className="display-md">{audience.title}</h3>
          <p className="mt-5 text-muted-foreground">{audience.body}</p>
          <ul className="check-list mt-7">
            {audience.benefits.map((b) => (
              <li key={b}>
                <Check aria-hidden />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="demo-window">
          <div className="demo-toolbar">
            <strong>Minutes</strong>
            <span className="text-muted-foreground">
              {active === 2 ? "Department overview" : "BIO-101"}
            </span>
          </div>
          <div className="demo-content">
            {active === 0 ? (
              <>
                <p className="section-label mb-3">Ask your course</p>
                <p className="mb-3 text-sm text-muted-foreground">
                  Try a question from the sample lecture.
                </p>
                {QUESTIONS.map((q, i) => (
                  <button
                    key={q.q}
                    type="button"
                    className="sample-question"
                    aria-pressed={question === i}
                    onClick={() => setQuestion(i)}
                  >
                    {q.q}
                  </button>
                ))}
                <div className="course-answer" aria-live="polite">
                  <p>{QUESTIONS[question]?.a}</p>
                  <span className="course-source mt-4">
                    <Quote size={14} aria-hidden />
                    {QUESTIONS[question]?.source}
                  </span>
                </div>
              </>
            ) : (
              <>
                <p className="section-label mb-2">
                  {active === 1 ? "Syllabus coverage" : "Course coverage"}
                </p>
                <h4 className="text-xl font-medium mb-3">
                  {active === 1
                    ? "Plan the next class"
                    : "Keep the course in view"}
                </h4>
                {(active === 1
                  ? [
                      ["Plant cells", 100],
                      ["Light reactions", 100],
                      ["Calvin cycle", 65],
                      ["Photorespiration", 0],
                    ]
                  : [
                      ["BIO-101 · Plant biology", 72],
                      ["BIO-102 · Cell biology", 84],
                      ["BIO-103 · Ecology", 61],
                    ]
                ).map(([label, value]) => (
                  <div key={label} className="progress-row">
                    <div>
                      <span>{label}</span>
                      <span>{value}%</span>
                    </div>
                    <div
                      className="progress-track"
                      role="meter"
                      aria-label={String(label)}
                      aria-valuenow={Number(value)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="progress-fill"
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                ))}
                <p className="mt-5 text-sm text-muted-foreground">
                  {active === 1
                    ? "Next to cover: finish the Calvin cycle, then introduce photorespiration."
                    : "Review the teaching record with each course team to understand the differences in coverage."}
                </p>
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
