import { useEffect, useRef, useState } from "react";

/**
 * Tracks whether an element is currently on screen.
 *
 * Every animated component on this site uses it to stop working while nobody
 * is looking — timers, canvases and WebGL all idle off-screen and in a
 * background tab.
 */
export function useOnScreen<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T | null>(null);

  /*
   * Intersection and page visibility are tracked separately and combined.
   *
   * Folding them into one flag is a trap: an IntersectionObserver only fires
   * when the intersection *changes*, so if the page is loaded in a background
   * tab, a "document hidden" event that clears the same flag leaves it false
   * forever — the observer has nothing new to report when the tab is later
   * brought forward. Keeping two flags means visibility can come back on its
   * own without needing the observer to fire again.
   */
  const [intersecting, setIntersecting] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;

    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => setIntersecting(entries[0]?.isIntersecting ?? false),
      { threshold },
    );

    io.observe(el);

    const onVisibility = () => setPageVisible(!document.hidden);

    onVisibility();

    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [threshold]);

  return {
    ref,
    /** On screen *and* on a visible page — use this to gate rAF loops. */
    onScreen: intersecting && pageVisible,
    /**
     * Intersection alone.
     *
     * Scripted sequences use this rather than `onScreen`, because
     * `document.hidden` is true in more situations than "nobody is looking" —
     * an embedded or unfocused context reports hidden while the page is
     * plainly on screen, and gating on it there leaves the demo frozen on its
     * first frame. A timer ticking in a genuinely backgrounded tab is
     * throttled by the browser anyway, so the cost of being wrong this way is
     * far lower than the cost of a dead hero.
     */
    intersecting,
  };
}

/**
 * Steps a scripted sequence forward while the element is on screen.
 *
 * With reduced motion the sequence jumps straight to its final state, which
 * is the whole point: information is never hidden behind the animation.
 */
export function useSequence<T extends HTMLElement>(
  steps: number,
  intervalMs: number,
  { loop = false, reduced = false }: { loop?: boolean; reduced?: boolean } = {},
) {
  const { ref, intersecting } = useOnScreen<T>(0.3);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (reduced) {
      setStep(steps);
      return;
    }

    if (!intersecting) return;

    const id = window.setInterval(() => {
      setStep((s) => {
        if (s >= steps) return loop ? 0 : s;
        return s + 1;
      });
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [intersecting, steps, intervalMs, loop, reduced]);

  return { ref, step, onScreen: intersecting, replay: () => setStep(0) };
}

/** Reduced-motion preference as reactive state (false during SSR). */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

    setReduced(mq.matches);

    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);

    mq.addEventListener("change", handler);

    return () => mq.removeEventListener("change", handler);
  }, []);

  return reduced;
}
