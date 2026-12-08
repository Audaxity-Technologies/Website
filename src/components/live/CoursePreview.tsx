import { useState } from "react";
import { Check, Play, Presentation } from "lucide-react";
import { CALVIN_DECK } from "./deck/deck-data";
import { VISUALS } from "./deck/slide-visuals";
import { SlideViewer } from "./deck/SlideViewer";

const PREVIEWS = [2, 3, 4];

/** The same sample deck powers the hero and the full presentation. */
export function CoursePreview() {
  const [selected, setSelected] = useState(2);
  const [open, setOpen] = useState(false);
  const slide = CALVIN_DECK.slides[selected]!;
  const Visual = slide.visual ? VISUALS[slide.visual] : null;

  return (
    <>
      <div className="course-preview">
        <div className="course-preview-bar">
          <span>
            <Presentation size={17} aria-hidden /> Minutes
          </span>
          <span className="course-ready">
            <Check size={14} aria-hidden /> Class deck ready
          </span>
        </div>
        <div className="course-preview-meta">
          <span>BIO-101 · Class 7</span>
          <span>40 min · {CALVIN_DECK.slides.length} slides</span>
        </div>
        <div className="course-slide" aria-live="polite">
          <p className="course-unit">{CALVIN_DECK.unit}</p>
          <h2>{slide.title}</h2>
          <div className="course-slide-art">
            {Visual ? (
              <Visual />
            ) : (
              <ul>
                {slide.points?.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="course-slide-footer">
            <span>The Calvin cycle</span>
            <span>
              {String(slide.n).padStart(2, "0")} /{" "}
              {String(CALVIN_DECK.slides.length).padStart(2, "0")}
            </span>
          </div>
        </div>
        <div className="course-preview-controls">
          <div className="course-slide-picks" aria-label="Preview slides">
            {PREVIEWS.map((index) => (
              <button
                key={index}
                type="button"
                aria-label={`Preview slide ${index + 1}: ${CALVIN_DECK.slides[index]!.title}`}
                aria-pressed={selected === index}
                onClick={() => setSelected(index)}
              >
                {String(index + 1).padStart(2, "0")}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="course-open"
            onClick={() => setOpen(true)}
          >
            <Play size={14} aria-hidden /> Preview class deck
          </button>
        </div>
        <div className="course-preview-source">
          <Check size={14} aria-hidden />
          <span>Plan, diagrams & speaker notes, tied to your syllabus.</span>
        </div>
      </div>
      <p className="preview-disclosure">
        Interactive sample · Illustrative course content
      </p>
      <SlideViewer
        deck={CALVIN_DECK}
        open={open}
        startAt={selected}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
