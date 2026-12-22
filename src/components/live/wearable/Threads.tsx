import { useEffect, useRef, useState } from "react";
import {
  AlarmClock,
  Bell,
  Check,
  Mail,
  Minus,
  Pencil,
  Plus,
  type LucideIcon,
} from "lucide-react";
import { useOnScreen } from "@/components/live/useOnScreen";

/**
 * Three things said on different days become one thing to do, and one yes
 * turns that into everything that has to happen.
 *
 * The connection is drawn rather than explained: each sentence has one
 * phrase marked in its own colour, and the same phrases, in the same
 * colours, are what the next step is made of. What it would do about it
 * waits on the right, and only fills in once it is approved.
 */

type Source = "mon" | "wed" | "thu";
type Verdict = "pending" | "approved" | "skipped";

const TALKS: {
  id: Source;
  tone: string;
  day: string;
  who: string;
  before: string;
  mark: string;
  after: string;
}[] = [
  {
    id: "mon",
    tone: "butter",
    day: "Monday",
    who: "You",
    before: "I’ll send you the ",
    mark: "proposal by Friday",
    after: ", Aisha.",
  },
  {
    id: "wed",
    tone: "sky",
    day: "Wednesday",
    who: "Aisha",
    before: "Please add the ",
    mark: "revised pricing",
    after: " first.",
  },
  {
    id: "thu",
    tone: "pink",
    day: "Thursday",
    who: "Aisha",
    before: "And ",
    mark: "copy Rohan",
    after: " on it.",
  },
];

const DAYS = ["Thursday", "Friday"] as const;
type Day = (typeof DAYS)[number];

/** Alarm times move in half hours, between 5 in the morning and 11 at night. */
const STEP = 30;
const EARLIEST = 5 * 60;
const LATEST = 23 * 60;

function clock(minutes: number) {
  const hour = Math.floor(minutes / 60);
  const minute = String(minutes % 60).padStart(2, "0");
  return `${hour % 12 || 12}:${minute} ${hour < 12 ? "am" : "pm"}`;
}

const OUTCOMES: {
  key: string;
  Icon: LucideIcon;
  title: string;
  line: string;
}[] = [
  {
    key: "mail",
    Icon: Mail,
    title: "Email drafted",
    line: "To Aisha, Rohan copied",
  },
  {
    key: "alarm",
    Icon: AlarmClock,
    title: "Alarm set",
    line: "",
  },
  {
    key: "nudge",
    Icon: Bell,
    title: "Follow-up kept",
    line: "Monday, if no reply",
  },
];

