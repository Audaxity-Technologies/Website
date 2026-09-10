import { cn } from "@/lib/utils";

/** Product mockup: course-aware academic intelligence surface. */
export function MinutesScene({ className }: { className?: string }) {
  return (
    <div className={cn("border border-border bg-paper shadow-[0_24px_60px_-40px_rgba(43,38,32,0.5)]", className)}>
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="signal-dot inline-block size-1.5 rounded-full bg-signal" />
          <span className="font-mono text-[0.68rem] tracking-[0.16em] uppercase">
            Minutes · BIO-101
          </span>
        </div>
        <span className="font-mono text-[0.65rem] text-muted-foreground">Lecture 15</span>
      </div>

      <div className="grid gap-px bg-border sm:grid-cols-[1.15fr_1fr]">
        <div className="bg-paper p-5">
          <p className="tech-label">Extracted concepts</p>
          <ul className="mt-4 space-y-2.5">
            {[
              ["Photosynthesis", "new"],
              ["Calvin cycle", "linked"],
              ["Light-dependent reactions", "revisited"],
              ["Chlorophyll", "prerequisite"],
            ].map(([c, tag]) => (
              <li key={c} className="flex items-center justify-between border-b border-border pb-2">
                <span className="text-sm">{c}</span>
                <span className="font-mono text-[0.62rem] tracking-wide text-signal uppercase">
                  {tag}
                </span>
              </li>
            ))}
          </ul>

          <p className="tech-label mt-7">Course connections</p>
          <div className="mt-3 space-y-2 font-mono text-[0.68rem] text-muted-foreground">
            <p>Lecture 15 → Module 4 → Syllabus §4.2</p>
            <p>Calvin cycle → Light reactions (Lecture 14)</p>
            <p>Exam · Chapter 8 · next week</p>
          </div>
        </div>

        <div className="bg-cream p-5">
          <p className="tech-label">Ask your course</p>
          <div className="mt-4 border border-border bg-paper p-3 text-sm">
            "Explain the Calvin cycle step by step."
          </div>
          <div className="mt-3 border-l-2 border-signal bg-paper/60 p-3 text-sm leading-relaxed">
            Lecture 15 covered <span className="text-signal">photosynthesis</span>, extending the
            light reactions from Lecture 14. It underpins next week's exam and Section 4.2 of the
            syllabus.
          </div>
          <p className="tech-label mt-7">Generated</p>
          <ul className="mt-3 space-y-2">
            {["Revision sheet · 6 concept checks", "Task · Chapter 8 exam prep", "Reading · Chapter 8 diagrams"].map(
              (o) => (
                <li key={o} className="flex items-center gap-2 text-sm">
                  <span className="size-1 rounded-full bg-signal" />
                  {o}
                </li>
              ),
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
