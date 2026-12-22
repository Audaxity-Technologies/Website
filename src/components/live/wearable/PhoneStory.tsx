import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  AlarmClock,
  CalendarCheck,
  Check,
  CircleCheck,
  Home,
  Inbox,
  ListChecks,
  MessageCircle,
  Mic,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useOnScreen, useReducedMotion } from "@/components/live/useOnScreen";

/**
 * One talk, followed from the moment it is said to the end of the day.
 *
 * Four screens of the app, in the order a person meets them: it listens, it
 * says what it caught, it waits for a yes, and the talk takes its place on
 * the day's line. The phone plays through on its own; any chapter can be
 * opened, and the Approve button is real.
 */

const CHAPTERS = [
  { key: "listen", label: "It listens", ms: 5200, tab: "home" },
  { key: "caught", label: "It catches", ms: 5200, tab: "home" },
  { key: "yes", label: "You say yes", ms: 8200, tab: "approvals" },
  { key: "day", label: "Your day, kept", ms: 6400, tab: "lifeline" },
] as const;

type ChapterKey = (typeof CHAPTERS)[number]["key"];

const TABS = [
  { key: "home", Icon: Home },
  { key: "lifeline", Icon: TrendingUp },
  { key: "ask", Icon: Sparkles },
  { key: "tasks", Icon: ListChecks },
  { key: "approvals", Icon: Inbox },
] as const;

const BEAT_MS = 650;

function Listen({ beat }: { beat: number }) {
  const seconds = String(8 + beat).padStart(2, "0");

  return (
    <div className="ps-screen ps-listen">
      <p className="ps-greeting">
        Good evening. <span>A good day to listen.</span>
      </p>
      <div className="ps-record">
        <div className="ps-record-top">
          <span>
            <i /> Recording
          </span>
          <b>00:{seconds}</b>
        </div>
        <div className="ps-mic">
          <i />
          <i />
          <span>
            <Mic size={26} />
          </span>
        </div>
        <div className="ps-wave">
          {Array.from({ length: 24 }).map((_, i) => (
            <i key={i} style={{ animationDelay: `${(i % 8) * 0.09}s` }} />
          ))}
        </div>
      </div>
      <div className="ps-sofar">
        <p>
          Your day so far
          <b>2 talks</b>
        </p>
        <svg viewBox="0 0 54 60" aria-hidden>
          <path d="M8 2 V58" />
          <path d="M8 16 C 8 26, 16 28, 28 28" />
          <path d="M8 34 C 8 44, 16 46, 28 46" />
          <rect x="28" y="22" width="22" height="12" rx="6" />
          <rect x="28" y="40" width="22" height="12" rx="6" />
        </svg>
      </div>
    </div>
  );
}

function Caught({ beat }: { beat: number }) {
  return (
    <div className="ps-screen ps-caught">
      <p className="ps-greeting">
        Just now. <span>Here is what it caught.</span>
      </p>
      <div className="ps-caught-card">
        <p className="ps-caught-title">
          <CircleCheck size={18} /> Call with Priya
        </p>
        <ul>
          <li data-tone="mint" data-on={beat >= 1}>
            <b>Promise</b> Send Priya the invoice
          </li>
          <li data-tone="butter" data-on={beat >= 2}>
            <b>Decision</b> Delivery moves to Friday
          </li>
          <li data-tone="pink" data-on={beat >= 3}>
            <b>Follow-up</b> Drafted for you
          </li>
        </ul>
        <span className="ps-pill-button" data-on={beat >= 4}>
          Review the follow-up
        </span>
      </div>
    </div>
  );
}

function Yes({
  beat,
  approved,
  onApprove,
}: {
  beat: number;
  approved: boolean;
  onApprove: () => void;
}) {
  return (
    <div className="ps-screen ps-yes">
      <p className="ps-title">Approvals</p>
      <p className="ps-sub">
        {approved ? "Done, because you said yes" : "1 waiting for your yes"}
      </p>

      <div className="ps-approve" data-done={approved}>
        <p className="ps-approve-kind">Reminder</p>
        <p className="ps-approve-title">Send Priya the invoice</p>
        <p className="ps-approve-when">Friday, 9:00 am</p>
        <div className="ps-approve-chips">
          <span data-tone="sky">
            <AlarmClock size={13} /> Alarm
            {approved && <Check size={13} className="ps-tick" />}
          </span>
          <span data-tone="butter">
            <CalendarCheck size={13} /> Calendar
            {approved && <Check size={13} className="ps-tick" />}
          </span>
        </div>
        <blockquote>“I’ll send you the invoice by Friday.”</blockquote>
        {!approved && (
          <div className="ps-approve-actions">
            <span>Reject</span>
            <button type="button" onClick={onApprove}>
              Approve
              {beat >= 3 && <i className="ps-touch" aria-hidden />}
            </button>
          </div>
        )}
      </div>

      <div className="ps-message" data-on={approved && beat >= 7}>
        <p className="ps-approve-kind">
          <MessageCircle size={13} /> Message to send
        </p>
        <p className="ps-message-text">
          Hi Priya, the invoice will be with you by Friday.
        </p>
        <div className="ps-message-actions">
          <span>WhatsApp</span>
          <span>Email</span>
        </div>
      </div>
    </div>
  );
}

