import { useState } from "react";

/**
 * The department view.
 *
 * The old version was a row of coloured tiles and a three-line ranking,
 * which showed a number per course and nothing a head of department could
 * act on. This one drills: department summary → a faculty member → the
 * classes they teach → how each one compares with where it should be in
 * week 9 of 12.
 *
 * The comparison is the point. A course at 68% is only good or bad once you
 * know what week it is.
 */

type Course = {
  code: string;
  name: string;
  /** Syllabus actually taught, from lecture transcripts. */
  taught: number;
  /** Where the plan says it should be by now. */
  expected: number;
  held: number;
  planned: number;
};

type Faculty = {
  id: string;
  name: string;
  courses: Course[];
};

const WEEK = 9;
const TOTAL_WEEKS = 12;

const FACULTY: Faculty[] = [
  {
    id: "iyer",
    name: "Prof. Iyer",
    courses: [
      {
        code: "CS-201",
        name: "Data structures",
        taught: 81,
        expected: 75,
        held: 27,
        planned: 27,
      },
      {
        code: "CS-205",
        name: "Discrete maths",
        taught: 78,
        expected: 75,
        held: 26,
        planned: 27,
      },
    ],
  },
  {
    id: "menon",
    name: "Prof. Menon",
    courses: [
      {
        code: "CS-304",
        name: "Operating systems",
        taught: 74,
        expected: 75,
        held: 26,
        planned: 27,
      },
    ],
  },
  {
    id: "rao",
    name: "Prof. Rao",
    courses: [
      {
        code: "CS-402",
        name: "Machine learning",
        taught: 68,
        expected: 75,
        held: 27,
        planned: 27,
      },
      {
        code: "CS-404",
        name: "Data mining",
        taught: 71,
        expected: 75,
        held: 25,
        planned: 27,
      },
    ],
  },
  {
    id: "nair",
    name: "Prof. Nair",
    courses: [
      {
        code: "CS-410",
        name: "Computer networks",
        taught: 52,
        expected: 75,
        held: 24,
        planned: 27,
      },
    ],
  },
  {
    id: "das",
    name: "Prof. Das",
    courses: [
      {
        code: "CS-115",
        name: "Programming basics",
        taught: 45,
        expected: 75,
        held: 19,
        planned: 27,
      },
    ],
  },
];

const ALL = FACULTY.flatMap((f) => f.courses);

/** How far behind or ahead, in plain words. */
function gapLabel(taught: number, expected: number) {
  const diff = taught - expected;
  if (diff >= 3)
    return { text: `${diff} points ahead`, tone: "ahead" as const };
  if (diff <= -10)
    return { text: `${-diff} points behind`, tone: "behind" as const };
  if (diff <= -3)
    return { text: `${-diff} points behind`, tone: "watch" as const };
  return { text: "On track", tone: "ok" as const };
}

const TONE_CLASS = {
  ahead: "text-ember",
  ok: "text-muted-foreground",
  watch: "text-steel",
  behind: "text-signal",
};

export function HODDashboard() {
  const [openId, setOpenId] = useState("rao");

  const deptTaught = Math.round(
    ALL.reduce((sum, c) => sum + c.taught, 0) / ALL.length,
  );
  const held = ALL.reduce((sum, c) => sum + c.held, 0);
  const planned = ALL.reduce((sum, c) => sum + c.planned, 0);
  const behind = ALL.filter((c) => c.taught - c.expected <= -3).length;

  return (
    <div className="border border-border bg-background">
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5 font-mono text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-ember" />
          <span className="font-semibold text-foreground">
            MINUTES · Computer Science
          </span>
        </span>
        <span>
          Week {WEEK} of {TOTAL_WEEKS}
        </span>
      </div>

      {/* Department summary: the three numbers a HOD opens this for. */}
      <div className="grid gap-px border-b border-border bg-border sm:grid-cols-3">
        <div className="bg-background p-5">
          <p className="font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
            Classes held
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight">
            {held} <span className="text-muted-foreground">/ {planned}</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Attendance registers
          </p>
        </div>
        <div className="bg-background p-5">
          <p className="font-mono text-[0.6875rem] tracking-widest text-signal uppercase">
            Syllabus actually taught
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-signal">
            {deptTaught}%
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            From lecture transcripts
          </p>
        </div>
        <div className="bg-background p-5">
          <p className="font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase">
            Courses behind
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight">
            {behind}{" "}
            <span className="text-muted-foreground">of {ALL.length}</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Against the week {WEEK} plan
          </p>
        </div>
      </div>

      {/* Faculty, each opening to the classes they teach. */}
      <div>
        {FACULTY.map((f) => {
          const open = openId === f.id;
          const avg = Math.round(
            f.courses.reduce((s, c) => s + c.taught, 0) / f.courses.length,
          );
          const worst = Math.min(
            ...f.courses.map((c) => c.taught - c.expected),
          );
          const tone = gapLabel(avg, 75).tone;

          return (
            <div key={f.id} className="border-b border-border last:border-b-0">
              <button
                type="button"
                onClick={() => setOpenId(open ? "" : f.id)}
                aria-expanded={open}
                className="flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors hover:bg-cream"
              >
                <span
                  aria-hidden
                  className={`font-mono text-xs transition-transform ${open ? "rotate-90" : ""}`}
                >
                  ›
                </span>
                <span className="flex-1 text-sm font-medium">{f.name}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {f.courses.length} course{f.courses.length > 1 ? "s" : ""}
                </span>
                <span className="w-28 text-right font-mono text-xs">
                  <span className={TONE_CLASS[worst <= -10 ? "behind" : tone]}>
                    {avg}% taught
                  </span>
                </span>
              </button>

              {open && (
                <ul className="bg-cream px-5 pb-4">
                  {f.courses.map((c) => {
                    const gap = gapLabel(c.taught, c.expected);
                    return (
                      <li key={c.code} className="py-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-sm">
                            <span className="font-mono text-xs text-muted-foreground">
                              {c.code}
                            </span>{" "}
                            {c.name}
                          </span>
                          <span
                            className={`font-mono text-[0.6875rem] tracking-wide uppercase ${TONE_CLASS[gap.tone]}`}
                          >
                            {gap.text}
                          </span>
                        </div>

                        {/* Taught against the expected mark for this week. */}
                        <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-border">
                          <div
                            className="absolute inset-y-0 left-0 rounded-full bg-signal"
                            style={{ width: `${c.taught}%` }}
                          />
                          <div
                            className="absolute inset-y-0 w-px bg-foreground"
                            style={{ left: `${c.expected}%` }}
                            aria-hidden
                          />
                        </div>

                        <p className="mt-1.5 font-mono text-[0.625rem] text-muted-foreground">
                          {c.taught}% taught · {c.held} of {c.planned} classes
                          held · marker shows the week {WEEK} target
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <p className="border-t border-border py-3.5 text-center font-mono text-[0.625rem] tracking-wide text-muted-foreground uppercase opacity-70">
        Example screen with sample department data
      </p>
    </div>
  );
}
