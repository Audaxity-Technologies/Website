import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Six principles that were six paragraphs.
 *
 * Each one now opens as a worked example — a before and after drawn from the
 * system's own behaviour — so the claim is demonstrated rather than asserted.
 * Only the selected principle shows prose, which keeps the section to a
 * headline plus one line until the visitor asks for more.
 */

type Principle = {
  n: string;
  title: string;
  claim: string;
  /** What a naive system does. */
  without: string;
  /** What this one does instead. */
  with: string;
};

const PRINCIPLES: Principle[] = [
  {
    n: "01",
    title: "Understand first",
    claim: "No automation before comprehension.",
    without:
      "“Follow up with Priya” — a task with no owner, no date, no reason.",
    with: "Commitment · Priya · Wednesday evening · from “I'll get the deck to you”.",
  },
  {
    n: "02",
    title: "Quote or it didn't happen",
    claim: "Nothing is stored without the words it came from.",
    without: "A confident summary you cannot check.",
    with: "Every item carries its verbatim source line, and items without one are dropped.",
  },
  {
    n: "03",
    title: "Structure compounds",
    claim: "Each moment joins the ones before it.",
    without:
      "Every session starts from zero and answers from this session only.",
    with: "Friday's question is answered from Monday's commitment and Wednesday's blocker.",
  },
  {
    n: "04",
    title: "Contradictions are kept",
    claim: "A changed decision is recorded, not overwritten.",
    without: "The newest statement silently replaces the old one.",
    with: "Both are stored and linked as a conflict, with the date each was said.",
  },
  {
    n: "05",
    title: "Approval is the only door",
    claim: "The system proposes. You decide.",
    without: "An agent sends the email and tells you afterwards.",
    with: "The action sits pending until you approve, edit or reject it.",
  },
  {
    n: "06",
    title: "Narrow, then wide",
    claim: "Prove the pattern before extending it.",
    without: "Six half-built verticals.",
    with: "One domain finished properly, then the same layer applied elsewhere.",
  },
];

export function PrincipleStack({ className }: { className?: string }) {
  const [open, setOpen] = useState(0);

  return (
    <div
      className={cn("grid gap-px border border-border bg-border", className)}
    >
      {PRINCIPLES.map((p, i) => {
        const isOpen = i === open;

        return (
          <div key={p.n} className="bg-background">
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : i)}
                aria-expanded={isOpen}
                className="group flex w-full items-baseline gap-4 p-5 text-left transition-colors hover:bg-cream md:gap-8 md:p-7"
              >
                <span
                  className={cn(
                    "tech-label shrink-0 transition-colors",
                    isOpen ? "text-signal" : "",
                  )}
                >
                  {p.n}
                </span>

                <span className="flex-1">
                  <span
                    className={cn(
                      "block font-display text-xl font-medium transition-colors md:text-2xl",
                      isOpen && "text-signal",
                    )}
                  >
                    {p.title}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {p.claim}
                  </span>
                </span>

                <span
                  aria-hidden
                  className={cn(
                    "shrink-0 font-mono text-sm text-muted-foreground transition-transform duration-300",
                    isOpen && "rotate-45",
                  )}
                >
                  +
                </span>
              </button>
            </h3>

            <div
              className={cn(
                "grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
              )}
            >
              <div className="overflow-hidden">
                <div className="grid gap-px border-t border-border bg-border sm:grid-cols-2">
                  <div className="bg-background p-5 md:px-7 md:py-6">
                    <p className="tech-label">Without it</p>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {p.without}
                    </p>
                  </div>
                  <div className="bg-background p-5 md:px-7 md:py-6">
                    <p className="tech-label text-signal">With it</p>
                    <p className="mt-3 text-sm leading-relaxed">{p.with}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
