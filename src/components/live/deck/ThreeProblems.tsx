import { useState } from "react";

/**
 * One problem, three people, three different symptoms.
 *
 * The page described what Minutes does before it described what is wrong,
 * which leaves a reader agreeing with nothing in particular. Each panel is
 * written from the point of view of the person who has that problem, and
 * carries the number that makes it concrete — four answers, 45 into 36, and
 * a department that can count classes but not coverage.
 */

type Side = {
  key: string;
  who: string;
  headline: string;
  body: string[];
  /** The number that makes it real. */
  figure: { value: string; label: string };
  /** What Minutes does about this one, in a line. */
  answer: string;
};

const SIDES: Side[] = [
  {
    key: "student",
    who: "The student",
    headline: "Four students, four different portions.",
    body: [
      "Ask four students three days before an exam what is actually in the portion and you will get four different answers.",
      "One is going by the official syllabus. One by a senior's notes from last year. One by a WhatsApp forward. One by what they think the teacher stressed — usually the thing said twice rather than the thing that matters.",
      "None of them is being lazy. There is no reliable record of what was taught in that room, so each of them rebuilds it from fragments and then studies against their own guess.",
    ],
    figure: { value: "4", label: "versions of the same portion" },
    answer:
      "Notes, quizzes and flashcards built from the lecture itself, so there is one record instead of four guesses.",
  },
  {
    key: "teacher",
    who: "The teacher",
    headline: "45 hours of syllabus. 36 classes to teach it in.",
    body: [
      "They were handed a syllabus written for 45 hours of teaching and a timetable that will realistically give them 36. Nobody reconciles those two numbers for them.",
      "So the arithmetic happens alone, in the first week, usually at night: which topics get a full class, which get fifteen minutes, which quietly disappear by March.",
      "Then the material for every one of those classes gets built, and mostly rebuilt each year, because last year's version is on a laptop that has since been formatted.",
    ],
    figure: { value: "9", label: "hours that have to go somewhere" },
    answer:
      "A class-by-class plan with the compression already decided, and a ready deck for each class.",
  },
  {
    key: "institution",
    who: "The institution",
    headline: "It can count classes. It cannot count teaching.",
    body: [
      "A department can tell you how many classes were held. It cannot tell you how much of the syllabus was actually taught.",
      "Which is why that gap surfaces three weeks before the exams, instead of in week four when it could still be fixed.",
      "For a NAAC or NBA file, the same evidence then gets reconstructed from memory, months after the teaching happened.",
    ],
    figure: { value: "3 weeks", label: "too late to do anything about it" },
    answer:
      "Coverage measured from the lectures themselves, with the sentence it was taught in attached.",
  },
];

export function ThreeProblems() {
  const [open, setOpen] = useState("teacher");

  return (
    <div className="problems">
      <div className="problems-row">
        {SIDES.map((s) => {
          const isOpen = open === s.key;
          return (
            <article
              key={s.key}
              className={`problem ${isOpen ? "is-open" : ""}`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? "" : s.key)}
              >
                <span className="problem-who">{s.who}</span>
                <span className="problem-headline">{s.headline}</span>
                <span className="problem-figure">
                  <b>{s.figure.value}</b>
                  <small>{s.figure.label}</small>
                </span>
              </button>

              {isOpen && (
                <div className="problem-detail">
                  {s.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  <p className="problem-answer">
                    <span>What Minutes does</span>
                    {s.answer}
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <p className="problems-foot">
        One problem, three people, three different symptoms.
      </p>
    </div>
  );
}
