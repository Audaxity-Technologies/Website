import { useState } from "react";
import { Presentation } from "lucide-react";
import { SEMESTER, type Week } from "./semester-data";
import { SlideViewer } from "./SlideViewer";

/**
 * The semester, as a calendar a teacher can scan in one look.
 *
 * This replaces a strip of week tabs and two bullet lists. A teacher's
 * actual question is "what am I teaching, and when" — which is a calendar
 * question, so it is now a calendar. The coverage bar along the top answers
 * the second question, "am I behind", without needing a separate view.
 *
 * Clicking a week opens its deck.
 */
export function SemesterCalendar() {
  const [openWeek, setOpenWeek] = useState<Week | null>(null);

  const current = SEMESTER.find((w) => w.status === "next") ?? SEMESTER[0]!;
  const taught = SEMESTER.filter((w) => w.status === "taught").length;

  return (
    <div className="demo-window">
      <div className="demo-toolbar">
        <strong>Minutes · BIO-101</strong>
        <span className="text-muted-foreground">
          Semester plan · Prof. Smith
        </span>
      </div>

      {/* Where the semester stands, before the detail. */}
      <div className="cal-summary">
        <div>
          <p className="section-label">Syllabus covered</p>
          <p className="cal-stat text-signal">{current.covered}%</p>
        </div>
        <div>
          <p className="section-label">Weeks taught</p>
          <p className="cal-stat">
            {taught} <span>/ {SEMESTER.length}</span>
          </p>
        </div>
        <div className="cal-progress">
          <p className="section-label">Pace</p>
          <div
            className="cal-track"
            role="meter"
            aria-label="Syllabus covered against the week 9 target"
            aria-valuenow={current.covered}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="cal-fill"
              style={{ width: `${current.covered}%` }}
            />
            <span className="cal-target" style={{ left: "75%" }} aria-hidden />
          </div>
          <p className="cal-hint">Marker is where week {current.n} should be</p>
        </div>
      </div>

      {/* The calendar itself. */}
      <ol className="cal-grid">
        {SEMESTER.map((w) => (
          <li key={w.n}>
            <button
              type="button"
              onClick={() => setOpenWeek(w)}
              className={`cal-cell is-${w.status}`}
              aria-label={`Week ${w.n}, ${w.topic}. Open the class deck.`}
            >
              <span className="cal-week">Week {w.n}</span>
              <span className="cal-topic">{w.topic}</span>
              <span className="cal-unit">{w.unit.split(" · ")[1]}</span>

              <span className="cal-foot">
                <Presentation size={13} aria-hidden />
                {w.deck.slides.length} slides
              </span>

              {w.status === "next" && (
                <span className="cal-flag">This week</span>
              )}
              {w.n === 10 && (
                <span className="cal-flag is-warn">Gap ahead</span>
              )}
            </button>
          </li>
        ))}
      </ol>

      <p className="demo-caption">
        Example screen with sample course data. Select any week to open its
        deck.
      </p>

      {openWeek && (
        <SlideViewer
          deck={openWeek.deck}
          open
          onClose={() => setOpenWeek(null)}
        />
      )}
    </div>
  );
}
