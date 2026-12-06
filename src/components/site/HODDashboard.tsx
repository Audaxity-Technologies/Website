import { useState } from "react";

/**
 * The department view, as charts rather than a table of percentages.
 *
 * A head of department has three questions, in this order: are we drifting,
 * which course is worst, and who do I talk to. So the screen answers them in
 * that order — a pace line for the whole department, a dumbbell chart
 * ranking every course against where it should be, then the faculty list.
 *
 * Charts are hand-drawn SVG rather than a chart library: they inherit the
 * theme's colours exactly, cost nothing in bundle size, and these two shapes
 * are simpler to draw than to configure.
 */

type Course = {
  code: string;
  name: string;
  faculty: string;
  /** Syllabus actually taught, from lecture transcripts. */
  taught: number;
  /** Where the plan says it should be in week 9. */
  expected: number;
  held: number;
  planned: number;
};

const WEEK = 9;
const TOTAL_WEEKS = 12;

const COURSES: Course[] = [
  {
    code: "CS-201",
    name: "Data structures",
    faculty: "Prof. Iyer",
    taught: 81,
    expected: 75,
    held: 27,
    planned: 27,
  },
  {
    code: "CS-205",
    name: "Discrete maths",
    faculty: "Prof. Iyer",
    taught: 78,
    expected: 75,
    held: 26,
    planned: 27,
  },
  {
    code: "CS-304",
    name: "Operating systems",
    faculty: "Prof. Menon",
    taught: 74,
    expected: 75,
    held: 26,
    planned: 27,
  },
  {
    code: "CS-404",
    name: "Data mining",
    faculty: "Prof. Rao",
    taught: 71,
    expected: 75,
    held: 25,
    planned: 27,
  },
  {
    code: "CS-402",
    name: "Machine learning",
    faculty: "Prof. Rao",
    taught: 68,
    expected: 75,
    held: 27,
    planned: 27,
  },
  {
    code: "CS-410",
    name: "Computer networks",
    faculty: "Prof. Nair",
    taught: 52,
    expected: 75,
    held: 24,
    planned: 27,
  },
  {
    code: "CS-115",
    name: "Programming basics",
    faculty: "Prof. Das",
    taught: 45,
    expected: 75,
    held: 19,
    planned: 27,
  },
];

/** Department average, week by week, against the plan. */
const PACE: { week: number; planned: number; actual: number | null }[] = [
  { week: 1, planned: 8, actual: 8 },
  { week: 2, planned: 17, actual: 16 },
  { week: 3, planned: 25, actual: 24 },
  { week: 4, planned: 33, actual: 31 },
  { week: 5, planned: 42, actual: 38 },
  { week: 6, planned: 50, actual: 45 },
  { week: 7, planned: 58, actual: 52 },
  { week: 8, planned: 67, actual: 60 },
  { week: 9, planned: 75, actual: 67 },
  { week: 10, planned: 83, actual: null },
  { week: 11, planned: 92, actual: null },
  { week: 12, planned: 100, actual: null },
];

const FACULTY = [...new Set(COURSES.map((c) => c.faculty))];

function gap(c: Course) {
  return c.taught - c.expected;
}

function tone(d: number) {
  if (d >= 3) return "ahead";
  if (d <= -10) return "behind";
  if (d <= -3) return "watch";
  return "ok";
}

const TONE_TEXT: Record<string, string> = {
  ahead: "ahead of plan",
  ok: "on track",
  watch: "slipping",
  behind: "behind",
};

