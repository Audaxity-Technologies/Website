import { useCallback, useEffect, useRef, useState } from "react";
import { AlarmClock, Bell, CalendarDays, Check, Search } from "lucide-react";
import { useOnScreen, useReducedMotion } from "@/components/live/useOnScreen";
import { StatusToken, type Status } from "@/components/live/StatusToken";

/**
 * What the band is for, played out on a phone that actually does something.
 *
 * The first version of this showed text cards appearing. That told you what
 * the product knows and nothing about what it does with it, which is the
 * more interesting half. This runs the whole loop: the band listens, the
 * phone reads what was said, it proposes one thing, you approve it, and then
 * the phone opens the surface that carries it out — the clock, the calendar,
 * a reminder.
 *
 * Phases: listening → reading → found → (asking) → waiting → acting → done.
 * The `asking` phase only appears in the scene about an ambiguous time,
 * because refusing to guess between 6am and 6pm is a real behaviour worth
 * showing rather than a nicety.
 */

type Phase =
  "listening" | "reading" | "found" | "asking" | "waiting" | "acting" | "done";

type Surface = "alarm" | "calendar" | "reminder" | "search" | "none";

type Scene = {
  key: string;
  tab: string;
  where: string;
  setup: string;
  speaker: string;
  said: string;
  /** What it understood, shown as the card. */
  found: { kind: string; title: string; detail: string };
  /** Only for the scene where the hour is genuinely ambiguous. */
  ask?: { question: string; options: [string, string] };
  surface: Surface;
  /** What the device surface shows once approved. */
  acted: { heading: string; line: string; sub?: string };
  takeaway: string;
  status: Status;
  statusLabel?: string;
};

const SCENES: Scene[] = [
  {
    key: "alarm",
    tab: "It sets the alarm",
    where: "Co-founder sync · Tuesday",
    setup: "You said it once, in passing. The phone takes it from there.",
    speaker: "You",
    said: "Pulkit asked me to prepare the updated product demo by Saturday. I'll do it.",
    found: {
      kind: "Commitment · yours",
      title: "Prepare the updated product demo",
      detail: "Saturday · from your own words",
    },
    surface: "alarm",
    acted: {
      heading: "Clock",
      line: "Saturday · 9:00",
      sub: "Prepare the updated product demo",
    },
    takeaway:
      "Reminders are handed to the phone's own alarm clock, so it rings even if you never open the app again.",
    status: "working",
  },
  {
    key: "ambiguous",
    tab: "It asks, not guesses",
    where: "On the way out",
    setup: "Six o'clock. Nobody in the room said which six.",
    speaker: "Your mother",
    said: "Call the lab at 6 about the blood test.",
    found: {
      kind: "Task · time unclear",
      title: "Call the lab about the blood test",
      detail: "“at 6” — morning or evening was never said",
    },
    ask: {
      question: "Which six did they mean?",
      options: ["6 in the morning", "6 in the evening"],
    },
    surface: "alarm",
    acted: {
      heading: "Clock",
      line: "Tomorrow · 18:00",
      sub: "Call the lab about the blood test",
    },
    takeaway:
      "A bare hour is left ambiguous on purpose. A six o'clock school run is not a six o'clock dinner, so it asks you rather than picking one and being wrong half the time.",
    status: "working",
  },
  {
    key: "calendar",
    tab: "It books the time",
    where: "End of a call",
    setup: "A time was agreed. Nobody wrote it anywhere.",
    speaker: "Aisha",
    said: "Let's do the design review Thursday at five, your side and mine.",
    found: {
      kind: "Decision · a time",
      title: "Design review",
      detail: "Thursday 17:00 · two people",
    },
    surface: "calendar",
    acted: {
      heading: "Calendar · Thursday",
      line: "17:00 — Design review",
      sub: "Added once you approved it",
    },
    takeaway:
      "Calendar writing is built and sits behind the same approval gate. It has not yet been run against a live Google account, and the page says so rather than implying otherwise.",
    status: "building",
    statusLabel: "Built · not yet live",
  },
  {
    key: "openloop",
    tab: "It chases what you forgot",
    where: "Three weeks later",
    setup:
      "Nobody followed up. Nobody remembered there was anything to follow up.",
    speaker: "Pulkit, 20 Nov",
    said: "I'll send you the compliance forms this week.",
    found: {
      kind: "Still open · 21 days",
      title: "Compliance forms, from Pulkit",
      detail: "Promised 20 Nov · not mentioned since",
    },
    surface: "reminder",
    acted: {
      heading: "Reminder",
      line: "Ask Pulkit where the compliance forms stand",
      sub: "Nudged once. It will not nag you again.",
    },
    takeaway:
      "This is not the to-do you forgot to write down. It is the one you forgot existed.",
    status: "working",
  },
  {
    key: "price",
    tab: "It checks the price",
    where: "In a shop",
    setup: "You are being told this is the best price you will find.",
    speaker: "The salesman",
    said: "I can do ₹78,000 on this one, but only today.",
    found: {
      kind: "Worth checking",
      title: "Same model, listed lower elsewhere",
      detail: "Shown to you quietly, mid-conversation",
    },
    surface: "search",
    acted: {
      heading: "Price check",
      line: "₹71,499 · another retailer",
      sub: "Nothing is said out loud for you",
    },
    takeaway:
      "This one is on the roadmap, not in the product. There is no web search in Audaxity today, and we would rather show you the plan than let you assume it already works.",
    status: "proposed",
    statusLabel: "Planned · not built",
  },
];

