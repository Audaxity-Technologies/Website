import { useState } from "react";
import { cn } from "@/lib/utils";
import { useOnScreen, useReducedMotion } from "./useOnScreen";
import { StatusToken, type Status } from "./StatusToken";

/**
 * Capture → Understand → Remember → Prepare → Approve → Act.
 *
 * The spine of both products, and the one diagram that has to carry the
 * approval-first idea: the Approve stage is the only way into Act, and it is
 * drawn as a gate rather than another arrow.
 *
 * The flowing particles are the animated-beam technique from Magic UI,
 * rebuilt as a single inline SVG against the Audaxity tokens — a stroked path
 * with a dash offset animation, no library component and no default styling.
 */

export type Stage = {
  key: string;
  label: string;
  caption: string;
  status: Status;
  /** What the stage actually does, shown when it is selected. */
  detail: string;
};

export const DEFAULT_STAGES: Stage[] = [
  {
    key: "capture",
    label: "Capture",
    caption: "Start a session",
    status: "working",
    detail:
      "Record a session deliberately or bring in an audio file. The prototype captures on a phone and uploads the conversation for processing.",
  },
  {
    key: "understand",
    label: "Understand",
    caption: "Find the useful details",
    status: "working",
    detail:
      "The software finds decisions, commitments, questions and requirements. Each extracted item keeps the original words so you can check it.",
  },
  {
    key: "remember",
    label: "Remember",
    caption: "Keep the context",
    status: "working",
    detail:
      "New information joins the earlier record with its source intact. When statements conflict, both remain available for review.",
  },
  {
    key: "prepare",
    label: "Prepare",
    caption: "Suggest the next step",
    status: "working",
    detail:
      "The system proposes the action it believes follows, with the reason and the source it came from attached.",
  },
  {
    key: "approve",
    label: "Approve",
    caption: "Review and decide",
    status: "working",
    detail:
      "Nothing reaches the outside world without a person saying yes. Approval is the only transition into execution, and it can be edited or rejected first.",
  },
  {
    key: "act",
    label: "Act",
    caption: "Connections in development",
    status: "building",
    detail:
      "Approved actions can move into execution. Live calendar and mail integrations are still in development and have not yet been exercised against a live account.",
  },
];

export function PipelineFlow({
  stages = DEFAULT_STAGES,
  className,
}: {
  stages?: Stage[];
  className?: string;
}) {
  const reduced = useReducedMotion();
  const { ref, intersecting } = useOnScreen<HTMLDivElement>(0.2);
  const [active, setActive] = useState(0);

  const animate = intersecting && !reduced;
  const current = stages[active] ?? stages[0] ?? DEFAULT_STAGES[0]!;

  return (
    <div ref={ref} className={cn("demo-window", className)}>
      {/* Stage rail */}
      <ol className="grid grid-cols-2 gap-px bg-border md:grid-cols-6">
        {stages.map((s, i) => {
          const isApprove = s.key === "approve";
          const selected = i === active;

          return (
            <li key={s.key} className="relative bg-paper">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={selected}
                className={cn(
                  "flex h-full w-full flex-col items-start gap-1 p-4 text-left transition-colors",
                  selected ? "bg-cream" : "hover:bg-cream/60",
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[0.625rem] tracking-[0.14em] uppercase",
                    selected ? "text-signal" : "text-muted-foreground",
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>

                <span
                  className={cn(
                    "font-display text-base font-medium transition-colors",
                    isApprove && "text-signal",
                  )}
                >
                  {s.label}
                </span>

                <span className="text-sm leading-snug text-muted-foreground">
                  {s.caption}
                </span>

                {isApprove && (
                  <span className="mt-1 text-xs text-signal">Your review</span>
                )}
              </button>

              {/* Selected marker */}
              <span
                aria-hidden
                className={cn(
                  "absolute inset-x-0 bottom-0 h-px transition-colors",
                  selected ? "bg-signal" : "bg-transparent",
                )}
              />
            </li>
          );
        })}
      </ol>

      {/* Flow line */}
      <div className="border-t border-border px-4 py-5">
        <svg
          viewBox="0 0 600 24"
          className="h-6 w-full"
          preserveAspectRatio="none"
          aria-hidden
        >
          <line
            x1="4"
            y1="12"
            x2="596"
            y2="12"
            stroke="var(--border)"
            strokeWidth="1"
          />

          {/* Travelling information */}
          <line
            x1="4"
            y1="12"
            x2="596"
            y2="12"
            stroke="var(--signal)"
            strokeWidth="1.5"
            strokeDasharray="3 14"
            strokeLinecap="round"
            className={animate ? "flow-line" : undefined}
            opacity={animate ? 0.9 : 0.35}
          />

          {/* The approval gate sits between stage 5 and 6 */}
          <g>
            <line
              x1="495"
              y1="2"
              x2="495"
              y2="22"
              stroke="var(--signal)"
              strokeWidth="1.5"
            />
            <circle
              cx="495"
              cy="12"
              r="4"
              fill="var(--paper)"
              stroke="var(--signal)"
            />
          </g>

          {stages.map((_, i) => (
            <circle
              key={i}
              cx={4 + (i * 592) / (stages.length - 1)}
              cy="12"
              r={i === active ? 4 : 2.5}
              fill={i === active ? "var(--signal)" : "var(--border)"}
            />
          ))}
        </svg>
      </div>

      {/* Detail for the selected stage */}
      <div className="border-t border-border p-5 md:p-6" aria-live="polite">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-display text-xl font-medium">{current.label}</h3>
          <StatusToken
            status={current.status}
            label={
              current.status === "working" ? "Working in prototype" : undefined
            }
          />
        </div>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {current.detail}
        </p>
      </div>
    </div>
  );
}