/** Department pace: planned against actual, with the shortfall shaded. */
function PaceChart() {
  const W = 620;
  const H = 190;
  const padL = 34;
  const padR = 12;
  const padT = 14;
  const padB = 28;

  const x = (week: number) =>
    padL + ((week - 1) / (TOTAL_WEEKS - 1)) * (W - padL - padR);
  const y = (pct: number) => padT + (1 - pct / 100) * (H - padT - padB);

  const plannedPath = PACE.map(
    (p, i) => `${i ? "L" : "M"} ${x(p.week)} ${y(p.planned)}`,
  ).join(" ");
  const done = PACE.filter((p) => p.actual !== null);
  const actualPath = done
    .map((p, i) => `${i ? "L" : "M"} ${x(p.week)} ${y(p.actual!)}`)
    .join(" ");

  // The gap between the two lines is the thing to notice.
  const gapArea =
    done
      .map((p, i) => `${i ? "L" : "M"} ${x(p.week)} ${y(p.planned)}`)
      .join(" ") +
    " " +
    [...done]
      .reverse()
      .map((p) => `L ${x(p.week)} ${y(p.actual!)}`)
      .join(" ") +
    " Z";

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img">
      <title>
        Department syllabus coverage by week. The plan reaches 75% by week 9;
        actual coverage is 67%.
      </title>

      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line
            x1={padL}
            y1={y(v)}
            x2={W - padR}
            y2={y(v)}
            stroke="var(--border)"
            strokeWidth="1"
          />
          <text
            x={padL - 8}
            y={y(v) + 3}
            textAnchor="end"
            fontSize="9"
            fill="var(--muted-foreground)"
            fontFamily="var(--font-mono)"
          >
            {v}
          </text>
        </g>
      ))}

      <path d={gapArea} fill="var(--ember-soft)" />
      <path
        d={plannedPath}
        fill="none"
        stroke="var(--muted-foreground)"
        strokeWidth="1.25"
        strokeDasharray="4 4"
      />
      <path d={actualPath} fill="none" stroke="var(--signal)" strokeWidth="2" />

      {done.map((p) => (
        <circle
          key={p.week}
          cx={x(p.week)}
          cy={y(p.actual!)}
          r="2.5"
          fill="var(--signal)"
        />
      ))}

      {/* Today */}
      <line
        x1={x(WEEK)}
        y1={padT}
        x2={x(WEEK)}
        y2={H - padB}
        stroke="var(--foreground)"
        strokeWidth="1"
      />
      <text
        x={x(WEEK)}
        y={padT - 3}
        textAnchor="middle"
        fontSize="8.5"
        fill="var(--foreground)"
        fontFamily="var(--font-mono)"
      >
        NOW
      </text>

      {PACE.filter((p) => p.week % 2 === 1).map((p) => (
        <text
          key={p.week}
          x={x(p.week)}
          y={H - 10}
          textAnchor="middle"
          fontSize="9"
          fill="var(--muted-foreground)"
          fontFamily="var(--font-mono)"
        >
          W{p.week}
        </text>
      ))}
    </svg>
  );
}

