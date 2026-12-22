import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlarmClock,
  Bell,
  CalendarDays,
  Check,
  CircleHelp,
  Home,
  Inbox,
  ListChecks,
  Mic,
  Search,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { useOnScreen, useReducedMotion } from "@/components/live/useOnScreen";

/**
 * Five moments, each told the same way: someone says a thing, the phone asks
 * once, and then it is done.
 *
 * The words are kept to the sentence that was spoken. Everything else is
 * shown: the phone listens while the sentence is being said, offers one
 * button named after what it will do, and then turns into the result.
 */

type Phase = "hearing" | "ask" | "done";

type Result =
  | { kind: "alarm"; day: string; time: string }
  | { kind: "calendar"; time: string; title: string }
  | { kind: "message"; to: string; text: string }
  | { kind: "price"; was: string; now: string; saved: string };

type Scene = {
  key: string;
  tab: string;
  Icon: LucideIcon;
  tone: string;
  who: string;
  said: string;
  card: { title: string; when: string };
  /** One button per choice; `pick` is the one tapped when nobody does. */
  choices: string[];
  pick: number;
  result: Result;
  done: string;
};

const SCENES: Scene[] = [
  {
    key: "alarm",
    tab: "Sets the alarm",
    Icon: AlarmClock,
    tone: "butter",
    who: "You, in a meeting",
    said: "I’ll have the product demo ready by Saturday.",
    card: { title: "Product demo", when: "Due Saturday" },
    choices: ["Set alarm"],
    pick: 0,
    result: { kind: "alarm", day: "Saturday", time: "9:00" },
    done: "Alarm set",
  },
  {
    key: "ask",
    tab: "Asks first",
    Icon: CircleHelp,
    tone: "pink",
    who: "Your mother",
    said: "Call the lab at 6 about the blood test.",
    card: { title: "Call the lab", when: "Morning or evening?" },
    choices: ["6 am", "6 pm"],
    pick: 1,
    result: { kind: "alarm", day: "Tomorrow", time: "6:00 pm" },
    done: "Alarm set",
  },
  {
    key: "calendar",
    tab: "Books the time",
    Icon: CalendarDays,
    tone: "sky",
    who: "Aisha, on a call",
    said: "Let’s do the design review Thursday at five.",
    card: { title: "Design review", when: "Thursday, 5:00 pm" },
    choices: ["Add to calendar"],
    pick: 0,
    result: { kind: "calendar", time: "5:00 pm", title: "Design review" },
    done: "On your calendar",
  },
  {
    key: "follow",
    tab: "Chases it up",
    Icon: Bell,
    tone: "mint",
    who: "Pulkit, three weeks ago",
    said: "I’ll send you the compliance forms this week.",
    card: { title: "Compliance forms", when: "Open for 21 days" },
    choices: ["Nudge Pulkit"],
    pick: 0,
    result: {
      kind: "message",
      to: "To Pulkit",
      text: "Any update on the compliance forms?",
    },
    done: "Ready to send",
  },
  {
    key: "price",
    tab: "Checks the price",
    Icon: Search,
    tone: "lilac",
    who: "The salesman",
    said: "₹78,000, but only today.",
    card: { title: "Same model", when: "₹78,000 quoted" },
    choices: ["Check the price"],
    pick: 0,
    result: {
      kind: "price",
      was: "₹78,000",
      now: "₹71,499",
      saved: "₹6,501 less",
    },
    done: "Found at another store",
  },
];

const STEPS = ["Heard", "Your yes", "Done"] as const;

/** The app's own tab bar, so the phone reads as the app and not a card. */
const NAV = [
  { key: "home", Icon: Home },
  { key: "lifeline", Icon: TrendingUp },
  { key: "ask", Icon: Sparkles },
  { key: "tasks", Icon: ListChecks },
  { key: "approvals", Icon: Inbox },
] as const;

/** How long the phone waits for a tap before tapping for you. */
const AUTO_MS = 2600;
/** How long a finished moment stays up before the next one starts. */
const HOLD_MS = 3800;

function ResultCard({ result }: { result: Result }) {
  if (result.kind === "alarm") {
    return (
      <div className="mo-result">
        <AlarmClock className="mo-result-icon" size={22} aria-hidden />
        <p className="mo-result-small">{result.day}</p>
        <p className="mo-result-big">{result.time}</p>
      </div>
    );
  }

  if (result.kind === "calendar") {
    return (
      <div className="mo-result">
        <div className="mo-week" aria-hidden>
          {["M", "T", "W", "T", "F"].map((d, i) => (
            <span key={i} data-on={i === 3}>
              {d}
            </span>
          ))}
        </div>
        <p className="mo-result-big">{result.time}</p>
        <p className="mo-result-small">{result.title}</p>
      </div>
    );
  }

  if (result.kind === "message") {
    return (
      <div className="mo-result">
        <p className="mo-result-small">{result.to}</p>
        <p className="mo-msg">{result.text}</p>
      </div>
    );
  }

  return (
    <div className="mo-result">
      <p className="mo-result-small">
        <s>{result.was}</s>
      </p>
      <p className="mo-result-big">{result.now}</p>
      <p className="mo-result-chip">{result.saved}</p>
    </div>
  );
}

