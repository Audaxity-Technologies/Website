import { useId, useState, type KeyboardEvent } from "react";
import {
  CalendarOff,
  Check,
  CircleHelp,
  FileText,
  Highlighter,
  Minus,
  Quote,
  Volume2,
} from "lucide-react";

/**
 * The student's whole course, rather than one more copy of one note.
 *
 * The note itself now lives in its own section, so this answers the three
 * questions a student actually arrives with, and each one is shaped by a
 * rule the product refuses to break:
 *
 *   **I missed Tuesday.** The student supplies the dates. Nothing here
 *   infers that anyone was absent — there are no attendance records, and a
 *   screen that said "you missed this" from a lecture's timestamp would be
 *   inventing a fact about a person. The claim stays theirs.
 *
 *   **The exam is tomorrow.** One sheet for the whole course, assembled by
 *   rearranging approved notes. Nothing is generated: on the evening before
 *   a paper, a plausible invented formula does the most damage of anything
 *   this product could do. Nothing is ranked "high yield" either, because
 *   that would be a claim about an exam nobody here has seen.
 *
 *   **Do I actually know this?** Coverage and understanding are shown side
 *   by side and never added together. Being taught a topic is not knowing
 *   it, and a topic nobody has been asked about is not a weak one.
 */

type Tab = "away" | "revise" | "know";

const TABS: { key: Tab; label: string; Icon: typeof CalendarOff }[] = [
  { key: "away", label: "I was away", Icon: CalendarOff },
  { key: "revise", label: "Revision sheet", Icon: FileText },
  { key: "know", label: "What I know", Icon: CircleHelp },
];

const MISSED = [
  {
    cls: "Class 6 · 9 March",
    title: "Light reactions, part two",
    minutes: 14,
    stressed: "The products are ATP and NADPH. No sugar yet.",
    wrong: "That the light reactions make glucose.",
    lecture: true,
    cards: 8,
  },
  {
    cls: "Class 7 · 11 March",
    title: "The Calvin cycle",
    minutes: 22,
    stressed: "Follow the carbon, not the molecule.",
    wrong: "That all six G3P leave the cycle.",
    lecture: true,
    cards: 12,
  },
  {
    cls: "Class 8 · 12 March",
    title: "Problem set walkthrough",
    minutes: 9,
    stressed: "Show the turn count in the working, or lose the method marks.",
    wrong: "Counting molecules instead of carbons.",
    lecture: false,
    cards: 0,
  },
];

const FORMULAS = [
  {
    f: "3 CO₂ + 9 ATP + 6 NADPH → 1 G3P",
    from: ["Class 7", "Class 8"],
  },
  { f: "6 CO₂ → 1 glucose (two turns of the above)", from: ["Class 8"] },
  { f: "ATP : NADPH spent = 3 : 2", from: ["Class 7"] },
];

const STRESSED = [
  { line: "Follow the carbon, not the molecule.", from: "Class 7 · 17:02" },
  {
    line: "Next week's exam depends on the Calvin cycle specifically.",
    from: "Class 7 · 31:14",
  },
  {
    line: "Show the turn count in the working, or you lose the method marks.",
    from: "Class 8 · 06:20",
  },
];

const TOPICS = [
  {
    topic: "Light reactions",
    taught: true,
    level: "Strong",
    evidence: "9 of 10 across two papers",
  },
  {
    topic: "Calvin cycle — the three stages",
    taught: true,
    level: "Developing",
    evidence: "4 of 7, last attempted 11 March",
  },
  {
    topic: "Carbon accounting across turns",
    taught: true,
    level: "Learning",
    evidence: "2 of 6, the same mistake three times",
  },
  {
    topic: "Photorespiration",
    taught: true,
    level: "Not assessed",
    evidence: "Taught on 12 March. You haven’t been asked about it.",
  },
  {
    topic: "C4 and CAM pathways",
    taught: false,
    level: "Not assessed",
    evidence: "Not taught yet. Unit 2, point 7.",
  },
];

