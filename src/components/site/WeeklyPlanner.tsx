import { useState } from "react";

/**
 * The semester plan, week by week.
 *
 * This used to hand-write three weeks and show "detailed content will be
 * added as the semester progresses" for the other nine — which read as an
 * unfinished page rather than a product. Every week now has a real plan, a
 * real deck and real numbers, driven from one table.
 */

type Week = {
  n: number;
  state: "done" | "current" | "upcoming";
  unit: string;
  /** What the plan says to teach, and whether the lecture showed it. */
  topics: { name: string; taught: boolean }[];
  /** The slides generated for that week's classes. */
  deck: string[];
  /** Short note under the numbers. */
  note: string;
  /** Students who opened the notes, out of 42. */
  opened: number;
  /** Questions asked that week. */
  asked: number;
  /** Syllabus covered by the end of that week. */
  covered: number;
};

const WEEKS: Week[] = [
  {
    n: 1,
    state: "done",
    unit: "Unit 1 · Cell structure",
    topics: [
      { name: "What a cell is made of", taught: true },
      { name: "Plant vs animal cells", taught: true },
    ],
    deck: [
      "Course outline",
      "Parts of a cell",
      "Plant vs animal",
      "Quick quiz",
    ],
    note: "Strong start. Everyone opened the notes.",
    opened: 42,
    asked: 3,
    covered: 8,
  },
  {
    n: 2,
    state: "done",
    unit: "Unit 1 · Cell structure",
    topics: [
      { name: "The cell membrane", taught: true },
      { name: "Moving things in and out", taught: true },
    ],
    deck: ["Membrane layers", "Diffusion", "Osmosis", "Worked example"],
    note: "Osmosis needed a second example in class.",
    opened: 40,
    asked: 6,
    covered: 16,
  },
  {
    n: 3,
    state: "done",
    unit: "Unit 1 · Cell structure",
    topics: [
      { name: "Organelles and their jobs", taught: true },
      { name: "Unit 1 recap", taught: true },
    ],
    deck: ["Organelle map", "Who does what", "Unit 1 recap", "Practice set"],
    note: "Unit 1 finished on time.",
    opened: 38,
    asked: 4,
    covered: 22,
  },
  {
    n: 4,
    state: "done",
    unit: "Unit 2 · Photosynthesis",
    topics: [
      { name: "Why plants need light", taught: true },
      { name: "Inside a chloroplast", taught: true },
    ],
    deck: ["Where it happens", "Chloroplast tour", "Pigments", "Check-in"],
    note: "Good questions about leaf colour.",
    opened: 41,
    asked: 9,
    covered: 29,
  },
  {
    n: 5,
    state: "done",
    unit: "Unit 2 · Photosynthesis",
    topics: [
      { name: "Light-dependent reactions", taught: true },
      { name: "Photosystems I and II", taught: true },
    ],
    deck: [
      "The light reactions",
      "Photosystem I",
      "Photosystem II",
      "ATP and NADPH",
    ],
    note: "Hardest week so far, by question count.",
    opened: 39,
    asked: 14,
    covered: 36,
  },
  {
    n: 6,
    state: "done",
    unit: "Unit 2 · Photosynthesis",
    topics: [
      { name: "Problem class on light reactions", taught: true },
      { name: "Common mistakes", taught: true },
    ],
    deck: [
      "Three worked problems",
      "Where people slip",
      "Try these",
      "Answers",
    ],
    note: "Repeat questions dropped after this class.",
    opened: 37,
    asked: 5,
    covered: 42,
  },
  {
    n: 7,
    state: "done",
    unit: "Unit 2 · Photosynthesis",
    topics: [
      { name: "Plant cell structure revisited", taught: true },
      { name: "Linking structure to function", taught: true },
    ],
    deck: [
      "Back to the cell",
      "Structure and job",
      "Linking the two",
      "Exit question",
    ],
    note: "39 of 42 opened the notes. 27 used revision mode.",
    opened: 39,
    asked: 4,
    covered: 48,
  },
  {
    n: 8,
    state: "done",
    unit: "Unit 2 · Photosynthesis",
    topics: [
      { name: "Introduction to the Calvin cycle", taught: true },
      { name: "Carbon fixation", taught: true },
    ],
    deck: ["Where carbon comes in", "Fixation", "Counting carbons", "Practice"],
    note: "Started the Calvin cycle a class earlier than planned.",
    opened: 36,
    asked: 8,
    covered: 55,
  },
  {
    n: 9,
    state: "current",
    unit: "Unit 2 · Photosynthesis",
    topics: [
      { name: "Photosynthesis overview", taught: true },
      { name: "Light-dependent reactions", taught: true },
      { name: "Calvin cycle", taught: false },
      { name: "Chlorophyll structure", taught: false },
    ],
    deck: [
      "Where we left off",
      "The three stages",
      "Worked example",
      "Before next class",
    ],
    note: "Two topics still to cover before Friday.",
    opened: 31,
    asked: 4,
    covered: 61,
  },
  {
    n: 10,
    state: "upcoming",
    unit: "Unit 3 · Cellular respiration",
    topics: [
      { name: "Cellular respiration", taught: false },
      { name: "ATP production", taught: false },
    ],
    deck: [
      "Respiration vs photosynthesis",
      "Glycolysis",
      "The Krebs cycle",
      "ATP count",
    ],
    note: "Needs the Calvin cycle finished first. Flagged as a gap.",
    opened: 0,
    asked: 0,
    covered: 61,
  },
  {
    n: 11,
    state: "upcoming",
    unit: "Unit 3 · Cellular respiration",
    topics: [
      { name: "The electron transport chain", taught: false },
      { name: "Comparing the two pathways", taught: false },
    ],
    deck: [
      "The chain",
      "Where the energy goes",
      "Side by side",
      "Practice set",
    ],
    note: "Planned for the week after the gap is closed.",
    opened: 0,
    asked: 0,
    covered: 61,
  },
  {
    n: 12,
    state: "upcoming",
    unit: "Unit 3 · Revision",
    topics: [
      { name: "Unit 2 and 3 revision", taught: false },
      { name: "Exam practice", taught: false },
    ],
    deck: [
      "What the exam covers",
      "Unit 2 recap",
      "Unit 3 recap",
      "Past questions",
    ],
    note: "Revision week before the semester exam.",
    opened: 0,
    asked: 0,
    covered: 61,
  },
];

