/**
 * AUDAXITY motion system.
 *
 * One easing, one set of durations, one set of staggers — shared by CSS
 * transitions, GSAP timelines and Motion components so nothing on the site
 * moves to a different rhythm. These values are the ones already used by
 * `.reveal` in styles.css; they are lifted here rather than invented.
 */

/** cubic-bezier(0.22, 1, 0.36, 1) — the site's only easing curve. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** The same curve as a CSS string. */
export const EASE_CSS = "cubic-bezier(0.22, 1, 0.36, 1)";

/** The same curve in GSAP's notation. */
export const EASE_GSAP = "power3.out";

export const DURATION = {
  /** Hover, focus, small state flips. */
  instant: 0.25,
  /** Control changes, chips, badges. */
  quick: 0.45,
  /** The default: section reveals, card entrances. */
  base: 0.7,
  /** Long-form: scroll-driven sequences, camera moves. */
  slow: 1.2,
} as const;

export const STAGGER = {
  tight: 0.06,
  base: 0.09,
  loose: 0.12,
} as const;

/**
 * True when the visitor has asked for reduced motion.
 *
 * Always false during server rendering, so callers must treat the server pass
 * as "motion allowed" and re-check after mount.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Subscribe to changes in the reduced-motion preference.
 * Returns an unsubscribe function.
 */
export function onReducedMotionChange(
  fn: (reduced: boolean) => void,
): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};

  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const handler = (e: MediaQueryListEvent) => fn(e.matches);

  mq.addEventListener("change", handler);

  return () => mq.removeEventListener("change", handler);
}

/** Durations collapse to near-zero when motion is reduced. */
export function duration(seconds: number): number {
  return prefersReducedMotion() ? 0 : seconds;
}
