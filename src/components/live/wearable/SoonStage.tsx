import { AlarmClock, BellRing, Mic, Sparkles } from "lucide-react";

/**
 * The picture beside the coming-soon headline: the app on a phone, with the
 * things it does for you drifting around it.
 *
 * It is decoration. Everything it shows is said again, in words, further
 * down the page, so the whole stage is hidden from assistive technology.
 */

const DAY = [
  { time: "09:10", title: "Team standup", chip: "1 promise", tone: "mint" },
  {
    time: "13:30",
    title: "Lunch with Aisha",
    chip: "1 decision",
    tone: "butter",
  },
  { time: "17:05", title: "Call with Pulkit", chip: "2 tasks", tone: "sky" },
] as const;

const WEEK = [38, 62, 46, 84, 58, 30, 70];

export function SoonStage() {
  return (
    <div className="soon-stage" aria-hidden>
      <div className="soon-glow" />

      <div className="soon-phone">
        <div className="soon-phone-bar">
          <span>9:41</span>
          <span className="soon-live">
            <i /> Listening
          </span>
        </div>

        <p className="soon-phone-hello">
          Good evening.
          <br />
          <mark>Nothing left hanging.</mark>
        </p>

        <ol className="soon-phone-day">
          {DAY.map((row) => (
            <li key={row.time} data-tone={row.tone}>
              <time>{row.time}</time>
              <div>
                <b>{row.title}</b>
                <span>{row.chip}</span>
              </div>
            </li>
          ))}
        </ol>

        <div className="soon-phone-mic">
          <Mic size={15} />
          <span className="soon-wave">
            {Array.from({ length: 16 }).map((_, i) => (
              <i key={i} style={{ animationDelay: `${(i % 6) * 0.11}s` }} />
            ))}
          </span>
        </div>
      </div>

      <div className="soon-float is-alarm">
        <p className="soon-float-kicker">
          <AlarmClock size={13} /> Alarm set
        </p>
        <p className="soon-float-big">Saturday, 9:00</p>
        <p className="soon-float-sub">Prepare the product demo</p>
      </div>

      <div className="soon-float is-nudge">
        <p className="soon-float-kicker">
          <BellRing size={13} /> Open for 5 days
        </p>
        <p className="soon-float-quote">“I’ll send the invoice.”</p>
        <p className="soon-float-sub">Priya, last Thursday</p>
        <span className="soon-float-button">Nudge her</span>
      </div>

      <div className="soon-float is-week">
        <p className="soon-float-kicker">Your week</p>
        <div className="soon-bars">
          {WEEK.map((h, i) => (
            <i key={i} style={{ height: `${h}%` }} data-alt={i % 2 === 1} />
          ))}
        </div>
      </div>

      <div className="soon-float is-ask">
        <p className="soon-float-kicker">
          <Sparkles size={13} /> You asked
        </p>
        <p className="soon-float-sub">What did I promise Aisha?</p>
        <p className="soon-float-big">The proposal, by Friday.</p>
      </div>
    </div>
  );
}
