import type { Deck, Slide } from "./deck-data";
import { CALVIN_DECK } from "./deck-data";

/**
 * One semester of BIO-101, as Minutes would have planned it.
 *
 * Both the calendar and the week view read from here, so a class shown in
 * the calendar and the deck that opens from it can never disagree. Every
 * week has a real deck — the previous version left nine of twelve weeks
 * saying "content will be added", which read as an unfinished page.
 *
 * Week 9 carries the fully worked deck with diagrams; the rest are the
 * shorter form, which is still a real lesson rather than a list of titles.
 */

export type ClassStatus = "taught" | "next" | "planned";

export type Week = {
  n: number;
  unit: string;
  topic: string;
  status: ClassStatus;
  /** Syllabus covered by the end of this week. */
  covered: number;
  /** Students who opened the notes, of 42. Zero before it is taught. */
  opened: number;
  asked: number;
  note: string;
  deck: Deck;
};

const COURSE = "BIO-101";

/** Shorthand for the weeks that do not need the full diagram treatment. */
function deck(
  classNo: number,
  title: string,
  unit: string,
  syllabusRef: string,
  slides: [string, string][],
): Deck {
  const minutesEach = Math.round(40 / slides.length);
  return {
    course: COURSE,
    classNo,
    title,
    unit,
    syllabusRef,
    length: 40,
    room: 70,
    slides: slides.map(([t, say], i): Slide => ({
      n: i + 1,
      title: t,
      say,
      minutes: minutesEach,
    })),
  };
}

