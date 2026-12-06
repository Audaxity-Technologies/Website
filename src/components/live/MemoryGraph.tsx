import { useState } from "react";
import { cn } from "@/lib/utils";
import { SimulationNote } from "./StatusToken";

/**
 * Persistent memory, shown as a thread rather than described as a feature.
 *
 * Three moments across a week, then a question on Friday that can only be
 * answered by connecting them. Selecting a node lights its links; asking the
 * question lights every node the answer drew on, and the answer cites them.
 *
 * The citation behaviour is not decoration — the system it depicts refuses to
 * answer from anything it cannot point back to.
 */

type Moment = {
  id: string;
  day: string;
  when: string;
  speaker: string;
  quote: string;
  fact: string;
  /** Earlier moments this one builds on. */
  links: string[];
  x: number;
};

const MOMENTS: Moment[] = [
  {
    id: "mon",
    day: "Mon",
    when: "Monday · 10:05",
    speaker: "You",
    quote: "We should complete the wearable prototype this week.",
    fact: "Commitment · prototype due this week",
    links: [],
    x: 0.12,
  },
  {
    id: "wed",
    day: "Wed",
    when: "Wednesday · 16:40",
    speaker: "Pulkit",
    quote: "We still need to test the microphone before we call it done.",
    fact: "Open requirement · microphone test",
    links: ["mon"],
    x: 0.5,
  },
  {
    id: "fri",
    day: "Fri",
    when: "Friday · 09:12",
    speaker: "You",
    quote: "What's pending on the wearable prototype?",
    fact: "Question · resolved from memory",
    links: ["mon", "wed"],
    x: 0.88,
  },
];

const ANSWER = {
  text: "The microphone test. You committed on Monday to finishing the prototype this week; on Wednesday Pulkit flagged the microphone as untested, and nothing since has closed it.",
  cites: ["mon", "wed"],
};

export function MemoryGraph({ className }: { className?: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [asked, setAsked] = useState(false);

  /** Nodes currently lit: the selection and whatever it links to. */
  const lit = new Set<string>();

  if (asked) {
    lit.add("fri");
    ANSWER.cites.forEach((c) => lit.add(c));
  } else if (selected) {
    lit.add(selected);
    MOMENTS.find((m) => m.id === selected)?.links.forEach((l) => lit.add(l));
  }

  const active = selected ? MOMENTS.find((m) => m.id === selected) : null;

  return (
    <div className={cn("border border-border bg-paper", className)}>
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <span className="tech-label">One week of one project</span>
        <span className="font-mono text-[0.625rem] tracking-wider text-muted-foreground uppercase">
          Select a moment
        </span>
      </div>

      {/* Timeline */}
      <div className="relative px-4 py-10 md:px-8">
        <svg
          viewBox="0 0 100 34"
          className="absolute inset-x-4 top-10 h-16 md:inset-x-8"
          preserveAspectRatio="none"
          aria-hidden
        >
          {/* Baseline */}
          <line
            x1="2"
            y1="17"
            x2="98"
            y2="17"
            stroke="var(--border)"
            strokeWidth="0.3"
          />

          {/* Links, drawn as arcs above the line */}
          {MOMENTS.flatMap((m) =>
            m.links.map((l) => {
              const from = MOMENTS.find((x) => x.id === l);
              if (!from) return null;

              const x1 = from.x * 100;
              const x2 = m.x * 100;
              const on = lit.has(m.id) && lit.has(l);

              return (
                <path
                  key={`${l}-${m.id}`}
                  d={`M ${x1} 17 Q ${(x1 + x2) / 2} 1 ${x2} 17`}
                  fill="none"
                  stroke={on ? "var(--signal)" : "var(--border)"}
                  strokeWidth={on ? "0.5" : "0.3"}
                  className="transition-all duration-500"
                />
              );
            }),
          )}
        </svg>

        <div className="relative flex items-start justify-between">
          {MOMENTS.map((m) => {
            const on = lit.has(m.id);

            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setAsked(false);
                  setSelected(selected === m.id ? null : m.id);
                }}
                aria-pressed={selected === m.id}
                className="group flex w-1/3 flex-col items-center gap-2 text-center"
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-3 rounded-full border-2 transition-all duration-500",
                    on
                      ? "scale-125 border-signal bg-signal"
                      : "border-border bg-paper group-hover:border-signal",
                  )}
                />
                <span
                  className={cn(
                    "font-mono text-[0.625rem] tracking-[0.14em] uppercase transition-colors",
                    on ? "text-signal" : "text-muted-foreground",
                  )}
                >
                  {m.day}
                </span>
                <span className="max-w-[16ch] text-[0.6875rem] leading-snug text-muted-foreground">
                  {m.fact}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Detail / answer panel */}
      <div className="min-h-[9rem] border-t border-border p-4 md:p-5">
        {asked ? (
          <div>
            <p className="tech-label text-signal">Answered from memory</p>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed">
              {ANSWER.text}
            </p>
            <p className="mt-3 font-mono text-[0.625rem] tracking-wider text-muted-foreground uppercase">
              Cited:{" "}
              {ANSWER.cites
                .map((c) => MOMENTS.find((m) => m.id === c)?.when)
                .filter(Boolean)
                .join("  ·  ")}
            </p>
          </div>
        ) : active ? (
          <div>
            <p className="tech-label">{active.when}</p>
            <blockquote className="mt-3 border-l-2 border-signal pl-3 text-sm leading-relaxed italic">
              “{active.quote}”
              <span className="mt-1 block font-mono text-[0.5625rem] tracking-wider not-italic uppercase">
                {active.speaker}
              </span>
            </blockquote>
            <p className="mt-3 text-[0.75rem] text-muted-foreground">
              {active.links.length
                ? `Linked to ${active.links.length} earlier moment${active.links.length > 1 ? "s" : ""}.`
                : "Where this thread starts."}
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm text-muted-foreground">
              Three conversations, three days apart. Ask the question that needs
              all of them.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setAsked(true);
              }}
              className="mt-4 border border-border px-3.5 py-2 text-left text-[0.8125rem] transition-colors hover:border-signal hover:text-signal"
            >
              “What's pending on the wearable prototype?”
            </button>
          </div>
        )}

        {(asked || active) && (
          <button
            type="button"
            onClick={() => {
              setAsked(false);
              setSelected(null);
            }}
            className="mt-4 font-mono text-[0.625rem] tracking-wider text-muted-foreground uppercase transition-colors hover:text-signal"
          >
            ← Back
          </button>
        )}
      </div>

      <SimulationNote className="border-t border-border py-2.5">
        Simulated memory · example conversations
      </SimulationNote>
    </div>
  );
}
