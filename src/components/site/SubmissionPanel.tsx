import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Keep the panel's height while a saved form fades into its confirmation. */
export function SubmissionPanel({
  submitted,
  confirmation,
  children,
  className,
}: {
  submitted: boolean;
  confirmation: ReactNode;
  children: ReactNode;
  className?: string | undefined;
}) {
  const confirmationRef = useRef<HTMLDivElement>(null);
  const fieldsRef = useRef<HTMLDivElement>(null);
  const wasSubmitted = useRef(false);

  useEffect(() => {
    if (submitted) confirmationRef.current?.focus({ preventScroll: true });
    else if (wasSubmitted.current) {
      fieldsRef.current
        ?.querySelector<HTMLElement>("input, select, textarea, button")
        ?.focus({ preventScroll: true });
    }
    wasSubmitted.current = submitted;
  }, [submitted]);

  return (
    <div
      className={cn("form-panel submission-panel", className)}
      data-submitted={submitted}
    >
      <div
        ref={fieldsRef}
        className="submission-fields"
        inert={submitted}
        aria-hidden={submitted || undefined}
      >
        {children}
      </div>
      <div
        ref={confirmationRef}
        className="submission-confirmation"
        role="status"
        aria-atomic="true"
        tabIndex={-1}
      >
        {submitted ? confirmation : null}
      </div>
    </div>
  );
}