export function Moments() {
  const reduced = useReducedMotion();
  const { ref, intersecting } = useOnScreen<HTMLDivElement>(0.3);

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("hearing");
  const [typed, setTyped] = useState(0);
  const timers = useRef<number[]>([]);
  /** Once a visitor picks a moment themselves, it stops moving on by itself. */
  const chosen = useRef(false);
  const visible = useRef(false);
  const waiting = useRef(false);

  const scene = SCENES[index]!;

  const clear = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  const after = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const next = useCallback(() => setIndex((i) => (i + 1) % SCENES.length), []);

  const finish = useCallback(() => {
    clear();
    setPhase("done");

    if (reduced) return;

    after(HOLD_MS, () => {
      if (chosen.current) return;
      if (visible.current) next();
      else waiting.current = true;
    });
  }, [after, clear, next, reduced]);

  const play = useCallback(() => {
    clear();
    setTyped(0);
    setPhase("hearing");

    const length = scene.said.length;

    if (reduced) {
      setTyped(length);
      setPhase("ask");
      return;
    }

    const step = Math.min(2200, length * 34) / length;

    for (let i = 1; i <= length; i += 1) {
      after(i * step, () => setTyped(i));
    }

    after(length * step + 600, () => setPhase("ask"));
    after(length * step + 600 + AUTO_MS, finish);
  }, [scene, reduced, after, clear, finish]);

  /* Start a moment once, when it is first on screen or first picked. */
  const startedFor = useRef<number | null>(null);

  useEffect(() => {
    visible.current = intersecting;

    if (!intersecting) return;

    if (waiting.current) {
      waiting.current = false;
      next();
      return;
    }

    if (startedFor.current === index) return;
    startedFor.current = index;
    play();
  }, [intersecting, index, play, next]);

  useEffect(() => clear, [clear]);

  const pick = (i: number) => {
    chosen.current = true;
    waiting.current = false;

    if (i === index) {
      play();
      return;
    }

    clear();
    startedFor.current = null;
    setIndex(i);
  };

  const stepState = (i: number) => {
    const at = phase === "hearing" ? 0 : phase === "ask" ? 1 : 3;
    return i < at ? "on" : i === at ? "now" : "idle";
  };

  return (
    <div ref={ref} className="mo" data-tone={scene.tone} data-phase={phase}>
      <div className="mo-tabs" role="group" aria-label="Pick a moment">
        {SCENES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            data-tone={s.tone}
            aria-pressed={i === index}
            onClick={() => pick(i)}
          >
            <span className="mo-tab-icon">
              <s.Icon size={18} aria-hidden />
            </span>
            {s.tab}
          </button>
        ))}
      </div>

      <div className="mo-stage">
        <div className="mo-said">
          <figure className="mo-bubble">
            <figcaption>{scene.who}</figcaption>
            <blockquote>
              <span className="sr-only">“{scene.said}”</span>
              <span aria-hidden>
                “{scene.said.slice(0, typed)}
                <span className="mo-rest">{scene.said.slice(typed)}</span>
                <span className={typed < scene.said.length ? "mo-rest" : ""}>
                  ”
                </span>
              </span>
            </blockquote>
          </figure>

          <ol className="mo-steps">
            {STEPS.map((label, i) => (
              <li key={label} data-state={stepState(i)}>
                {label}
              </li>
            ))}
          </ol>
        </div>

        <div className="mo-device">
          <div className="ps-frame">
            <div className="ps-bar">
              <span>9:41</span>
              <span className="ps-bar-dot" data-live={phase === "hearing"} />
            </div>

            <div
              className="mo-view"
              key={`${scene.key}-${phase === "hearing" ? "a" : "b"}`}
            >
              {phase === "hearing" ? (
                <div className="mo-listen">
                  <span className="mo-mic">
                    <Mic size={26} aria-hidden />
                  </span>
                  <span className="mo-wave" aria-hidden>
                    {Array.from({ length: 7 }).map((_, i) => (
                      <i key={i} style={{ animationDelay: `${i * 0.1}s` }} />
                    ))}
                  </span>
                  <p>Listening</p>
                </div>
              ) : (
                <>
                  <div className="mo-card" data-done={phase === "done"}>
                    <span className="mo-card-icon">
                      <scene.Icon size={22} aria-hidden />
                    </span>
                    <p className="mo-card-title">{scene.card.title}</p>
                    <p className="mo-card-when">{scene.card.when}</p>

                    {phase === "ask" ? (
                      <div className="mo-card-actions">
                        {scene.choices.map((label, i) => (
                          <button key={label} type="button" onClick={finish}>
                            {label}
                            {i === scene.pick && !reduced && (
                              <span className="ps-touch" aria-hidden />
                            )}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="mo-done">
                        <Check size={15} aria-hidden /> {scene.done}
                      </p>
                    )}
                  </div>

                  {phase === "done" && <ResultCard result={scene.result} />}
                </>
              )}
            </div>

            <div className="ps-tabs" aria-hidden>
              {NAV.map(({ key, Icon }) => (
                <span key={key} data-tab={key} data-on={key === "approvals"}>
                  <Icon size={17} />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
