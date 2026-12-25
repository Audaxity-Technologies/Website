import { useRef, useState } from "react";
import { Play, RotateCcw, X } from "lucide-react";

/**
 * A full film, opened over the page with the lights down.
 *
 * The films start on a dark blackboard and turn to daylight, so they need a
 * dark room of their own rather than a bright box in the middle of the page.
 * Nothing downloads until someone opens it.
 */
export function FilmTheatre({
  src,
  poster,
  label,
  title,
}: {
  src: string;
  poster: string;
  /** The words on the button. */
  label: string;
  /** What the film is, for people who cannot see it. */
  title: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [ended, setEnded] = useState(false);

  function show() {
    setEnded(false);
    setOpen(true);
    dialog.current?.showModal();
  }

  function replay() {
    setEnded(false);
    if (video.current) {
      video.current.currentTime = 0;
      void video.current.play();
    }
    video.current?.focus();
  }

  return (
    <>
      <button type="button" className="film-open" onClick={show}>
        <span className="film-open-icon">
          <Play size={14} fill="currentColor" aria-hidden />
        </span>
        {label}
      </button>
      <dialog
        ref={dialog}
        className="film-theatre"
        aria-label={title}
        data-lenis-prevent
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        {open && (
          <div className="film-screen">
            <video
              ref={video}
              src={src}
              poster={poster}
              aria-label={title}
              width={1280}
              height={720}
              controls
              autoPlay
              playsInline
              onPlay={() => setEnded(false)}
              onEnded={() => setEnded(true)}
            />
            {ended && (
              <div className="film-after">
                <a
                  href="#demo"
                  className="btn-base btn-solid"
                  onClick={() => dialog.current?.close()}
                >
                  Request a demo
                </a>
                <button
                  type="button"
                  className="btn-base btn-ghost"
                  onClick={replay}
                >
                  <RotateCcw size={16} aria-hidden />
                  Watch again
                </button>
              </div>
            )}
          </div>
        )}
        <button
          type="button"
          className="film-close"
          aria-label="Close film"
          onClick={() => dialog.current?.close()}
        >
          <X size={20} aria-hidden />
        </button>
      </dialog>
    </>
  );
}