export const SEMESTER: Week[] = [
  {
    n: 1,
    unit: "Unit 1 · Cell structure",
    topic: "What a cell is made of",
    status: "taught",
    covered: 8,
    opened: 42,
    asked: 3,
    note: "Strong start. Everyone opened the notes.",
    deck: deck(
      1,
      "What a cell is made of",
      "Unit 1 · Cell structure",
      "Unit 1, point 1 — “cell as the basic unit of life”",
      [
        [
          "Course outline",
          "Set expectations for the semester and show where photosynthesis sits, so Unit 2 does not arrive out of nowhere.",
        ],
        [
          "Parts of a cell",
          "Name the parts before explaining any of them. Students need the vocabulary before the function.",
        ],
        [
          "Plant vs animal",
          "Use the two-column comparison. The wall and the chloroplast are the two that matter later.",
        ],
        [
          "Quick quiz",
          "Three questions on the board. This is a diagnostic, not a test — find out what they remember from school.",
        ],
      ],
    ),
  },
  {
    n: 2,
    unit: "Unit 1 · Cell structure",
    topic: "The cell membrane",
    status: "taught",
    covered: 16,
    opened: 40,
    asked: 6,
    note: "Osmosis needed a second example in class.",
    deck: deck(
      2,
      "The cell membrane",
      "Unit 1 · Cell structure",
      "Unit 1, point 2 — “membrane structure and transport”",
      [
        [
          "Membrane layers",
          "Draw the bilayer by hand while explaining. A pre-drawn one hides the logic of why the tails face inward.",
        ],
        [
          "Diffusion",
          "Start with something physical — perfume across a room — before the biology.",
        ],
        [
          "Osmosis",
          "Expect confusion here. Have a second example ready; last year one was not enough.",
        ],
        [
          "Worked example",
          "Do the first calculation together, then let them try the second one in pairs.",
        ],
      ],
    ),
  },
  {
    n: 3,
    unit: "Unit 1 · Cell structure",
    topic: "Organelles and their jobs",
    status: "taught",
    covered: 22,
    opened: 38,
    asked: 4,
    note: "Unit 1 finished on time.",
    deck: deck(
      3,
      "Organelles and their jobs",
      "Unit 1 · Cell structure",
      "Unit 1, point 3 — “organelles and their functions”",
      [
        [
          "Organelle map",
          "Keep this slide up for most of the class and point at it rather than advancing.",
        ],
        [
          "Who does what",
          "One line per organelle. Resist adding detail — Unit 3 revisits mitochondria properly.",
        ],
        [
          "Unit 1 recap",
          "Ask the room to fill the summary rather than reading it out.",
        ],
        [
          "Practice set",
          "Hand out before the bell so they leave with something.",
        ],
      ],
    ),
  },
  {
    n: 4,
    unit: "Unit 2 · Photosynthesis",
    topic: "Why plants need light",
    status: "taught",
    covered: 29,
    opened: 41,
    asked: 9,
    note: "Good questions about leaf colour.",
    deck: deck(
      4,
      "Why plants need light",
      "Unit 2 · Photosynthesis",
      "Unit 2, point 1 — “site and significance of photosynthesis”",
      [
        [
          "Where it happens",
          "Zoom in: plant, leaf, cell, chloroplast. The zoom is what makes the scale stick.",
        ],
        [
          "Chloroplast tour",
          "Name the thylakoid and the stroma now. Both come back in the next three classes.",
        ],
        [
          "Pigments",
          "Answer the leaf-colour question here — it comes up every year and it is a good hook.",
        ],
        [
          "Check-in",
          "One question, hands up. Gauge whether to slow down before the light reactions.",
        ],
      ],
    ),
  },
  {
    n: 5,
    unit: "Unit 2 · Photosynthesis",
    topic: "Light-dependent reactions",
    status: "taught",
    covered: 36,
    opened: 39,
    asked: 14,
    note: "Hardest week so far, by question count.",
    deck: deck(
      5,
      "Light-dependent reactions",
      "Unit 2 · Photosynthesis",
      "Unit 2, point 2 — “light reactions”",
      [
        [
          "The light reactions",
          "Set up the whole chain before any one part, so they see where it is going.",
        ],
        [
          "Photosystem I",
          "Numbering is confusing — say plainly that II comes first and why.",
        ],
        [
          "Photosystem II",
          "Water splitting is the slide people remember. Spend time here.",
        ],
        [
          "ATP and NADPH",
          "End on the two products. Next class opens with exactly this.",
        ],
      ],
    ),
  },
  {
    n: 6,
    unit: "Unit 2 · Photosynthesis",
    topic: "Problem class on light reactions",
    status: "taught",
    covered: 42,
    opened: 37,
    asked: 5,
    note: "Repeat questions dropped after this class.",
    deck: deck(
      6,
      "Problem class: light reactions",
      "Unit 2 · Photosynthesis",
      "Unit 2, point 2 — “light reactions”",
      [
        [
          "Three worked problems",
          "Work the first, start the second and hand it over, let them do the third.",
        ],
        [
          "Where people slip",
          "Built from the questions asked after the last class, so it is specific to this batch.",
        ],
        [
          "Try these",
          "Silent five minutes. Walk the room rather than talking.",
        ],
        ["Answers", "Show the working, not just the result."],
      ],
    ),
  },
  {
    n: 7,
    unit: "Unit 2 · Photosynthesis",
    topic: "Structure and function revisited",
    status: "taught",
    covered: 48,
    opened: 39,
    asked: 4,
    note: "39 of 42 opened the notes. 27 used revision mode.",
    deck: deck(
      7,
      "Structure and function",
      "Unit 2 · Photosynthesis",
      "Unit 2, point 3 — “structural basis of photosynthesis”",
      [
        [
          "Back to the cell",
          "Deliberate callback to week 1. Students should notice they now understand the diagram better.",
        ],
        ["Structure and job", "Pair each structure with the step it performs."],
        [
          "Linking the two",
          "This is the slide that makes Unit 1 feel worth it.",
        ],
        ["Exit question", "One question on the way out, collected on paper."],
      ],
    ),
  },
  {
    n: 8,
    unit: "Unit 2 · Photosynthesis",
    topic: "Carbon fixation",
    status: "taught",
    covered: 55,
    opened: 36,
    asked: 8,
    note: "Started the Calvin cycle a class earlier than planned.",
    deck: deck(
      8,
      "Carbon fixation",
      "Unit 2 · Photosynthesis",
      "Unit 2, point 4 — “dark reactions and carbon fixation”",
      [
        [
          "Where carbon comes in",
          "Make the point that the carbon is a gas before it is a solid. That is the whole puzzle.",
        ],
        ["Fixation", "Introduce RuBP and rubisco. One name at a time."],
        [
          "Counting carbons",
          "First pass only. The full bookkeeping is next class.",
        ],
        ["Practice", "Short, to confirm the vocabulary landed."],
      ],
    ),
  },
  {
    n: 9,
    unit: "Unit 2 · Photosynthesis",
    topic: "The Calvin cycle",
    status: "next",
    covered: 61,
    opened: 31,
    asked: 4,
    note: "Two topics still to cover before Friday.",
    deck: CALVIN_DECK,
  },
  {
    n: 10,
    unit: "Unit 3 · Cellular respiration",
    topic: "Cellular respiration",
    status: "planned",
    covered: 61,
    opened: 0,
    asked: 0,
    note: "Needs the Calvin cycle finished first. Flagged as a gap.",
    deck: deck(
      10,
      "Cellular respiration",
      "Unit 3 · Cellular respiration",
      "Unit 3, point 1 — “glycolysis and the Krebs cycle”",
      [
        [
          "Respiration vs photosynthesis",
          "Put them side by side. Half the class thinks they are opposites; they are not quite.",
        ],
        ["Glycolysis", "Ten steps exist. Teach the shape, not the ten."],
        [
          "The Krebs cycle",
          "Another cycle — use the Calvin diagram as the mental template.",
        ],
        ["ATP count", "The number matters for the exam. Write it large."],
      ],
    ),
  },
  {
    n: 11,
    unit: "Unit 3 · Cellular respiration",
    topic: "The electron transport chain",
    status: "planned",
    covered: 61,
    opened: 0,
    asked: 0,
    note: "Planned for the week after the gap is closed.",
    deck: deck(
      11,
      "The electron transport chain",
      "Unit 3 · Cellular respiration",
      "Unit 3, point 2 — “electron transport and oxidative phosphorylation”",
      [
        [
          "The chain",
          "Callback to photosystems. The mechanism is familiar by now.",
        ],
        [
          "Where the energy goes",
          "The gradient is the idea to land, not the protein names.",
        ],
        ["Side by side", "Compare both pathways in one table."],
        ["Practice set", "Mixed questions across Units 2 and 3."],
      ],
    ),
  },
  {
    n: 12,
    unit: "Unit 3 · Revision",
    topic: "Revision and exam practice",
    status: "planned",
    covered: 61,
    opened: 0,
    asked: 0,
    note: "Revision week before the semester exam.",
    deck: deck(
      12,
      "Revision",
      "Unit 3 · Revision",
      "Units 1–3 — “semester revision”",
      [
        [
          "What the exam covers",
          "Be specific. Vagueness here causes most of the panic.",
        ],
        [
          "Unit 2 recap",
          "Built from the topics this batch asked most about, not a generic summary.",
        ],
        ["Unit 3 recap", "Shorter — it is fresher."],
        ["Past questions", "Work two under time, together."],
      ],
    ),
  },
];

/** Three teaching days a week, used to lay out the calendar. */
export const DAYS = ["Mon", "Wed", "Thu"] as const;
