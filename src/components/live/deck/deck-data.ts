import type { VisualKey } from "./slide-visuals";

/**
 * A generated class deck.
 *
 * The point of showing this on the site is that Minutes does not just list
 * slide titles — it writes the slide and the thing the teacher says while
 * it is up. `say` is the speaker note: what this class sounds like out loud.
 */

export type Slide = {
  n: number;
  title: string;
  /** On-slide text. Kept short, the way a projector slide should be. */
  points?: string[];
  visual?: VisualKey;
  /** Speaker notes: what the teacher explains while this slide is up. */
  say: string;
  /** Roughly how long this slide should take. */
  minutes: number;
};

export type Deck = {
  course: string;
  classNo: number;
  title: string;
  unit: string;
  /** Where the syllabus says this comes from. */
  syllabusRef: string;
  /** Minutes of teaching the deck is paced for. */
  length: number;
  /** Class size the deck was built for. */
  room: number;
  slides: Slide[];
};

export const CALVIN_DECK: Deck = {
  course: "BIO-101",
  classNo: 7,
  title: "The Calvin cycle",
  unit: "Unit 2 · Photosynthesis",
  syllabusRef: "Unit 2, point 4 — “dark reactions and carbon fixation”",
  length: 40,
  room: 70,
  slides: [
    {
      n: 1,
      title: "Where we left off",
      visual: "handoff",
      points: [
        "Light reactions made ATP and NADPH",
        "Nothing has been built yet",
      ],
      say: "Open by reminding them the last class ended with two products and no sugar. Ask what those products were before showing the answer — most of the room will remember ATP and miss NADPH.",
      minutes: 4,
    },
    {
      n: 2,
      title: "The question for today",
      points: [
        "A plant takes in CO₂, a gas",
        "It produces glucose, a solid",
        "Where does the carbon come from, and what pays for it?",
      ],
      say: "Frame it as a bookkeeping problem rather than a memorisation one. Carbon has to come from somewhere and the energy has to be spent by something. That framing is what makes the next slide land.",
      minutes: 5,
    },
    {
      n: 3,
      title: "Three stages, one loop",
      visual: "cycle",
      points: ["Fixation", "Reduction", "Regeneration"],
      say: "Walk the ring once slowly. The word to stress is cycle: RuBP is remade at the end, which is why it can run again. Students who think of it as a line get stuck on the next slide.",
      minutes: 9,
    },
    {
      n: 4,
      title: "Counting the carbons",
      visual: "carbon",
      points: [
        "Three turns make six G3P",
        "Only one leaves",
        "Five rebuild RuBP",
      ],
      say: "This is the slide people get wrong in the exam. Count out loud with the class. Expect the question “why only one?” — answer it with the regeneration arrow from the previous slide.",
      minutes: 10,
    },
    {
      n: 5,
      title: "What it costs",
      visual: "yield",
      points: ["9 ATP and 6 NADPH per three turns"],
      say: "Connect it back to the first slide: this is exactly what the light reactions were for. If you are short of time, this is the slide to compress.",
      minutes: 5,
    },
    {
      n: 6,
      title: "Check, and before next class",
      points: [
        "Why is it called a cycle?",
        "How many turns for one glucose?",
        "Read: Chapter 8 diagrams",
      ],
      say: "Take the two questions from the room rather than answering them. The reading matters — next class assumes they have seen the Chapter 8 flowcharts.",
      minutes: 7,
    },
  ],
};
