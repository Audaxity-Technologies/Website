import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Check, Mail, Plus, Sparkles, User } from "lucide-react";
import { useReducedMotion } from "@/components/live/useOnScreen";
import { submitWaitlist } from "@/lib/waitlist";

/**
 * The coming-soon sign-up, and what happens after it.
 *
 * It asks for the same things the old form did (a name, an email, an
 * optional note) and saves them the same way. What changes is the answer:
 * the whole screen turns into the sun from the hero for a moment, says the
 * request is kept, and then folds back down into the first thing Audaxity
 * has kept for this person, drawn the way the app draws a kept promise.
 */

export type Kept = { name: string; email: string };

type Point = { x: number; y: number };

function first(name: string) {
  return name.trim().split(/\s+/)[0] ?? "";
}

/** How long the full-screen moment stays before it folds away. */
const SCREEN_MS = 3900;
const CLOSE_MS = 700;

const CHIPS = Array.from({ length: 16 }, (_, i) => ({
  angle: (360 / 16) * i + (i % 2 ? 9 : -6),
  distance: 34 + (i % 4) * 9,
  spin: (i % 2 ? 1 : -1) * (60 + i * 14),
  tone: ["ink", "cream", "lilac", "mint", "sky", "pink"][i % 6]!,
  round: i % 3 === 0,
  delay: 620 + (i % 5) * 60,
}));

