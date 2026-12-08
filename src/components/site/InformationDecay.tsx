import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { useOnScreen, useReducedMotion } from "@/components/live/useOnScreen";

/** A full-width typographic moment: the words vanish, attention brings them back. */
export function InformationDecay() {
  const headingId = useId();
  const revealRef = useRef<HTMLDivElement>(null);
  const { ref, intersecting } = useOnScreen<HTMLElement>(0.3);
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"waiting" | "showing" | "fading" | "gone">(
    "waiting",
  );
  const [revealed, setRevealed] = useState(false);
  const frame = useRef<number | null>(null);
  const pointer = useRef({ x: 0, y: 0, maskX: 0, maskY: 0 });

  useEffect(() => {
    if (intersecting && phase === "waiting") setPhase("showing");
  }, [intersecting, phase]);

  useEffect(() => {
    if (!intersecting || reduced || revealed || phase !== "showing") return;
    const timeout = window.setTimeout(() => setPhase("fading"), 2800);
    return () => window.clearTimeout(timeout);
  }, [intersecting, reduced, revealed, phase]);

  useEffect(() => {
    if (phase !== "fading") return;
    const timeout = window.setTimeout(() => setPhase("gone"), 1400);
    return () => window.clearTimeout(timeout);
  }, [phase]);

  useEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    },
    [],
  );

  function moveLight(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch" || reduced) return;
    const field = event.currentTarget;
    const bounds = field.getBoundingClientRect();
    const revealBounds = revealRef.current?.getBoundingClientRect() ?? bounds;
    pointer.current = {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
      maskX: event.clientX - revealBounds.left,
      maskY: event.clientY - revealBounds.top,
    };
    field.dataset["pointing"] = "true";
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      field.style.setProperty("--spot-x", `${pointer.current.x}px`);
      field.style.setProperty("--spot-y", `${pointer.current.y}px`);
      field.style.setProperty("--reveal-x", `${pointer.current.maskX}px`);
      field.style.setProperty("--reveal-y", `${pointer.current.maskY}px`);
      frame.current = null;
    });
  }

  function revealOnTouch(event: PointerEvent<HTMLElement>) {
    if (
      event.pointerType !== "touch" ||
      (event.target instanceof Element && event.target.closest("button"))
    )
      return;
    setRevealed(true);
  }

  function toggleReveal() {
    if (revealed) {
      setRevealed(false);
      setPhase("showing");
    } else {
      setRevealed(true);
    }
  }

  return (
    <section
      ref={ref}
      id="keep-the-context"
      className="conversation-field"
      aria-labelledby={headingId}
      data-phase={phase}
      data-revealed={revealed || reduced}
      onPointerEnter={moveLight}
      onPointerMove={moveLight}
      onPointerLeave={(event) => {
        event.currentTarget.dataset["pointing"] = "false";
      }}
      onPointerDown={revealOnTouch}
    >
      <h2 id={headingId} className="sr-only">
        Don’t let conversations disappear.
      </h2>
      <p className="sr-only">
        Keep the ideas, promises and decisions from your conversations.
      </p>
      <div
        className="hairline-grid conversation-background-grid"
        aria-hidden="true"
      />
      <div className="conversation-light" aria-hidden="true" />
      <div className="conversation-whispers" aria-hidden="true">
        {[
          "I have my interview at 6",
          "we have the exam tomorrow",
          "bring the lab record on Thursday",
          "the doctor said twice a day",
          "he'll send the forms this week",
          "chapter 8 is in the portion",
          "move the demo to Friday",
          "budget sign-off comes first",
          "call me after the class",
          "she explained it better the second time",
          "submit before the 14th",
          "that was the actual deadline",
          "ask him where it stands",
          "no late entries, 9 sharp",
          "the viva is next Monday",
          "I'll do it, don't worry",
        ].map((line, i) => (
          <span key={line} data-i={i}>
            {line}
          </span>
        ))}
      </div>
      <div className="shell conversation-type-stage" aria-hidden="true">
        <div className="conversation-intro">
          <span>An idea.</span>
          <span>A promise.</span>
          <span>A conversation.</span>
        </div>
        <div
          ref={revealRef}
          id={`${headingId}-words`}
          className="conversation-return"
        >
          <span>Don’t let</span>
          <span>conversations</span>
          <span>disappear.</span>
        </div>
      </div>
      <div className="shell conversation-field-footer">
        <p>
          <span className="conversation-mouse-hint">
            Move your cursor. Bring the words back.
          </span>
          <span className="conversation-touch-hint">
            Touch to bring the words back.
          </span>
          <span className="conversation-static-hint">Keep what matters.</span>
        </p>
        <button
          type="button"
          aria-controls={`${headingId}-words`}
          aria-pressed={revealed || reduced}
          onClick={toggleReveal}
          className="conversation-reveal-control"
        >
          {revealed ? "Replay the fade" : "Reveal all"}
        </button>
      </div>
    </section>
  );
}