const SURFACE_ICON = {
  alarm: AlarmClock,
  calendar: CalendarDays,
  reminder: Bell,
  search: Search,
  none: Bell,
} as const;

/** The live waveform while the band is listening. */
function Waveform({ active }: { active: boolean }) {
  return (
    <div className="wave" aria-hidden>
      {Array.from({ length: 22 }).map((_, i) => (
        <span
          key={i}
          style={{
            animationDelay: `${(i % 7) * 0.09}s`,
            animationPlayState: active ? "running" : "paused",
          }}
        />
      ))}
    </div>
  );
}

export function UseCaseTheatre() {
  const reduced = useReducedMotion();
  const { ref, intersecting } = useOnScreen<HTMLDivElement>(0.3);

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("listening");
  const [typed, setTyped] = useState(0);
  const timers = useRef<number[]>([]);

  const scene = SCENES[index]!;
  const Icon = SURFACE_ICON[scene.surface];

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  const after = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  /** Run the scene up to the point where it needs a person. */
  const play = useCallback(() => {
    clearTimers();
    setTyped(0);
    setPhase("listening");

    if (reduced) {
      setTyped(scene.said.length);
      setPhase("done");
      return;
    }

    const typeFor = Math.min(2600, scene.said.length * 34);
    const step = typeFor / scene.said.length;

    for (let i = 1; i <= scene.said.length; i += 1) {
      after(i * step, () => setTyped(i));
    }

    after(typeFor + 500, () => setPhase("reading"));
    after(typeFor + 1700, () => setPhase("found"));
    after(typeFor + 2900, () => setPhase(scene.ask ? "asking" : "waiting"));
  }, [scene, reduced, after, clearTimers]);

  /*
   * Start once, when the scene first comes into view, and again whenever the
   * visitor picks a different scene. Keying off `intersecting` on every
   * change restarted the whole sequence each time the observer re-fired
   * during a smooth scroll, so the typing never got past the first letters.
   */
  const startedFor = useRef<number | null>(null);

  useEffect(() => {
    if (!intersecting) return;
    if (startedFor.current === index) return;
    startedFor.current = index;
    play();
  }, [intersecting, index, play]);

  useEffect(() => clearTimers, [clearTimers]);

  const approve = () => {
    setPhase("acting");
    after(1100, () => setPhase("done"));
  };

  const pick = (i: number) => {
    clearTimers();
    startedFor.current = null;
    setIndex(i);
  };

  const listening = phase === "listening";
  const said = reduced ? scene.said : scene.said.slice(0, typed);

  return (
    <div ref={ref} className="theatre">
      <nav className="theatre-tabs" aria-label="What it is for">
        {SCENES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={i === index}
            onClick={() => pick(i)}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            {s.tab}
          </button>
        ))}
      </nav>

      <div className="theatre-stage">
        <div className="theatre-scene">
          <p className="section-label">{scene.where}</p>
          <h3>{scene.setup}</h3>

          <figure className="theatre-said">
            <blockquote>“{scene.said}”</blockquote>
            <figcaption>{scene.speaker}</figcaption>
          </figure>

          <p className="theatre-takeaway">{scene.takeaway}</p>

          <div className="theatre-foot">
            <StatusToken status={scene.status} label={scene.statusLabel} />
            <button type="button" className="theatre-replay" onClick={play}>
              Play again
            </button>
          </div>
        </div>

        <div className="theatre-phone">
          <div className="phone-frame" data-phase={phase}>
            <div className="phone-notch" />
            <div className="phone-screen">
              <div className="phone-status">
                <span>
                  <span
                    className={`phone-rec ${listening ? "is-live" : ""}`}
                    aria-hidden
                  />
                  {listening ? "Listening" : "Audaxity"}
                </span>
                <span>9:41</span>
              </div>

              {/* 1 — the band hears it */}
              <div className="phone-hearing" data-on={listening ? "yes" : "no"}>
                <Waveform active={listening} />
                <p className="phone-heard">
                  {said}
                  {listening && !reduced && <i className="caret" />}
                </p>
              </div>

              {/* 2 — it reads what was said */}
              {phase === "reading" && (
                <p className="phone-working">
                  <span className="dots" aria-hidden>
                    <i />
                    <i />
                    <i />
                  </span>
                  Reading what was said
                </p>
              )}

              {/* 3 — what it found */}
              {["found", "asking", "waiting", "acting", "done"].includes(
                phase,
              ) && (
                <div className="phone-card" data-shown="yes">
                  <p className="phone-card-title">{scene.found.kind}</p>
                  <p className="phone-card-body">{scene.found.title}</p>
                  <p className="phone-card-quote">{scene.found.detail}</p>

                  {phase === "asking" && scene.ask && (
                    <div className="phone-ask">
                      <p>{scene.ask.question}</p>
                      <div className="phone-card-actions">
                        {scene.ask.options.map((o, i) => (
                          <button
                            key={o}
                            type="button"
                            className={i === 0 ? "is-ghost" : undefined}
                            onClick={approve}
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {phase === "waiting" && (
                    <div className="phone-card-actions">
                      <button type="button" onClick={approve}>
                        Approve
                      </button>
                      <button type="button" className="is-ghost">
                        Not now
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 4 — the phone actually does it */}
              {(phase === "acting" || phase === "done") && (
                <div
                  className={`phone-surface is-${scene.surface}`}
                  data-state={phase}
                >
                  <p className="phone-surface-head">
                    <Icon size={13} aria-hidden /> {scene.acted.heading}
                  </p>

                  {scene.surface === "calendar" ? (
                    <div className="mini-cal" aria-hidden>
                      {["M", "T", "W", "T", "F"].map((d, i) => (
                        <div key={i} className={i === 3 ? "is-day" : ""}>
                          <span>{d}</span>
                          {i === 3 && <b className="mini-cal-event" />}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="phone-surface-line">{scene.acted.line}</p>
                  )}

                  {scene.surface === "calendar" && (
                    <p className="phone-surface-line">{scene.acted.line}</p>
                  )}

                  {scene.acted.sub && (
                    <p className="phone-surface-sub">{scene.acted.sub}</p>
                  )}

                  {phase === "done" && (
                    <p className="phone-done">
                      <Check size={12} aria-hidden /> Done, because you approved
                      it
                    </p>
                  )}
                </div>
              )}

              <p className="phone-foot">Nothing happens without your tap.</p>
            </div>
          </div>
        </div>
      </div>

      <p className="demo-caption">
        Illustration of the intended app. The band is still in design.
      </p>
    </div>
  );
}
