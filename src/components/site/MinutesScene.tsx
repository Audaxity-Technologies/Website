import { BookOpen, CalendarDays, Quote } from "lucide-react";
import { cn } from "@/lib/utils";

export function MinutesScene({ className }: { className?: string }) {
  return (
    <div className={cn("demo-window", className)}>
      <div className="demo-toolbar">
        <strong>Minutes</strong>
        <span className="text-sm text-muted-foreground">
          BIO-101 / Lecture 15
        </span>
      </div>
      <div className="demo-content course-notes">
        <p className="section-label">Your lecture notes</p>
        <h3>Photosynthesis &amp; the Calvin cycle</h3>
        <p>
          The light reactions produce ATP and NADPH. The Calvin cycle uses them
          to fix carbon dioxide into sugars.
        </p>
        <span className="course-source">
          <Quote size={14} aria-hidden />
          Lecture 15 · 18:32–19:47
        </span>
        <div className="border-t border-border pt-5 mt-2 flex items-start gap-3">
          <BookOpen size={20} aria-hidden className="text-signal shrink-0" />
          <div>
            <h4 className="text-base font-medium">Connected to your course</h4>
            <p className="mt-2 text-sm">
              Light reactions · Lecture 14
              <br />
              Carbon fixation · Syllabus §4.2
            </p>
          </div>
        </div>
        <div className="border-t border-border pt-5 flex items-start gap-3">
          <CalendarDays
            size={20}
            aria-hidden
            className="text-signal shrink-0"
          />
          <div>
            <h4 className="text-base font-medium">Before your next class</h4>
            <p className="mt-2 text-sm">
              Review Chapter 8 diagrams for Thursday’s quiz.
            </p>
          </div>
        </div>
      </div>
      <p className="demo-caption">
        Illustrative product preview · sample lecture
      </p>
    </div>
  );
}