function KeptScreen({
  who,
  from,
  anchor,
  onLanding,
  onDone,
}: {
  who: Kept;
  /** Where the button was pressed: the screen opens from here. */
  from: Point;
  /** Where the kept card sits: the screen folds back down to here. */
  anchor: () => Point;
  /** The moment it starts to fold away, so the card can arrive under it. */
  onLanding: () => void;
  onDone: () => void;
}) {
  const [closing, setClosing] = useState<Point | null>(null);
  const started = useRef(false);
  const skip = useRef<HTMLButtonElement | null>(null);

  const close = useCallback(() => {
    if (started.current) return;
    started.current = true;
    setClosing(anchor());
    onLanding();
    window.setTimeout(onDone, CLOSE_MS);
  }, [anchor, onLanding, onDone]);

  useEffect(() => {
    const timer = window.setTimeout(close, SCREEN_MS);

    /* Keyboard users land on the way out, without the page moving under it. */
    skip.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [close]);

  const name = first(who.name);
  const centre = closing ?? from;

  return createPortal(
    <div
      className="kept-screen"
      data-closing={closing !== null}
      style={
        { "--x": `${centre.x}px`, "--y": `${centre.y}px` } as CSSProperties
      }
      onClick={close}
    >
      <div className="kept-rings" aria-hidden>
        <i />
        <i />
        <i />
      </div>

      <div className="kept-chips" aria-hidden>
        {CHIPS.map((chip, i) => (
          <i
            key={i}
            data-tone={chip.tone}
            data-round={chip.round}
            style={
              {
                "--a": `${chip.angle}deg`,
                "--d": `${chip.distance}vmin`,
                "--s": `${chip.spin}deg`,
                animationDelay: `${chip.delay}ms`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="kept-body" role="status">
        <span className="kept-tick" aria-hidden>
          <svg viewBox="0 0 48 48" focusable="false">
            <path d="M13 25 l8 8 l15 -17" pathLength={1} />
          </svg>
        </span>
        <p className="kept-title">
          <span>Kept{name ? "," : "."}</span>
          {name && <span>{name}.</span>}
        </p>
        <p className="kept-line">
          We will write to <b>{who.email}</b> the day it is ready.
        </p>
      </div>

      <button ref={skip} type="button" className="kept-skip" onClick={close}>
        Continue
      </button>
    </div>,
    document.body,
  );
}

export function SoonSignup({
  kept,
  onKept,
  id,
}: {
  /** Set once either sign-up on the page has gone through. */
  kept: Kept | null;
  onKept: (who: Kept) => void;
  id?: string;
}) {
  const reduced = useReducedMotion();
  const [state, setState] = useState<"idle" | "sending">("idle");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState(false);
  const [screen, setScreen] = useState<{ who: Kept; from: Point } | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const button = useRef<HTMLButtonElement | null>(null);
  const errorId = useId();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (state === "sending" || screen) return;

    const data = new FormData(e.currentTarget);
    const who = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
    };

    setState("sending");
    setError(null);

    const result = await submitWaitlist({
      ...who,
      interest: "AI Wearable waitlist",
      message: String(data.get("message") ?? ""),
    });

    setState("idle");

    if (!result.ok) {
      setError(result.error);
      return;
    }

    const rect = button.current?.getBoundingClientRect();

    if (reduced || !rect) {
      onKept(who);
      return;
    }

    setScreen({
      who,
      from: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
    });
  }

  /** The dot of the kept card: top-left of this block. */
  const anchor = useCallback(() => {
    const rect = root.current?.getBoundingClientRect();

    return rect
      ? { x: rect.left + 8, y: rect.top + 10 }
      : { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }, []);

  const landing = useCallback(() => {
    if (screen) onKept(screen.who);
  }, [screen, onKept]);

  const done = useCallback(() => setScreen(null), []);

  const sending = state === "sending";

  return (
    <div ref={root} id={id} className="signup" data-kept={kept !== null}>
      <form
        className="signup-form"
        onSubmit={submit}
        aria-busy={sending}
        aria-describedby={error ? errorId : undefined}
        inert={kept !== null}
      >
        <div className="signup-fields">
          <label className="signup-field" data-tone="butter">
            <span className="signup-field-icon" aria-hidden>
              <User size={19} />
            </span>
            <span className="signup-field-label">Your name</span>
            <input
              name="name"
              autoComplete="name"
              placeholder="Priya Sharma"
              required
              maxLength={120}
            />
          </label>

          <label className="signup-field" data-tone="sky">
            <span className="signup-field-icon" aria-hidden>
              <Mail size={19} />
            </span>
            <span className="signup-field-label">Email</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              maxLength={254}
            />
          </label>

          {note && (
            <label className="signup-field is-wide" data-tone="lilac">
              <span className="signup-field-icon" aria-hidden>
                <Sparkles size={19} />
              </span>
              <span className="signup-field-label">Remember this first</span>
              <input
                name="message"
                placeholder="My mother’s doctor appointments"
                maxLength={3000}
                autoFocus
              />
            </label>
          )}
        </div>

        <button
          ref={button}
          type="submit"
          className="signup-go"
          disabled={sending}
        >
          <span>{sending ? "Keeping it" : "Notify me"}</span>
          <i aria-hidden>
            {sending ? <b className="signup-spin" /> : <ArrowRight size={20} />}
          </i>
        </button>

        {!note && (
          <button
            type="button"
            className="signup-more"
            onClick={() => setNote(true)}
          >
            <Plus size={14} aria-hidden /> Tell it what to remember first
          </button>
        )}

        {error && (
          <p id={errorId} role="alert" className="signup-error">
            {error}
          </p>
        )}
      </form>

      <div className="signup-kept" role="status" aria-atomic="true">
        {kept && (
          <>
            <i className="signup-dot" aria-hidden />
            <svg
              className="signup-branch"
              viewBox="0 0 44 64"
              aria-hidden
              focusable="false"
            >
              <path d="M7 0 C 7 40, 18 52, 43 52" pathLength={1} />
            </svg>
            <div className="signup-card">
              <p className="signup-when">Just now</p>
              <p className="signup-line">
                Kept{first(kept.name) ? `, ${first(kept.name)}` : ""}.
              </p>
              <p className="signup-promise">
                <span>
                  <Check size={12} aria-hidden /> Our promise
                </span>{" "}
                We will write to {kept.email} the day it is ready.
              </p>
            </div>
          </>
        )}
      </div>

      {screen && (
        <KeptScreen
          who={screen.who}
          from={screen.from}
          anchor={anchor}
          onLanding={landing}
          onDone={done}
        />
      )}
    </div>
  );
}