const BRANCHES = [
  { time: "9:10", title: "Team standup", chip: "1 promise", tone: "mint" },
  {
    time: "1:30",
    title: "Lunch with Aisha",
    chip: "1 decision",
    tone: "butter",
  },
  { time: "4:12", title: "Call with Priya", chip: "Done", tone: "sky" },
] as const;

function Day({ beat }: { beat: number }) {
  return (
    <div className="ps-screen ps-day">
      <p className="ps-title">Lifeline</p>
      <p className="ps-greeting is-small">
        Today you had <mark data-tone="lilac">3 talks</mark> and made{" "}
        <mark data-tone="mint">2 promises</mark>.
      </p>
      <ol className="ps-line" data-on={beat >= 1}>
        {BRANCHES.map((b, i) => (
          <li key={b.time} data-tone={b.tone} data-on={beat >= i + 1}>
            <time>{b.time}</time>
            <svg viewBox="0 0 30 34" aria-hidden>
              <path d="M1 0 C 1 11, 10 17, 29 17" pathLength={1} />
            </svg>
            <div>
              <b>{b.title}</b>
              <span>{b.chip}</span>
            </div>
          </li>
        ))}
        <li className="ps-now" data-on={beat >= 4}>
          <i /> now
        </li>
      </ol>
    </div>
  );
}

export function PhoneStory() {
  const reduced = useReducedMotion();
  const { ref, intersecting } = useOnScreen<HTMLDivElement>(0.35);
  const [index, setIndex] = useState(0);
  const [beat, setBeat] = useState(0);
  const [approved, setApproved] = useState(false);
  const [run, setRun] = useState(0);

  const chapter = CHAPTERS[index]!;

  const go = useCallback((i: number) => {
    setIndex(i);
    setBeat(0);
    setApproved(false);
    setRun((r) => r + 1);
  }, []);

  // One clock for the whole phone: beats inside a chapter, then the next one.
  useEffect(() => {
    if (reduced || !intersecting) return;

    const id = window.setInterval(() => setBeat((b) => b + 1), BEAT_MS);

    return () => window.clearInterval(id);
  }, [reduced, intersecting, index]);

  useEffect(() => {
    if (reduced) return;

    // The phone taps Approve for you, unless you got there first.
    if (chapter.key === "yes" && !approved && beat >= 5) setApproved(true);

    if (beat * BEAT_MS >= chapter.ms) go((index + 1) % CHAPTERS.length);
  }, [beat, chapter, approved, index, go, reduced]);

  const approve = () => {
    setApproved(true);
    // Leave room to see what approving did, however early it was tapped.
    setBeat((b) => Math.max(b, 6));
  };

  const shown = reduced ? 99 : beat;
  const done = reduced ? chapter.key === "yes" : approved;

  const screens: Record<ChapterKey, ReactNode> = {
    listen: <Listen beat={shown === 99 ? 4 : shown} />,
    caught: <Caught beat={shown} />,
    yes: <Yes beat={shown} approved={done} onApprove={approve} />,
    day: <Day beat={shown} />,
  };

  return (
    <div ref={ref} className="ps" data-chapter={chapter.key}>
      <div className="ps-said" aria-hidden>
        <span className="ps-said-wave">
          {Array.from({ length: 5 }).map((_, i) => (
            <i key={i} style={{ animationDelay: `${i * 0.12}s` }} />
          ))}
        </span>
        “I’ll send you the invoice by Friday.”
      </div>

      <div className="ps-device">
        <div className="ps-frame">
          <div className="ps-bar">
            <span>9:41</span>
            <span className="ps-bar-dot" data-live={chapter.key === "listen"} />
          </div>
          <div className="ps-view" key={chapter.key}>
            {screens[chapter.key]}
          </div>
          <div className="ps-tabs" aria-hidden>
            {TABS.map(({ key, Icon }) => (
              <span key={key} data-on={key === chapter.tab} data-tab={key}>
                <Icon size={17} />
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="ps-rail" role="tablist" aria-label="Follow one talk">
        {CHAPTERS.map((c, i) => (
          <button
            key={c.key}
            type="button"
            role="tab"
            aria-selected={i === index}
            onClick={() => go(i)}
          >
            <span className="ps-rail-track">
              <i
                key={i === index ? run : "idle"}
                style={
                  i === index && !reduced
                    ? { animationDuration: `${c.ms}ms` }
                    : undefined
                }
                data-run={i === index && !reduced && intersecting}
                data-past={i < index || (reduced && i === index)}
              />
            </span>
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}
