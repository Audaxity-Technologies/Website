import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import { useOnScreen, useReducedMotion } from "@/components/live/useOnScreen";

/**
 * A paragraph you are not given long enough to finish.
 *
 * The section used to announce that conversations disappear. This makes it
 * happen to you instead: a real classroom moment, written out at reading
 * size, starts vanishing a word at a time before you reach the end — and
 * the words go in scattered order, the way a memory actually fails, rather
 * than fading evenly. The headline only arrives once the paragraph is gone,
 * so it reads as the conclusion you have just drawn yourself.
 *
 * Moving the cursor brings the words back under the light. That is the
 * product, in one gesture.
 */

/**
 * Deliberately a few seconds longer than the time available. If you could
 * comfortably finish it, nothing would be lost and the point would not land.
 */
const PARAGRAPH =
  "At 9:14 on Tuesday she explained why the Calvin cycle is called a cycle — that RuBP is remade at the end, which is the only reason it can run again. She said next week's exam depends on it. Someone asked why only one G3P leaves, and she drew the regeneration arrow twice. Three students wrote it down. Two wrote it down wrong.";

/** Stable scatter, so the words never vanish left to right. */
function scatter(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const n = Math.sin(i * 12.9898) * 43758.5453;
    return n - Math.floor(n);
  });
}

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

  const words = useMemo(() => PARAGRAPH.split(" "), []);
  const delays = useMemo(() => scatter(words.length), [words.length]);

  useEffect(() => {
    if (intersecting && phase === "waiting") setPhase("showing");
  }, [intersecting, phase]);

  // Long enough to be drawn in, short enough that you do not finish.
  useEffect(() => {
    if (!intersecting || reduced || revealed || phase !== "showing") return;
    const timeout = window.setTimeout(() => setPhase("fading"), 3400);
    return () => window.clearTimeout(timeout);
  }, [intersecting, reduced, revealed, phase]);

  useEffect(() => {
    if (phase !== "fading") return;
    const timeout = window.setTimeout(() => setPhase("gone"), 2600);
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

  const Words = ({ lost }: { lost: boolean }) => (
    <p className="conversation-paragraph">
      {words.map((w, i) => (
        <span
          key={`${w}-${i}`}
          style={
            lost ? { transitionDelay: `${(delays[i] ?? 0) * 2.1}s` } : undefined
          }
        >
          {w}{" "}
        </span>
      ))}
    </p>
  );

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
      {/* The paragraph is decorative in the accessibility tree; it is read
          here once, in full, rather than as a pile of word spans. */}
      <p className="sr-only">{PARAGRAPH}</p>

      <div
        className="hairline-grid conversation-background-grid"
        aria-hidden="true"
      />
      <div className="conversation-light" aria-hidden="true" />

      <div className="shell conversation-type-stage" aria-hidden="true">
        {/* 1 — the conversation, going */}
        <div className="conversation-losing">
          <Words lost />
        </div>

        {/* 2 — what you are left with */}
        <div className="conversation-return">
          <span>Don’t let</span>
          <span>conversations</span>
          <span>disappear.</span>
        </div>

        {/* 3 — and what brings it back */}
        <div
          ref={revealRef}
          id={`${headingId}-words`}
          className="conversation-recovered"
        >
          <Words lost={false} />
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
          {revealed ? "Let it fade again" : "Bring it all back"}
        </button>
      </div>
    </section>
  );
}
