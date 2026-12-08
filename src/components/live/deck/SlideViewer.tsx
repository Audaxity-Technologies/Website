import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Clock, FileDown, X } from "lucide-react";
import { VISUALS } from "./slide-visuals";
import type { Deck } from "./deck-data";

/**
 * A presentation viewer for a generated class deck.
 *
 * It opens over the page the way a slide app does: one slide at a time,
 * arrow keys and a thumbnail rail to move, and the speaker notes beside the
 * slide rather than hidden behind a toggle — the notes are the part that
 * shows Minutes wrote a lesson rather than a list of headings.
 *
 * Built directly rather than on a dialog primitive because it needs the
 * whole viewport and its own keyboard map. Focus is trapped while open and
 * returned to whatever opened it.
 */
export function SlideViewer({
  deck,
  open,
  onClose,
  startAt = 0,
}: {
  deck: Deck;
  open: boolean;
  onClose: () => void;
  startAt?: number;
}) {
  const [i, setI] = useState(startAt);
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<Element | null>(null);

  const last = deck.slides.length - 1;
  const slide = deck.slides[Math.min(i, last)]!;
  const Visual = slide.visual ? VISUALS[slide.visual] : null;

  const next = useCallback(() => setI((v) => Math.min(last, v + 1)), [last]);
  const prev = useCallback(() => setI((v) => Math.max(0, v - 1)), []);

  useEffect(() => {
    if (open) setI(startAt);
  }, [open, startAt]);

  // Remember what opened this, move focus in, and give it back on close.
  useEffect(() => {
    if (!open) return;

    openerRef.current = document.activeElement;
    panelRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      (openerRef.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        return next();
      }
      if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        return prev();
      }
      if (e.key === "Home") return setI(0);
      if (e.key === "End") return setI(last);

      // Keep tabbing inside the viewer while it is open.
      if (e.key === "Tab") {
        const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables?.length) return;
        const first = focusables[0]!;
        const lastEl = focusables[focusables.length - 1]!;
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === panelRef.current)
        ) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, next, prev, onClose, last]);

  if (!open) return null;

  return createPortal(
    <div className="slide-overlay" role="presentation" onClick={onClose}>
      <div
        ref={panelRef}
        className="slide-viewer"
        role="dialog"
        aria-modal="true"
        aria-label={`${deck.course} class ${deck.classNo}: ${deck.title}`}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="slide-viewer-bar">
          <div>
            <p className="section-label">
              {deck.course} · Class {deck.classNo}
            </p>
            <h2>{deck.title}</h2>
          </div>
          <div className="slide-viewer-meta">
            <span>
              <Clock size={13} aria-hidden /> {deck.length} min · {deck.room}{" "}
              students
            </span>
            {/*
              Not a download on this site — there is no account to generate a
              file against. It is here because "you get an editable .pptx,
              not a PDF" is the thing teachers ask about first.
            */}
            <span
              className="slide-export"
              title="In the product this exports a .pptx you can edit"
            >
              <FileDown size={13} aria-hidden /> Exports as .pptx
            </span>
            <button type="button" onClick={onClose} aria-label="Close the deck">
              <X size={18} aria-hidden />
            </button>
          </div>
        </header>

        <div className="slide-viewer-body">
          {/* The slide itself. */}
          <div className="slide-stage">
            <article className="slide-canvas" aria-live="polite">
              <p className="slide-eyebrow">
                {deck.unit} · Slide {slide.n} of {deck.slides.length}
              </p>
              <h3>{slide.title}</h3>

              {Visual && <Visual />}

              {slide.points && (
                <ul>
                  {slide.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
            </article>

            <div className="slide-controls">
              <button
                type="button"
                onClick={prev}
                disabled={i === 0}
                aria-label="Previous slide"
              >
                <ChevronLeft size={16} aria-hidden /> Back
              </button>
              <span>
                {slide.n} / {deck.slides.length}
              </span>
              <button
                type="button"
                onClick={next}
                disabled={i === last}
                aria-label="Next slide"
              >
                Next <ChevronRight size={16} aria-hidden />
              </button>
            </div>
          </div>

          {/* What the teacher says while it is up. */}
          <aside className="slide-notes">
            <p className="section-label">What you'll say</p>
            <p className="slide-say">{slide.say}</p>

            <p className="slide-timing">
              <Clock size={13} aria-hidden /> about {slide.minutes} minutes on
              this slide
            </p>

            <p className="section-label mt-8">From the syllabus</p>
            <p className="slide-ref">{deck.syllabusRef}</p>
          </aside>
        </div>

        {/* Thumbnail rail. */}
        <nav className="slide-rail" aria-label="Slides">
          {deck.slides.map((s, idx) => (
            <button
              key={s.n}
              type="button"
              onClick={() => setI(idx)}
              aria-current={idx === i ? "true" : undefined}
              className={idx === i ? "is-active" : undefined}
            >
              <span>{String(s.n).padStart(2, "0")}</span>
              {s.title}
            </button>
          ))}
        </nav>

        <p className="demo-caption">
          Example deck generated from a sample syllabus. Use ← and → to move.
        </p>
      </div>
    </div>,
    document.body,
  );
}
