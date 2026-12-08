import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { KnowledgeNetwork } from "./KnowledgeNetwork";
import { prefersReducedMotion } from "@/lib/motion";

/**
 * The knowledge network, ordered by how far the visitor has scrolled past it.
 *
 * This used to lock the page: it called preventDefault on every wheel and
 * touchmove event until the network reached order 1, which hijacked the whole
 * homepage. Now the page scrolls normally and the network simply reads the
 * scroll position, which is what the motion was trying to express anyway.
 */
export function ScrollNetwork({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState(0);

  useEffect(() => {
    const el = containerRef.current;

    if (!el) return;

    if (prefersReducedMotion()) {
      setOrder(1);
      return;
    }

    let frame = 0;

    const update = () => {
      frame = 0;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      /*
       * 0 when the element's top sits at the bottom of the viewport,
       * 1 once it has travelled roughly two-thirds of the way up.
       */
      const travelled = (vh - rect.top) / (vh * 0.9);

      setOrder(Math.min(1, Math.max(0, travelled)));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={containerRef} className={cn("relative h-full w-full", className)}>
      <KnowledgeNetwork order={order} labels />

      <div
        aria-hidden
        className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-center transition-opacity duration-500"
        style={{ opacity: order >= 0.98 ? 0 : 1 }}
      >
        <p className="tech-label">
          {order < 0.35
            ? "Unstructured"
            : order < 0.75
              ? "Connecting concepts"
              : "Structured knowledge"}
        </p>
        <div className="mx-auto mt-2 h-px w-32 overflow-hidden bg-border">
          <div
            className="h-full bg-signal transition-[width] duration-150"
            style={{ width: `${order * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