export function Threads() {
  const { ref, intersecting } = useOnScreen<HTMLDivElement>(0.3);
  const [seen, setSeen] = useState(false);
  const [from, setFrom] = useState<Source | null>(null);
  const [verdict, setVerdict] = useState<Verdict>("pending");
  const [day, setDay] = useState<Day>("Friday");
  const [time, setTime] = useState(9 * 60);
  const [editing, setEditing] = useState(false);
  const editor = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (intersecting) setSeen(true);
  }, [intersecting]);

  /* Opening the editor brings it into view and puts the keyboard in it. */
  useEffect(() => {
    if (!editing) return;
    editor.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    editor.current
      ?.querySelector<HTMLButtonElement>("[data-first]")
      ?.focus({ preventScroll: true });
  }, [editing]);

  const shift = (by: number) =>
    setTime((t) => Math.min(LATEST, Math.max(EARLIEST, t + by)));

  const point = (id: Source) => ({
    onPointerEnter: () => setFrom(id),
    onPointerLeave: () => setFrom(null),
    onFocus: () => setFrom(id),
    onBlur: () => setFrom(null),
  });

  return (
    <div
      ref={ref}
      className="th"
      data-on={seen}
      data-from={from ?? undefined}
      data-verdict={verdict}
    >
      <p className="th-label is-heard">Heard</p>
      <p className="th-label is-joined">Joined</p>
      <p className="th-label is-ready">
        {verdict === "approved" ? "Done" : "Ready"}
      </p>

      <div className="th-said">
        {TALKS.map((talk) => (
          <figure
            key={talk.id}
            className="th-talk"
            data-id={talk.id}
            data-tone={talk.tone}
            onPointerEnter={() => setFrom(talk.id)}
            onPointerLeave={() => setFrom(null)}
          >
            <figcaption>
              <span>{talk.day}</span>
              <span>{talk.who}</span>
            </figcaption>
            <blockquote>
              “{talk.before}
              <mark>{talk.mark}</mark>
              {talk.after}”
            </blockquote>
          </figure>
        ))}
      </div>

      <div className="th-lines is-in" aria-hidden>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path
            data-id="mon"
            data-tone="butter"
            d="M0 16 C 60 16, 40 50, 100 50"
          />
          <path data-id="wed" data-tone="sky" d="M0 50 L 100 50" />
          <path
            data-id="thu"
            data-tone="pink"
            d="M0 84 C 60 84, 40 50, 100 50"
          />
        </svg>
      </div>

      <div className="th-step">
        <p className="th-step-kind">
          <span>Friday</span>
          <span>One next step</span>
        </p>
        <h3>
          Send the{" "}
          <span className="th-keep">
            <button
              type="button"
              className="th-mark"
              data-tone="butter"
              aria-label="proposal by Friday, from Monday’s talk"
              {...point("mon")}
            >
              proposal by Friday
            </button>
            ,
          </span>{" "}
          with the{" "}
          <span className="th-keep">
            <button
              type="button"
              className="th-mark"
              data-tone="sky"
              aria-label="revised pricing, from Wednesday’s talk"
              {...point("wed")}
            >
              revised pricing
            </button>
            ,
          </span>{" "}
          and{" "}
          <span className="th-keep">
            <button
              type="button"
              className="th-mark"
              data-tone="pink"
              aria-label="copy Rohan, from Thursday’s talk"
              {...point("thu")}
            >
              copy Rohan
            </button>
            .
          </span>
        </h3>

        {verdict === "pending" ? (
          <div className="th-actions">
            <button
              type="button"
              className="th-yes"
              onClick={() => setVerdict("approved")}
            >
              Approve
            </button>
            <button
              type="button"
              className="th-no"
              aria-expanded={editing}
              onClick={() => setEditing(true)}
            >
              Edit
            </button>
            <button
              type="button"
              className="th-no"
              onClick={() => setVerdict("skipped")}
            >
              Not now
            </button>
          </div>
        ) : (
          <p className="th-verdict" role="status">
            {verdict === "approved" ? (
              <>
                <span className="th-tick">
                  <Check size={15} aria-hidden />
                </span>
                Approved
              </>
            ) : (
              "Left for later"
            )}
            <button type="button" onClick={() => setVerdict("pending")}>
              Undo
            </button>
          </p>
        )}
      </div>

      <div className="th-lines is-out" aria-hidden>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0 50 C 60 50, 40 16, 100 16" />
          <path d="M0 50 L 100 50" />
          <path d="M0 50 C 60 50, 40 84, 100 84" />
        </svg>
      </div>

      <ul className="th-out">
        {OUTCOMES.map(({ key, Icon, title, line }) => {
          const alarm = key === "alarm";

          return (
            <li key={key} data-editing={alarm && editing}>
              <span className="th-out-icon" aria-hidden>
                {verdict === "approved" ? (
                  <Check size={18} />
                ) : (
                  <Icon size={18} />
                )}
              </span>
              <p>
                <b>{title}</b>
                <span>{alarm ? `${day}, ${clock(time)}` : line}</span>
              </p>

              {alarm && (
                <button
                  type="button"
                  className="th-edit"
                  aria-label="Change the alarm time"
                  aria-expanded={editing}
                  onClick={() => setEditing((open) => !open)}
                >
                  <Pencil size={15} aria-hidden />
                </button>
              )}

              {alarm && editing && (
                <div
                  ref={editor}
                  className="th-editor"
                  role="group"
                  aria-label="Alarm time"
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setEditing(false);
                  }}
                >
                  <div className="th-days">
                    {DAYS.map((d) => (
                      <button
                        key={d}
                        type="button"
                        aria-pressed={d === day}
                        onClick={() => setDay(d)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                  <div className="th-time">
                    <button
                      type="button"
                      aria-label="Half an hour earlier"
                      disabled={time <= EARLIEST}
                      onClick={() => shift(-STEP)}
                    >
                      <Minus size={18} aria-hidden />
                    </button>
                    <output aria-live="polite">{clock(time)}</output>
                    <button
                      type="button"
                      data-first
                      aria-label="Half an hour later"
                      disabled={time >= LATEST}
                      onClick={() => shift(STEP)}
                    >
                      <Plus size={18} aria-hidden />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="th-editor-done"
                    onClick={() => setEditing(false)}
                  >
                    Save
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
