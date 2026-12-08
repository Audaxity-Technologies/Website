import { useId, useState, type KeyboardEvent } from "react";
import { BookOpen, HelpCircle, Layers, Quote } from "lucide-react";
import { CycleDiagram } from "./slide-visuals";
import { CALVIN_DECK } from "./deck-data";
import { SlideViewer } from "./SlideViewer";

/**
 * What a student gets after the class.
 *
 * The old version was a chat box with canned questions, which showed one
 * feature and implied the whole product was a chatbot. A student's real
 * problem is "I missed Tuesday" — so this is the page they land on: the
 * notes, the diagram the teacher used, flashcards, and the deck itself.
 * Asking a question is one tab of four, not the whole thing.
 */

type Tab = "notes" | "cards" | "ask";

const CARDS = [
  {
    q: "Why is it called a cycle?",
    a: "Because RuBP is regenerated at the end, so the same starting molecule is available for the next turn.",
  },
  {
    q: "How many turns make one G3P?",
    a: "Three. Three CO₂ in, six G3P made, one leaves, five rebuild RuBP.",
  },
  {
    q: "What does the Calvin cycle spend?",
    a: "9 ATP and 6 NADPH per three turns — both produced by the light reactions.",
  },
];

const QUESTIONS = [
  {
    q: "I was absent — what did I miss?",
    a: "Class 7 covered the Calvin cycle: the three stages, the carbon count across three turns, and what it costs in ATP and NADPH. The reading set was the Chapter 8 diagrams.",
    src: "Class 7 · whole session",
  },
  {
    q: "Why does only one G3P leave the cycle?",
    a: "Six G3P are made across three turns, but five are needed to regenerate RuBP so the cycle can keep running. One is left over, and that is the net product.",
    src: "Class 7 · 24:10",
  },
  {
    q: "What's on the exam from this?",
    a: "Your teacher said next week's exam depends on the Calvin cycle specifically, and to review the Chapter 8 flowcharts first.",
    src: "Class 7 · 31:14",
  },
];

export function StudentNotes() {
  const id = useId();
  const tabKeys: Tab[] = ["notes", "cards", "ask"];
  function moveTab(event: KeyboardEvent<HTMLButtonElement>, key: Tab) {
    const current = tabKeys.indexOf(key);
    const next =
      event.key === "ArrowRight"
        ? (current + 1) % 3
        : event.key === "ArrowLeft"
          ? (current + 2) % 3
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? 2
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    setTab(tabKeys[next]!);
    document.getElementById(`${id}-${tabKeys[next]}`)?.focus();
  }

  const [tab, setTab] = useState<Tab>("notes");
  const [asked, setAsked] = useState(0);
  const [flipped, setFlipped] = useState<number | null>(null);
  const [deckOpen, setDeckOpen] = useState(false);

  return (
    <div className="demo-window">
      <div className="demo-toolbar">
        <strong>Minutes · BIO-101</strong>
        <span className="text-muted-foreground">
          Class 7 · The Calvin cycle
        </span>
      </div>

      <div className="notes-tabs" role="tablist" aria-label="Your class">
        {(
          [
            ["notes", "Notes", BookOpen],
            ["cards", "Flashcards", Layers],
            ["ask", "Ask", HelpCircle],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            role="tab"
            id={`${id}-${key}`}
            aria-controls={`${id}-panel`}
            tabIndex={tab === key ? 0 : -1}
            onKeyDown={(event) => moveTab(event, key)}
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
          >
            <Icon size={14} aria-hidden />
            {label}
          </button>
        ))}

        <button
          type="button"
          className="notes-deck-link"
          onClick={() => setDeckOpen(true)}
        >
          Open class slides
        </button>
      </div>

      <div
        className="demo-content"
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${tab}`}
        tabIndex={0}
      >
        {tab === "notes" && (
          <div className="notes-body">
            <h4>The Calvin cycle</h4>
            <p>
              The light reactions made ATP and NADPH but no sugar. The Calvin
              cycle is where the carbon actually becomes a solid.
            </p>

            <CycleDiagram />
            <p className="notes-figure-note">Diagram used in class, slide 3</p>

            <h5>Three stages</h5>
            <ol className="notes-list">
              <li>
                <strong>Fixation</strong> — CO₂ joins RuBP
              </li>
              <li>
                <strong>Reduction</strong> — ATP and NADPH are spent
              </li>
              <li>
                <strong>Regeneration</strong> — RuBP is rebuilt
              </li>
            </ol>

            <h5>The bit to get right</h5>
            <p>
              Three turns make six G3P. Only one leaves; the other five rebuild
              RuBP. That is why the yield looks small.
            </p>

            <blockquote className="notes-quote">
              <Quote size={14} aria-hidden />
              “…that's really the part next week's exam depends on — the Calvin
              cycle specifically.”
              <cite>Your teacher, class 7 · 31:14</cite>
            </blockquote>
          </div>
        )}

        {tab === "cards" && (
          <div className="notes-cards">
            {CARDS.map((c, i) => (
              <button
                key={c.q}
                type="button"
                onClick={() => setFlipped(flipped === i ? null : i)}
                aria-expanded={flipped === i}
                className="notes-card"
              >
                <span className="section-label">Card {i + 1}</span>
                <span className="notes-card-q">{c.q}</span>
                <span className="notes-card-a">
                  {flipped === i ? c.a : "Tap to see the answer"}
                </span>
              </button>
            ))}
          </div>
        )}

        {tab === "ask" && (
          <div>
            <p className="mb-3 text-sm text-muted-foreground">
              Answers come from your own class. Pick a question.
            </p>
            {QUESTIONS.map((q, i) => (
              <button
                key={q.q}
                type="button"
                className="sample-question"
                aria-pressed={asked === i}
                onClick={() => setAsked(i)}
              >
                {q.q}
              </button>
            ))}
            <div className="course-answer" aria-live="polite">
              <p>{QUESTIONS[asked]?.a}</p>
              <span className="course-source mt-4">
                <Quote size={14} aria-hidden />
                {QUESTIONS[asked]?.src}
              </span>
            </div>
          </div>
        )}
      </div>

      <p className="demo-caption">Example screen with sample course data.</p>

      {deckOpen && (
        <SlideViewer
          deck={CALVIN_DECK}
          open
          onClose={() => setDeckOpen(false)}
        />
      )}
    </div>
  );
}
