import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Pause, Play } from "lucide-react";
import { useOnScreen, useReducedMotion } from "./useOnScreen";

/** The theme the page is showing, or null until the browser has said. */
function usePageTheme() {
  const [theme, setTheme] = useState<"dark" | "light" | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const read = () =>
      setTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");
    read();
    const watch = new MutationObserver(read);
    watch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => watch.disconnect();
  }, []);

  return theme;
}

/**
 * A short silent recording of the product that repeats.
 *
 * Each clip has a day and a night version, white or black at every edge. The
 * page drops that colour (see `.loop-video`), so there is no frame to see.
 * The picture leans towards the pointer and a soft light follows it.
 *
 * Nothing downloads but the still until the clip is on screen, and it stops
 * when it scrolls away. It never starts by itself for someone who prefers
 * reduced motion, and the button always wins over both.
 */
export function LoopVideo({
  name,
  label,
  width,
  height,
}: {
  /** File name in /public/video, without the extension. */
  name: string;
  /** What the clip shows, for people who cannot see it. */
  label: string;
  width: number;
  height: number;
}) {
  const { ref, intersecting } = useOnScreen<HTMLVideoElement>(0.25);
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const theme = usePageTheme();
  /** null until the visitor presses the button. */
  const [choice, setChoice] = useState<boolean | null>(null);
  const wanted = choice ?? !reduced;
  const file = `${name}-${theme}`;

  useEffect(() => {
    const video = ref.current;
    if (!video || !theme) return;
    // React does not always write the muted attribute, and browsers only
    // allow silent clips to start on their own.
    video.muted = true;
    if (wanted && intersecting) {
      // Refused in some battery-saving modes; the button should then say Play.
      video.play().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "NotAllowedError")
          setChoice(false);
      });
    } else {
      video.pause();
    }
  }, [wanted, intersecting, file, theme, ref]);

  /** Where the pointer is, from -1 to 1 each way. CSS does the rest. */
  function follow(e: PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 2 - 1;
    const y = ((e.clientY - box.top) / box.height) * 2 - 1;
    e.currentTarget.style.setProperty("--px", x.toFixed(3));
    e.currentTarget.style.setProperty("--py", y.toFixed(3));
  }

  function settle() {
    stage.current?.style.setProperty("--px", "0");
    stage.current?.style.setProperty("--py", "0");
  }

  return (
    <div
      ref={stage}
      className="loop-video"
      data-paused={!wanted || undefined}
      onPointerMove={follow}
      onPointerLeave={settle}
    >
      <div className="loop-video-picture">
        <video
          // Not keyed by file: the on-screen watcher holds on to this element.
          ref={ref}
          src={theme ? `/video/${file}.mp4` : undefined}
          poster={theme ? `/video/${file}.jpg` : undefined}
          width={width}
          height={height}
          aria-label={label}
          muted
          loop
          playsInline
          preload="none"
        />
        <span className="loop-video-light" aria-hidden />
      </div>
      <button
        type="button"
        onClick={() => setChoice(!wanted)}
        aria-label={wanted ? "Pause video" : "Play video"}
      >
        {wanted ? (
          <Pause size={16} aria-hidden />
        ) : (
          <Play size={16} aria-hidden />
        )}
      </button>
    </div>
  );
}
