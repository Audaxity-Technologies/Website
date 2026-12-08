import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useReducedMotion } from "../useOnScreen";
import {
  ArrowUpRight,
  BookOpen,
  CalendarOff,
  Check,
  CheckCircle2,
  CircleHelp,
  Clock3,
  FileText,
  Highlighter,
  Layers,
  Lightbulb,
  Target,
  Volume2,
} from "lucide-react";

type Tab = "catchup" | "revision" | "practice";
const TABS = [
  {
    key: "catchup",
    label: "Catch up",
    description: "Find the classes you missed.",
    Icon: CalendarOff,
  },
  {
    key: "revision",
    label: "Quick revision",
    description: "Keep the essentials together.",
    Icon: FileText,
  },
  {
    key: "practice",
    label: "What to practise",
    description: "Choose what to work on next.",
    Icon: Target,
  },
] as const;
const CLASSES = [
  {
    date: "2026-03-09",
    label: "Class 6 · 9 March",
    title: "Light reactions",
    minutes: 14,
    takeaway: "Light reactions produce ATP and NADPH. Sugar is made later.",
    mistake: "Light reactions do not directly make glucose.",
    audio: true,
    cards: 8,
  },
  {
    date: "2026-03-11",
    label: "Class 7 · 11 March",
    title: "The Calvin cycle",
    minutes: 22,
    takeaway: "Five G3P rebuild RuBP. One leaves as the net product.",
    mistake: "All six G3P do not leave the cycle.",
    audio: true,
    cards: 12,
  },
  {
    date: "2026-03-12",
    label: "Class 8 · 12 March",
    title: "Working through problems",
    minutes: 9,
    takeaway: "Show the number of turns and account for every carbon.",
    mistake: "Count carbon atoms, rather than just the number of molecules.",
    audio: false,
    cards: 0,
  },
];
const FORMULAS = [
  { formula: "3 CO₂ + 9 ATP + 6 NADPH → 1 net G3P", source: "Classes 7 and 8" },
  {
    formula: "2 net G3P → 1 glucose equivalent",
    source: "Class 8 · six turns in total",
  },
  { formula: "ATP : NADPH = 3 : 2", source: "Class 7" },
];
const EMPHASIS = [
  {
    text: "Follow the carbon, not one individual molecule.",
    source: "Class 7 · 17:02",
  },
  {
    text: "Revise the Calvin cycle and the Chapter 8 flowcharts.",
    source: "Class 7 · 31:14",
  },
  { text: "Show the turn count in your working.", source: "Class 8 · 06:20" },
];
const TOPICS = [
  {
    id: "carbon",
    title: "Carbon accounting",
    correct: 2,
    total: 6,
    label: "Start here",

    next: "Review where the carbon goes, then try another question.",
    question:
      "Across three turns, how many G3P molecules leave as the net product?",
    options: ["One", "Five", "Six"],
    answer: 0,
    explanation: "Six G3P form. Five regenerate RuBP, leaving one net G3P.",
  },
  {
    id: "cycle",
    title: "The three stages",
    correct: 4,
    total: 7,
    label: "Keep practising",

    next: "Go over fixation, reduction and regeneration in order.",
    question: "Which stage rebuilds RuBP for the next turn?",
    options: ["Fixation", "Reduction", "Regeneration"],
    answer: 2,
    explanation: "Regeneration rebuilds RuBP so the cycle can start again.",
  },
  {
    id: "light",
    title: "Light reactions",
    correct: 9,
    total: 10,
    label: "Looking good",

    next: "Try a quick question to check you still remember it.",
    question: "Which products of the light reactions power the Calvin cycle?",
    options: ["Glucose and oxygen", "ATP and NADPH", "RuBP and glucose"],
    answer: 1,
    explanation: "ATP provides energy and NADPH provides reducing power.",
  },
];

