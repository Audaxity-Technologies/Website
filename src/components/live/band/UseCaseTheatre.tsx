import { useEffect, useState } from "react";
import { useOnScreen, useReducedMotion } from "@/components/live/useOnScreen";
import { StatusToken, type Status } from "@/components/live/StatusToken";

/**
 * What the band is for, played out rather than listed.
 *
 * Each scene is a moment someone would recognise: a sentence said out loud,
 * then what arrives on the phone a few seconds later. The phone is the point
 * — the band only listens; everything you see and approve happens in the app.
 *
 * Scenes carry their own status. Four of these run today on the phone
 * prototype. The price check does not: there is no web search anywhere in the
 * product, it is on the roadmap, and it is labelled as planned so nobody
 * reads this page and expects it.
 */

type Beat = {
  /** The notification that lands on the phone. */
  title: string;
  body: string;
  /** The exact words it came from, if any. */
  quote?: string;
  /** Shown as a pair of approve/dismiss controls. */
  asks?: boolean;
  tone?: "normal" | "alert";
};

type Scene = {
  key: string;
  where: string;
  setup: string;
  said: string;
  speaker: string;
  beats: Beat[];
  takeaway: string;
  status: Status;
  statusLabel?: string;
};

const SCENES: Scene[] = [
  {
    key: "promise",
    where: "Project sync · Tuesday",
    setup: "You leave having promised two things and been promised one.",
    speaker: "You",
    said: "I'll finish the Android recording tests by Friday.",
    beats: [
      {
        title: "A promise, yours",
        body: "Finish the Android recording tests · Friday",
        quote: "I'll finish the Android recording tests by Friday.",
        asks: true,
      },
      {
        title: "A promise, theirs",
        body: "Pulkit — send the updated project plan · Friday",
        quote:
          "Pulkit said he will send me the updated project plan by Friday.",
      },
      {
        title: "Not a promise",
        body: "“A weekly review” stayed an idea. Nothing was created.",
        quote:
          "Later, we could add a weekly review. This is only an idea for now.",
      },
    ],
    takeaway:
      "By the time you are out of the lift, each one is a card with the sentence you said it in. Nothing reaches your calendar until you tap approve.",
    status: "working",
  },
  {
    key: "openloop",
    where: "Three weeks later",
    setup: "Nobody chased it. Nobody remembered it either.",
    speaker: "Pulkit, 20 Nov",
    said: "I'll send you the compliance forms this week.",
    beats: [
      {
        title: "Still open",
        body: "Compliance forms · promised 20 Nov · not mentioned since",
        quote: "I'll send you the compliance forms this week.",
        tone: "alert",
      },
      {
        title: "What to do",
        body: "Ask Pulkit where it stands.",
      },
    ],
    takeaway:
      "This is not a to-do you forgot to write down. It is the thing you forgot existed.",
    status: "working",
  },
  {
    key: "conflict",
    where: "You ask, later",
    setup: "Two different answers were given on two different days.",
    speaker: "You, asking",
    said: "When is the investor pitch due?",
    beats: [
      {
        title: "Both answers, newest named",
        body: "Friday 20 Nov, then moved to Saturday 21 Nov. The later one stands.",
        quote:
          "The most recent information points to a due date of 2026-11-21.",
      },
      {
        title: "Open either source",
        body: "Both recordings are one tap away.",
      },
    ],
    takeaway:
      "It does not pick a date and sound confident. It shows you that the date moved, and when.",
    status: "working",
  },
  {
    key: "asof",
    where: "Looking back",
    setup: "You need what you believed then, not what you know now.",
    speaker: "You, asking",
    said: "What did we think the launch date was back in February?",
    beats: [
      {
        title: "As of February",
        body: "1 April 2026 — what you believed at the time.",
      },
      {
        title: "Since then",
        body: "The launch date has moved three times.",
        tone: "alert",
      },
    ],
    takeaway:
      "Every fact knows when you were told it, so the past stays readable instead of being overwritten.",
    status: "working",
  },
  {
    key: "price",
    where: "In a shop",
    setup: "You are being told this is the best price you will find.",
    speaker: "The salesman",
    said: "I can do ₹78,000 on this one, but only today.",
    beats: [
      {
        title: "Worth checking",
        body: "The same model is listed lower elsewhere.",
        tone: "alert",
      },
      {
        title: "Before you decide",
        body: "Shown to you quietly. Nothing is said out loud for you.",
      },
    ],
    takeaway:
      "This one is on the roadmap, not in the product. There is no web search in Audaxity today, and we would rather show you the plan than imply it already works.",
    status: "proposed",
    statusLabel: "Planned · not built",
  },
];

export function UseCaseTheatre() {
  const reduced = useReducedMotion();
  const { ref, intersecting } = useOnScreen<HTMLDivElement>(0.3);

  const [sceneIndex, setSceneIndex] = useState(0);
  const [beat, setBeat] = useState(0);
  const [approved, setApproved] = useState(false);

  const scene = SCENES[sceneIndex]!;
  const shown = reduced ? scene.beats.length : beat;

  // Walk the beats of the current scene, then hold.
  useEffect(() => {
    if (reduced || !intersecting) return;

    setBeat(0);
    const id = window.setInterval(() => {
      setBeat((b) => (b >= scene.beats.length ? b : b + 1));
    }, 1500);

    return () => window.clearInterval(id);
  }, [sceneIndex, intersecting, reduced, scene.beats.length]);

  const pick = (i: number) => {
    setSceneIndex(i);
    setBeat(0);
    setApproved(false);
  };

  return (
    <div ref={ref} className="theatre">
      <nav className="theatre-tabs" aria-label="What it is for">
        {SCENES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={i === sceneIndex}
            onClick={() => pick(i)}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            {s.where}
          </button>
        ))}
      </nav>

      <div className="theatre-stage">
        {/* The moment, in words. */}
        <div className="theatre-scene">
          <p className="section-label">{scene.where}</p>
          <h3>{scene.setup}</h3>

          <figure className="theatre-said">
            <blockquote>“{scene.said}”</blockquote>
            <figcaption>{scene.speaker}</figcaption>
          </figure>

          <p className="theatre-takeaway">{scene.takeaway}</p>

          <StatusToken status={scene.status} label={scene.statusLabel} />
        </div>

        {/* And what arrives on the phone. */}
        <div className="theatre-phone" aria-hidden={reduced ? undefined : true}>
          <div className="phone-frame">
            <div className="phone-notch" />
            <div className="phone-screen">
              <div className="phone-status">
                <span>Audaxity</span>
                <span>now</span>
              </div>

              <ul className="phone-cards">
                {scene.beats.map((b, i) => (
                  <li
                    key={b.title}
                    className={`phone-card ${b.tone === "alert" ? "is-alert" : ""}`}
                    data-shown={i < shown ? "yes" : "no"}
                  >
                    <p className="phone-card-title">{b.title}</p>
                    <p className="phone-card-body">{b.body}</p>

                    {b.quote && <p className="phone-card-quote">“{b.quote}”</p>}

                    {b.asks && (
                      <div className="phone-card-actions">
                        {approved ? (
                          <span className="phone-approved">
                            Approved by you
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setApproved(true)}
                            >
                              Approve
                            </button>
                            <button type="button" className="is-ghost">
                              Not now
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>

              {shown >= scene.beats.length && (
                <p className="phone-foot">Nothing here happened without you.</p>
              )}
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