export function StudentCourse() {
  const id = useId();
  const [tab, setTab] = useState<Tab>("away");
  const [from, setFrom] = useState("2026-03-09");
  const [to, setTo] = useState("2026-03-12");

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, key: Tab) {
    const current = TABS.findIndex((t) => t.key === key);
    const next =
      event.key === "ArrowRight"
        ? (current + 1) % TABS.length
        : event.key === "ArrowLeft"
          ? (current + TABS.length - 1) % TABS.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? TABS.length - 1
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    const key2 = TABS[next]!.key;
    setTab(key2);
    document.getElementById(`${id}-${key2}`)?.focus();
  }

  const total = MISSED.reduce((sum, m) => sum + m.minutes, 0);

  return (
    <div className="demo-window">
      <div className="demo-toolbar">
        <strong>Minutes · BIO-101</strong>
        <span className="text-muted-foreground">Photosynthesis · week 4</span>
      </div>

      <div className="notes-tabs" role="tablist" aria-label="Your course">
        {TABS.map(({ key, label, Icon }) => (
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
      </div>

      <div
        className="demo-content"
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${tab}`}
        tabIndex={0}
      >
        {tab === "away" && (
          <div className="away-body">
            <div className="away-dates">
              <label>
                Away from
                <input
                  type="date"
                  value={from}
                  onChange={(event) => setFrom(event.target.value)}
                />
              </label>
              <label>
                to
                <input
                  type="date"
                  value={to}
                  onChange={(event) => setTo(event.target.value)}
                />
              </label>
            </div>
            <p className="away-rule">
              You say when you were away. Minutes holds no attendance records
              and never decides you missed something.
            </p>

            <p className="away-total">
              <strong>{total} minutes</strong> of reading across {MISSED.length}{" "}
              classes — counted from the words in the notes, so you can tell
              whether this fits in the evening you have.
            </p>

            <ol className="away-list">
              {MISSED.map((m) => (
                <li key={m.cls}>
                  <div className="away-head">
                    <span>{m.cls}</span>
                    <strong>{m.title}</strong>
                    <em>{m.minutes} min</em>
                  </div>
                  <p className="away-trap">
                    <Highlighter size={13} aria-hidden />
                    <span>
                      <strong>She stressed:</strong> {m.stressed}
                    </span>
                  </p>
                  <p className="away-trap">
                    <Quote size={13} aria-hidden />
                    <span>
                      <strong>Students get wrong:</strong> {m.wrong}
                    </span>
                  </p>
                  <ol className="away-route">
                    <li data-ready="true">
                      <Check size={12} aria-hidden /> Read the note
                    </li>
                    <li data-ready={m.lecture}>
                      {m.lecture ? (
                        <Check size={12} aria-hidden />
                      ) : (
                        <Minus size={12} aria-hidden />
                      )}
                      <Volume2 size={12} aria-hidden /> Hear it explained
                      {m.lecture ? "" : " — not written yet"}
                    </li>
                    <li data-ready={m.cards > 0}>
                      {m.cards > 0 ? (
                        <Check size={12} aria-hidden />
                      ) : (
                        <Minus size={12} aria-hidden />
                      )}
                      {m.cards > 0
                        ? `Test yourself · ${m.cards} cards`
                        : "Test yourself — no cards yet"}
                    </li>
                  </ol>
                </li>
              ))}
            </ol>
          </div>
        )}

        {tab === "revise" && (
          <div className="revise-body">
            <p className="revise-rule">
              One sheet for the whole course, built by rearranging your
              teacher’s approved notes. Nothing here is written by a model —
              every line is quoted, and says which class it came from.
            </p>

            <h5>Every formula in the unit</h5>
            <ul className="revise-formulas">
              {FORMULAS.map((item) => (
                <li key={item.f}>
                  <code>{item.f}</code>
                  <span>{item.from.join(" · ")}</span>
                </li>
              ))}
            </ul>
            <p className="revise-note">
              Taught twice, listed once, citing both classes.
            </p>

            <h5>What your teacher stressed</h5>
            <ul className="revise-stressed">
              {STRESSED.map((item) => (
                <li key={item.line}>
                  <p>{item.line}</p>
                  <span>{item.from}</span>
                </li>
              ))}
            </ul>
            <p className="revise-note">
              Kept separate from the rest, and never marked “high yield”. That
              would be a guess about a paper nobody here has seen.
            </p>
          </div>
        )}

        {tab === "know" && (
          <div className="know-body">
            <div className="know-legend">
              <span>
                <b>Taught</b> is your department’s record of the class.
              </span>
              <span>
                <b>You</b> is what your own answers show. They are never added
                together.
              </span>
            </div>
            <ul className="know-list">
              {TOPICS.map((t) => (
                <li key={t.topic}>
                  <p className="know-topic">{t.topic}</p>
                  <span
                    className="know-taught"
                    data-on={t.taught}
                    title={t.taught ? "Taught" : "Not taught yet"}
                  >
                    {t.taught ? "Taught" : "Not taught"}
                  </span>
                  <span
                    className="know-level"
                    data-level={t.level.toLowerCase().replace(" ", "-")}
                  >
                    {t.level}
                  </span>
                  <p className="know-evidence">{t.evidence}</p>
                </li>
              ))}
            </ul>
            <p className="revise-note">
              “Not assessed” is not a weak score. It means nobody has asked you
              yet, and it sits outside the scale for that reason.
            </p>
          </div>
        )}
      </div>

      <p className="demo-caption">Example screen with sample course data.</p>
    </div>
  );
}
