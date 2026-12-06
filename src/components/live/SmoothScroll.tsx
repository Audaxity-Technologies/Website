import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * Lenis smooth scroll, driven from GSAP's ticker.
 *
 * One RAF loop for the whole site: Lenis is advanced by gsap.ticker rather
 * than its own requestAnimationFrame, and ScrollTrigger is told to update on
 * every Lenis frame. Two independent scroll loops is the usual way this
 * pairing goes wrong.
 *
 * It is deliberately skipped on touch devices and whenever the visitor has
 * asked for reduced motion — hijacked momentum on a phone is worse than the
 * native behaviour, every time.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    // Coarse pointer = touch. Leave native scrolling alone.
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let dispose = () => {};
    let cancelled = false;

    (async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] =
        await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);

      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({
        duration: 1.05,
        // Gentle, short-tailed easing. Nothing that feels like ice.
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      lenis.on("scroll", ScrollTrigger.update);

      const tick = (time: number) => lenis.raf(time * 1000);

      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      dispose = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    })();

    return () => {
      cancelled = true;
      dispose();
    };
  }, []);

  return null;
}
