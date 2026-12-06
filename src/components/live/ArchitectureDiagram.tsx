import { useState } from "react";
import { cn } from "@/lib/utils";
import { useOnScreen, useReducedMotion } from "./useOnScreen";
import { StatusToken, type Status } from "./StatusToken";

/**
 * The system behind the products, drawn as it is actually built.
 *
 * Three clients feed one ingest API — the phone today, file upload for
 * testing, and the band when it exists. That is the real architecture, and it
 * is also the honest answer to "where is the hardware": the band is one
 * client of a working pipeline, not the pipeline itself.
 */

type Node = {
  key: string;
  label: string;
  status: Status;
  statusLabel?: string;
  detail: string;
  /** Column, 0-indexed. */
  col: number;
  /** Row within the column, 0-indexed. */
  row: number;
  rows: number;
};

const NODES: Node[] = [
  {
    key: "phone",
    label: "Phone",
    status: "working",
    detail:
      "The app records in short segments, queues them on the device, and uploads them when it can. A dropped connection costs nothing; the session closes only once the last segment has landed.",
    col: 0,
    row: 0,
    rows: 3,
  },
  {
    key: "upload",
    label: "File upload",
    status: "working",
    detail:
      "The same endpoint accepts an audio file directly. It is how the pipeline is tested without a recording device in the room.",
    col: 0,
    row: 1,
    rows: 3,
  },
  {
    key: "band",
    label: "Band",
    status: "deferred",
    statusLabel: "Deferred · Nov 2026",
    detail:
      "The third client. The ingest contract already anticipates it, and no firmware exists — the hardware phase was postponed by decision so the software could be finished first.",
    col: 0,
    row: 2,
    rows: 3,
  },
  {
    key: "ingest",
    label: "Ingest API",
    status: "working",
    detail:
      "One endpoint for all three clients. Validates, deduplicates on a client-generated segment id, stores the audio, and groups segments into a session.",
    col: 1,
    row: 0,
    rows: 1,
  },
  {
    key: "pipeline",
    label: "Understanding",
    status: "working",
    detail:
      "Transcription, then a single schema-constrained extraction pass. Every item carries a speech act, an owner, a confidence and the verbatim quote it came from. Dates are resolved in code, never by the model.",
    col: 2,
    row: 0,
    rows: 2,
  },
  {
    key: "memory",
    label: "Memory",
    status: "working",
    detail:
      "Facts are written with their provenance. Contradictions are kept as linked conflicts rather than overwriting the record, and facts are valid over time, so the system can answer as of a given day.",
    col: 2,
    row: 1,
    rows: 2,
  },
  {
    key: "actions",
    label: "Action engine",
    status: "working",
    detail:
      "Proposes, never performs. Each action arrives with a reason and a source, and sits in a pending state until a person approves, edits or rejects it.",
    col: 3,
    row: 0,
    rows: 2,
  },
  {
    key: "exec",
    label: "Execution",
    status: "building",
    detail:
      "Runs approved actions exactly once. Local execution works today; calendar and mail execution is written and gated behind approval but has not been exercised against a live account.",
    col: 3,
    row: 1,
    rows: 2,
  },
  {
    key: "app",
    label: "Your app",
    status: "working",
    detail:
      "Where you review what was heard, approve or reject what was proposed, and ask questions that are answered only with citations.",
    col: 4,
    row: 0,
    rows: 1,
  },
];

const FALLBACK = NODES[0] as Node;

const COLUMNS = ["Clients", "Gateway", "Intelligence", "Action", "You"];

export function ArchitectureDiagram({ className }: { className?: string }) {
  const [active, setActive] = useState("pipeline");
  const reduced = useReducedMotion();
  const { ref, intersecting } = useOnScreen<HTMLDivElement>(0.2);

  const node = NODES.find((n) => n.key === active) ?? FALLBACK;
  const animate = intersecting && !reduced;

  return (
    <div ref={ref} className={cn("border border-border bg-paper", className)}>
      <div className="grid gap-px bg-border md:grid-cols-5">
        {COLUMNS.map((col, ci) => (
          <div key={col} className="bg-paper p-3 md:p-4">
            <p className="tech-label mb-3">{col}</p>

            <div className="flex flex-col gap-2">
              {NODES.filter((n) => n.col === ci).map((n) => {
                const selected = n.key === active;

                return (
                  <button
                    key={n.key}
                    type="button"
                    onClick={() => setActive(n.key)}
                    aria-pressed={selected}
                    className={cn(
                      "group relative border p-3 text-left transition-colors",
                      selected
                        ? "border-signal bg-cream"
                        : "border-border hover:border-signal/60",
                      n.status === "deferred" && !selected && "opacity-65",
                    )}
                  >
                    <span
                      className={cn(
                        "block font-display text-sm font-medium",
                        selected && "text-signal",
                      )}
                    >
                      {n.label}
                    </span>

                    <span
                      aria-hidden
                      className={cn(
                        "mt-2 block h-px w-full transition-colors",
                        selected
                          ? "bg-signal"
                          : n.status === "deferred"
                            ? "bg-border"
                            : "bg-border group-hover:bg-signal/40",
                      )}
                      style={
                        animate && selected
                          ? { animation: "pulse-dot 2.4s ease-in-out infinite" }
                          : undefined
                      }
                    />

                    <span className="mt-2 block font-mono text-[0.5625rem] tracking-[0.1em] text-muted-foreground uppercase">
                      {n.status === "working"
                        ? "Working"
                        : n.status === "building"
                          ? "In development"
                          : n.status === "deferred"
                            ? "Deferred"
                            : "Proposed"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-border p-5 md:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-display text-xl font-medium">{node.label}</h3>
          <StatusToken status={node.status} label={node.statusLabel} />
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {node.detail}
        </p>
      </div>
    </div>
  );
}
