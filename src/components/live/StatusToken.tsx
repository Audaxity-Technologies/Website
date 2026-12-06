import { cn } from "@/lib/utils";

/**
 * The honesty primitive.
 *
 * Every capability shown anywhere on this site carries one of these, so a
 * visitor can always tell what runs today from what is designed but not built.
 * Research across 18 competitor sites found that the companies which read as
 * most trustworthy (Plaud, Bee) label status per item rather than per page.
 *
 *   working    — implemented and exercised against real APIs or a real device
 *   building   — partially built, or built but not yet verified end to end
 *   proposed   — designed and specified, no implementation
 *   deferred   — deliberately postponed, with the decision recorded
 */
export type Status = "working" | "building" | "proposed" | "deferred";

const COPY: Record<Status, string> = {
  working: "Working",
  building: "In development",
  proposed: "Proposed",
  deferred: "Deferred",
};

const TONE: Record<Status, string> = {
  working: "border-signal/45 text-signal",
  building: "border-violet/45 text-violet",
  proposed: "border-border text-muted-foreground",
  deferred: "border-border text-muted-foreground opacity-70",
};

export function StatusToken({
  status,
  label,
  className,
}: {
  status: Status;
  /** Overrides the default wording, e.g. "Deferred · Nov 2026". */
  label?: string | undefined;
  className?: string | undefined;
}) {
  return (
    <span className={cn("status-token gap-1.5", TONE[status], className)}>
      <span
        aria-hidden
        className={cn(
          "size-1 rounded-full",
          status === "working"
            ? "bg-signal"
            : status === "building"
              ? "bg-violet"
              : "bg-muted-foreground",
        )}
      />
      {label ?? COPY[status]}
    </span>
  );
}

/**
 * Sits under any simulated interface.
 *
 * This pattern already existed on /minutes and was the single most honest
 * thing found anywhere in the competitor research, so it is now shared.
 */
export function SimulationNote({
  children = "Interface shown is a product simulation",
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn("text-xs leading-relaxed text-muted-foreground", className)}
    >
      {children}
    </p>
  );
}