/** Each course: where it should be, where it is, and the distance between. */
function GapChart({ onPick }: { onPick: (c: Course) => void }) {
  const sorted = [...COURSES].sort((a, b) => gap(a) - gap(b));
  const rowH = 30;
  const W = 620;
  const padL = 150;
  const padR = 46;
  const H = sorted.length * rowH + 26;
  const x = (pct: number) => padL + (pct / 100) * (W - padL - padR);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img">
      <title>
        Every course against its week 9 target. Programming basics is furthest
        behind at 45% against a 75% target.
      </title>

      {[0, 25, 50, 75, 100].map((v) => (
        <line
          key={v}
          x1={x(v)}
          y1="16"
          x2={x(v)}
          y2={H - 14}
          stroke="var(--border)"
          strokeDasharray={v === 75 ? "0" : "2 4"}
          strokeWidth={v === 75 ? 1.25 : 1}
        />
      ))}
      <text
        x={x(75)}
        y="10"
        textAnchor="middle"
        fontSize="8.5"
        fill="var(--foreground)"
        fontFamily="var(--font-mono)"
      >
        TARGET
      </text>

      {sorted.map((c, i) => {
        const cy = 30 + i * rowH;
        const d = gap(c);
        const t = tone(d);
        const colour =
          t === "behind"
            ? "var(--signal)"
            : t === "watch"
              ? "var(--steel)"
              : "var(--ember)";
        return (
          <g key={c.code} className="gap-row" onClick={() => onPick(c)}>
            <text x="0" y={cy + 3} fontSize="10.5" fill="var(--foreground)">
              {c.name}
            </text>
            <text
              x="0"
              y={cy + 14}
              fontSize="8.5"
              fill="var(--muted-foreground)"
              fontFamily="var(--font-mono)"
            >
              {c.code} · {c.faculty}
            </text>

            {/* The distance from target to actual. */}
            <line
              x1={x(c.expected)}
              y1={cy}
              x2={x(c.taught)}
              y2={cy}
              stroke={colour}
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.5"
            />
            <circle
              cx={x(c.expected)}
              cy={cy}
              r="3.5"
              fill="var(--background)"
              stroke="var(--muted-foreground)"
              strokeWidth="1.25"
            />
            <circle cx={x(c.taught)} cy={cy} r="5" fill={colour} />

            <text
              x={W - 6}
              y={cy + 3}
              textAnchor="end"
              fontSize="10"
              fill={colour}
              fontFamily="var(--font-mono)"
            >
              {d > 0 ? `+${d}` : d}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function HODDashboard() {
  const [openFaculty, setOpenFaculty] = useState<string | null>(null);

  const deptTaught = Math.round(
    COURSES.reduce((s, c) => s + c.taught, 0) / COURSES.length,
  );
  const held = COURSES.reduce((s, c) => s + c.held, 0);
  const planned = COURSES.reduce((s, c) => s + c.planned, 0);
  const behind = COURSES.filter((c) => gap(c) <= -3).length;

  return (
    <div className="demo-window">
      <div className="demo-toolbar">
        <strong>Minutes · Computer Science</strong>
        <span className="text-muted-foreground">
          Week {WEEK} of {TOTAL_WEEKS}
        </span>
      </div>

      <div className="cal-summary">
        <div>
          <p className="section-label">Classes held</p>
          <p className="cal-stat">
            {held} <span>/ {planned}</span>
          </p>
          <p className="hod-sub">Attendance registers</p>
        </div>
        <div>
          <p className="section-label text-signal">Syllabus taught</p>
          <p className="cal-stat text-signal">{deptTaught}%</p>
          <p className="hod-sub">From lecture transcripts</p>
        </div>
        <div>
          <p className="section-label">Courses behind</p>
          <p className="cal-stat">
            {behind} <span>of {COURSES.length}</span>
          </p>
          <p className="hod-sub">Against the week {WEEK} plan</p>
        </div>
      </div>

      <div className="hod-charts">
        <section>
          <p className="section-label">Are we drifting?</p>
          <PaceChart />
          <p className="chart-key">
            <span className="key-line is-actual" /> taught
            <span className="key-line is-planned" /> planned
            <span className="key-swatch" /> the shortfall
          </p>
        </section>

        <section>
          <p className="section-label">Which course needs attention?</p>
          <GapChart onPick={(c) => setOpenFaculty(c.faculty)} />
          <p className="chart-key">
            <span className="key-dot is-hollow" /> week {WEEK} target
            <span className="key-dot" /> actually taught
          </p>
        </section>
      </div>

      {/* Then the people. */}
      <div className="hod-faculty">
        <p className="section-label">Who to talk to</p>
        {FACULTY.map((f) => {
          const mine = COURSES.filter((c) => c.faculty === f);
          const worst = Math.min(...mine.map(gap));
          const open = openFaculty === f;
          return (
            <div key={f}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenFaculty(open ? null : f)}
              >
                <span aria-hidden className={open ? "is-open" : undefined}>
                  ›
                </span>
                <span className="hod-name">{f}</span>
                <span className="hod-count">
                  {mine.length} course{mine.length > 1 ? "s" : ""}
                </span>
                <span className={`hod-tone is-${tone(worst)}`}>
                  {TONE_TEXT[tone(worst)]}
                </span>
              </button>
              {open && (
                <ul>
                  {mine.map((c) => (
                    <li key={c.code}>
                      <span>
                        <strong>{c.name}</strong> {c.code}
                      </span>
                      <span className="hod-numbers">
                        {c.taught}% taught · {c.held}/{c.planned} classes
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <p className="demo-caption">
        Example screen with sample department data. Select a course to see who
        teaches it.
      </p>
    </div>
  );
}