const STATE_LABEL: Record<Week["state"], string> = {
  done: "Finished",
  current: "This week",
  upcoming: "Coming up",
};

export function WeeklyPlanner() {
  const [selected, setSelected] = useState(9);
  const week = WEEKS.find((w) => w.n === selected) ?? WEEKS[0]!;

  const taught = week.topics.filter((t) => t.taught);
  const pending = week.topics.filter((t) => !t.taught);

  return (
    <div className="border border-border bg-background">
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5 font-mono text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-ember" />
          <span className="font-semibold text-foreground">
            MINUTES · BIO-101 · Semester plan
          </span>
        </span>
        <span>Prof. Smith</span>
      </div>

      <div className="scrollbar-hide flex overflow-x-auto border-b border-border">
        {WEEKS.map((w) => (
          <button
            key={w.n}
            type="button"
            onClick={() => setSelected(w.n)}
            aria-pressed={selected === w.n}
            className={`min-w-[4rem] flex-shrink-0 cursor-pointer border-r border-b-2 border-border px-4 py-3.5 text-center font-mono text-xs transition-colors ${
              selected === w.n
                ? "border-b-signal bg-ember-soft text-foreground"
                : "border-b-transparent text-muted-foreground hover:bg-cream"
            }`}
          >
            <span className="mb-1 block text-sm font-semibold">W{w.n}</span>
            <span
              className={`mx-auto block size-1.5 rounded-full ${
                w.state === "done"
                  ? "bg-ember"
                  : w.state === "current"
                    ? "bg-signal"
                    : "bg-border"
              }`}
            />
          </button>
        ))}
      </div>

      <div className="p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span
            className={`inline-block rounded-full px-2.5 py-1 font-mono text-[0.625rem] tracking-widest uppercase ${
              week.state === "current"
                ? "bg-ember-soft text-signal"
                : "bg-cream text-muted-foreground"
            }`}
          >
            {STATE_LABEL[week.state]} · Week {week.n}
          </span>
          <span className="font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
            {week.unit}
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-2.5 font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
              {week.state === "upcoming" ? "Planned" : "Taught"}
            </p>
            {(week.state === "upcoming" ? week.topics : taught).map((t) => (
              <div
                key={t.name}
                className="flex items-center gap-2 py-1.5 text-sm"
              >
                <span
                  className={
                    week.state === "upcoming"
                      ? "size-3.5 flex-shrink-0 rounded-sm border border-border"
                      : "flex size-3.5 flex-shrink-0 items-center justify-center rounded-sm bg-ember text-[0.5625rem] font-semibold text-white"
                  }
                >
                  {week.state === "upcoming" ? "" : "✓"}
                </span>
                <span>{t.name}</span>
              </div>
            ))}
            {week.state !== "upcoming" && pending.length > 0 && (
              <>
                <p className="mt-4 mb-2.5 font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
                  Still to cover
                </p>
                {pending.map((t) => (
                  <div
                    key={t.name}
                    className="flex items-center gap-2 py-1.5 text-sm"
                  >
                    <span className="size-3.5 flex-shrink-0 rounded-sm border border-border" />
                    <span>{t.name}</span>
                  </div>
                ))}
              </>
            )}
          </div>

          <div>
            <p className="mb-2.5 font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
              Slides ready for this week
            </p>
            <ol className="space-y-1.5">
              {week.deck.map((slide, i) => (
                <li
                  key={slide}
                  className="flex items-baseline gap-2.5 border border-border px-3 py-2 text-sm"
                >
                  <span className="font-mono text-[0.625rem] text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{slide}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-7 border-t border-border pt-5">
          <div>
            <div className="text-2xl font-bold tracking-tight text-ember">
              {week.covered}%
            </div>
            <p className="mt-0.5 font-mono text-[0.625rem] tracking-widest text-muted-foreground uppercase">
              Syllabus covered by now
            </p>
          </div>
          <div>
            <div className="text-2xl font-bold tracking-tight">
              {week.opened > 0 ? `${week.opened} / 42` : "—"}
            </div>
            <p className="mt-0.5 font-mono text-[0.625rem] tracking-widest text-muted-foreground uppercase">
              Students who opened the notes
            </p>
          </div>
          <div>
            <div className="text-2xl font-bold tracking-tight text-ember">
              {week.opened > 0 ? week.asked : "—"}
            </div>
            <p className="mt-0.5 font-mono text-[0.625rem] tracking-widest text-muted-foreground uppercase">
              Questions asked
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">{week.note}</p>
      </div>

      <p className="border-t border-border py-3.5 text-center font-mono text-[0.625rem] tracking-wide text-muted-foreground uppercase opacity-70">
        Example screen with sample course data
      </p>
    </div>
  );
}