export function StudentCourse() {
  const id = useId();
  const [tab, setTab] = useState<Tab>("catchup");
  const [from, setFrom] = useState("2026-03-09");
  const [to, setTo] = useState("2026-03-12");
  const [practice, setPractice] = useState<string | null>(null);
  const [choice, setChoice] = useState<number | null>(null);
  const exerciseRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const validRange = Boolean(from && to && from <= to);
  const classes = validRange
    ? CLASSES.filter((item) => item.date >= from && item.date <= to)
    : [];
  const total = classes.reduce((sum, item) => sum + item.minutes, 0);
  const exercise = TOPICS.find((item) => item.id === practice);

  useEffect(() => {
    if (!practice || tab !== "practice") return;
    exerciseRef.current?.focus({ preventScroll: true });
    exerciseRef.current?.scrollIntoView({
      behavior: reduced ? "instant" : "smooth",
      block: "nearest",
    });
  }, [practice, tab, reduced]);

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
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
    setTab(TABS[next]!.key);
    document.getElementById(`${id}-${TABS[next]!.key}`)?.focus();
  }

  return (
    <div className="student-course">
      <header className="student-course-header">
        <div>
          <p>BIO-101 · Your study space</p>
          <h4>Photosynthesis</h4>
        </div>
        <span>Sample student workspace</span>
      </header>
      <div
        className="student-navigation"
        role="tablist"
        aria-label="Student learning tools"
      >
        {TABS.map((item, index) => (
          <button
            key={item.key}
            role="tab"
            type="button"
            id={`${id}-${item.key}`}
            aria-controls={`${id}-panel`}
            tabIndex={tab === item.key ? 0 : -1}
            aria-selected={tab === item.key}

            onClick={() => setTab(item.key)}
            onKeyDown={(event) => moveTab(event, index)}
          >
            <item.Icon size={21} aria-hidden />
            <strong>{item.label}</strong>
            <span>{item.description}</span>
          </button>
        ))}
      </div>
      <div
        className="student-panel"
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${tab}`}
        tabIndex={0}
      >
        {tab === "catchup" && (
          <div className="student-catchup">
            <div className="student-panel-intro">
              <h5>Missed a few classes?</h5>
              <p>Choose the dates. See what to read, listen to and revise.</p>
            </div>
            <div className="student-date-row">
              <label>
                From
                <input
                  type="date"
                  value={from}
                  onInput={(event) => setFrom(event.currentTarget.value)}
                  onChange={(event) => setFrom(event.target.value)}
                />
              </label>
              <label>
                To
                <input
                  type="date"
                  value={to}
                  onInput={(event) => setTo(event.currentTarget.value)}
                  onChange={(event) => setTo(event.target.value)}
                />
              </label>
            </div>
            {!validRange ? (
              <p className="student-empty" role="alert">
                Choose a start date and an end date after it.
              </p>
            ) : classes.length === 0 ? (
              <p className="student-empty" role="status">
                No sample classes in this range. Try 9–12 March 2026.
              </p>
            ) : (
              <>
                <div className="student-catchup-summary" role="status">
                  <span>
                    <BookOpen size={16} aria-hidden />
                    <strong>
                      {classes.length}{" "}
                      {classes.length === 1 ? "class" : "classes"}
                    </strong>{" "}
                    to catch up on
                  </span>
                  <span>
                    <Clock3 size={16} aria-hidden />
                    <strong>{total} min</strong> estimated reading
                  </span>
                </div>
                <div className="student-class-grid">
                  {classes.map((item) => (
                    <article
                      className="student-class-card"

                      key={item.date}
                    >
                      <div className="student-card-meta">
                        <span>{item.label}</span>
                        <span>{item.minutes} min read</span>
                      </div>
                      <h5>{item.title}</h5>
                      <p className="student-card-takeaway">
                        <Lightbulb size={16} aria-hidden />
                        <span>{item.takeaway}</span>
                      </p>
                      <div className="student-card-mistake">
                        <strong>Watch out for</strong>
                        <p>{item.mistake}</p>
                      </div>
                      <ul
                        className="student-materials"
                        aria-label={`Materials for ${item.title}`}
                      >
                        <li>
                          <Check size={13} aria-hidden />
                          Notes ready
                        </li>
                        {item.audio && (
                          <li>
                            <Volume2 size={13} aria-hidden />
                            Audio lesson
                          </li>
                        )}
                        {item.cards > 0 && (
                          <li>
                            <Layers size={13} aria-hidden />
                            {item.cards} flashcards
                          </li>
                        )}
                        {!item.audio && (
                          <li data-pending="true">More material to come</li>
                        )}
                      </ul>
                    </article>
                  ))}
                </div>
                <a href="#classroom" className="student-note-link">
                  Explore the interactive sample note
                  <ArrowUpRight size={15} aria-hidden />
                </a>
              </>
            )}
          </div>
        )}
        {tab === "revision" && (
          <div className="student-revision">
            <div className="student-panel-intro">
              <h5>The essentials, in one place.</h5>
              <p>
                Key formulas and teacher highlights from the approved class
                notes.
              </p>
            </div>
            <div className="student-revision-grid">
              <article className="student-revision-card">
                <h5>
                  <FileText size={19} aria-hidden />
                  Key formulas
                </h5>
                <ul>
                  {FORMULAS.map((item) => (
                    <li key={item.formula}>
                      <p className="student-formula">{item.formula}</p>
                      <span className="student-source">{item.source}</span>
                    </li>
                  ))}
                </ul>
              </article>
              <article className="student-revision-card">
                <h5>
                  <Highlighter size={19} aria-hidden />
                  Your teacher highlighted
                </h5>
                <ul>
                  {EMPHASIS.map((item) => (
                    <li key={item.text}>
                      <p>{item.text}</p>
                      <span className="student-source">{item.source}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
            <p className="student-help">
              Each point shows the class it came from, so you can check the
              explanation.
            </p>
          </div>
        )}
        {tab === "practice" && (
          <div className="student-practice">
            <div className="student-panel-intro">
              <h5>What should I practise next?</h5>
              <p>
                Start with the topic where your practice answers need the most
                work.
              </p>
            </div>
            <div className="student-topic-grid">
              {TOPICS.map((item) => (
                <article className="student-topic-card" key={item.id}>
                  <span className="student-topic-status">
                    {item.id === "light" ? (
                      <CheckCircle2 size={15} aria-hidden />
                    ) : (
                      <Target size={15} aria-hidden />
                    )}
                    {item.label}
                  </span>
                  <h5>{item.title}</h5>
                  <p className="student-score">
                    <strong>
                      {item.correct}
                      <span> / {item.total}</span>
                    </strong>
                    <span>answers correct</span>
                  </p>
                  <p className="student-topic-next">{item.next}</p>
                  <button
                    type="button"
                    aria-expanded={practice === item.id}
                    aria-controls={`${id}-exercise`}
                    onClick={() => {
                      setPractice(item.id);
                      setChoice(null);
                    }}
                  >
                    Try a question
                    <ArrowUpRight size={14} aria-hidden />
                  </button>
                </article>
              ))}
            </div>
            {exercise && (
              <section
                id={`${id}-exercise`}
                className="student-exercise"
                aria-labelledby={`${id}-exercise-title`}
                ref={exerciseRef}
                tabIndex={-1}
              >
                <p className="student-help">
                  Quick practice · {exercise.title}
                </p>
                <h5 id={`${id}-exercise-title`}>{exercise.question}</h5>
                <div role="group" aria-label="Answer options">
                  {exercise.options.map((option, index) => (
                    <button
                      type="button"
                      key={option}
                      aria-pressed={choice === index}
                      onClick={() => setChoice(index)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
                {choice !== null && (
                  <p
                    className="student-feedback"
                    role="status"
                    data-correct={choice === exercise.answer}
                  >
                    <strong>
                      {choice === exercise.answer
                        ? "Correct."
                        : "Not quite. Try again."}
                    </strong>{" "}
                    {exercise.explanation}
                  </p>
                )}
              </section>
            )}
            <div className="student-untried">
              <CircleHelp size={20} aria-hidden />
              <div>
                <h5>Not tried yet: Photorespiration</h5>
                <p>No practice answers yet, so there’s no result to show.</p>
              </div>
            </div>
            <p className="student-help">
              Coming up in class: C4 and CAM pathways.
            </p>
          </div>
        )}
      </div>
      <p className="student-course-footer">
        Interactive preview · sample classes and practice results
      </p>
    </div>
  );
}
