import { AlertTriangle, CircleSlash, Clock, FileWarning } from "lucide-react";

/**
 * The five courses that need a head of department this week.
 *
 * A department view that opens on forty courses is a report, not a tool.
 * This opens on the handful that need someone, each with the reason stated
 * plainly enough to raise with a colleague without re-deriving it.
 *
 * Three rules from the service this mirrors, all of them visible on screen
 * because they are the argument for trusting the rest of the number:
 *
 *   **Published against delivered** is the most actionable fact here. The
 *   class happened and the students cannot revise it.
 *
 *   **Silence is relative.** Nine days of nothing means one thing on a
 *   weekly course and another on a daily one, so the comparison is always
 *   against how often that course normally runs.
 *
 *   **Absent is not zero.** A "behind" claim needs a mapped syllabus and
 *   term dates. Without both, no such claim is made — and the row says so
 *   rather than showing a reassuring 0%.
 */

type Signal = "unpublished" | "silence" | "behind" | "unknown";

const ROWS: {
  code: string;
  name: string;
  signal: Signal;
  headline: string;
  detail: string;
}[] = [
  {
    code: "CS-304",
    name: "Operating systems",
    signal: "unpublished",
    headline: "6 classes taught, notes not approved",
    detail:
      "The classes happened. Until the notes are approved, the students have nothing to revise from them.",
  },
  {
    code: "CS-412",
    name: "Compiler design",
    signal: "silence",
    headline: "11 days since the last class",
    detail:
      "This course normally runs twice a week. Eleven days is four missed sittings, not a quiet patch.",
  },
  {
    code: "CS-205",
    name: "Discrete maths",
    signal: "behind",
    headline: "Week 9 of 12, syllabus 61% covered",
    detail:
      "The plan expects 75% by now. Three topics in unit 4 have had no teaching time allocated at all.",
  },
  {
    code: "CS-118",
    name: "Professional ethics",
    signal: "unknown",
    headline: "No coverage claim available",
    detail:
      "No term dates are mapped for this course, so there is no plan to be behind. Nothing is reported rather than reporting zero.",
  },
  {
    code: "CS-201",
    name: "Data structures",
    signal: "unpublished",
    headline: "1 class taught, notes not approved",
    detail:
      "Last Thursday’s class. Everything else on this course is published and current.",
  },
];

const ICONS: Record<Signal, typeof AlertTriangle> = {
  unpublished: FileWarning,
  silence: Clock,
  behind: AlertTriangle,
  unknown: CircleSlash,
};

const LABELS: Record<Signal, string> = {
  unpublished: "Taught, not published",
  silence: "Silence",
  behind: "Behind the plan",
  unknown: "Not measurable",
};

export function DeliveryTriage() {
  return (
    <div className="triage">
      <div className="triage-head">
        <h4>This week, these five.</h4>
        <p>
          Out of 38 courses in the department. Each one says why, in words you
          can take to the person teaching it.
        </p>
      </div>

      <ul className="triage-list">
        {ROWS.map((row) => {
          const Icon = ICONS[row.signal];
          return (
            <li key={row.code} data-signal={row.signal}>
              <span className="triage-signal">
                <Icon size={14} aria-hidden />
                {LABELS[row.signal]}
              </span>
              <p className="triage-course">
                <strong>{row.code}</strong> {row.name}
              </p>
              <p className="triage-headline">{row.headline}</p>
              <p className="triage-detail">{row.detail}</p>
            </li>
          );
        })}
      </ul>

      <p className="triage-rule">
        No teacher score and no ranking of colleagues. A number computed from
        partial data and put in a league table is a management artefact, not a
        measurement — and it would change what gets recorded.
      </p>
    </div>
  );
}
