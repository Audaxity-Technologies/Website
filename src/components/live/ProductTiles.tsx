import { Link } from "@tanstack/react-router";
import { StatusToken } from "./StatusToken";

/**
 * The two products, side by side.
 *
 * Each card has to answer three things at a glance: what is it, who is it
 * for, and is it real. So each one carries a picture of the actual thing, a
 * plain sentence, three concrete capabilities, and an honest status — rather
 * than a mood image and a slogan.
 */

/** A miniature of the planner, drawn rather than screenshotted. */
function MinutesVisual() {
  const weeks = [100, 100, 100, 100, 100, 100, 100, 100, 62, 0, 0, 0];
  return (
    <svg viewBox="0 0 320 170" className="tile-art" role="img">
      <title>
        A semester planner showing eight weeks taught, the current week part
        way, and the rest to come
      </title>

      {/* A class deck, behind. */}
      <g opacity="0.55">
        <rect
          x="168"
          y="14"
          width="138"
          height="78"
          rx="4"
          fill="var(--paper)"
          stroke="var(--border)"
        />
        <rect
          x="178"
          y="26"
          width="58"
          height="5"
          rx="2.5"
          fill="var(--signal)"
        />
        <rect
          x="178"
          y="40"
          width="118"
          height="4"
          rx="2"
          fill="var(--border)"
        />
        <rect
          x="178"
          y="50"
          width="96"
          height="4"
          rx="2"
          fill="var(--border)"
        />
        <circle
          cx="206"
          cy="74"
          r="11"
          fill="none"
          stroke="var(--border)"
          strokeDasharray="2 3"
        />
        <rect
          x="228"
          y="64"
          width="12"
          height="20"
          rx="2"
          fill="var(--ember-soft)"
          stroke="var(--border)"
        />
        <rect
          x="246"
          y="70"
          width="12"
          height="14"
          rx="2"
          fill="var(--ember-soft)"
          stroke="var(--border)"
        />
        <rect
          x="264"
          y="60"
          width="12"
          height="24"
          rx="2"
          fill="var(--signal)"
          opacity="0.5"
        />
      </g>

      {/* The semester grid, in front. */}
      <rect
        x="10"
        y="40"
        width="190"
        height="116"
        rx="5"
        fill="var(--paper)"
        stroke="var(--border-strong, var(--border))"
      />
      <rect x="10" y="40" width="190" height="20" rx="5" fill="var(--cream)" />
      <rect x="10" y="55" width="190" height="5" fill="var(--cream)" />
      <circle cx="22" cy="50" r="3" fill="var(--signal)" />
      <rect
        x="32"
        y="47.5"
        width="52"
        height="5"
        rx="2.5"
        fill="var(--border-strong, var(--border))"
      />

      {weeks.map((pct, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = 20 + col * 44;
        const y = 70 + row * 28;
        const taught = pct === 100;
        const now = pct > 0 && pct < 100;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width={36}
              height={20}
              rx="3"
              fill={now ? "var(--ember-soft)" : "var(--paper)"}
              stroke={now ? "var(--signal)" : "var(--border)"}
            />
            <rect
              x={x}
              y={y}
              width={2.5}
              height={20}
              rx="1.2"
              fill={
                taught
                  ? "var(--ember)"
                  : now
                    ? "var(--signal)"
                    : "var(--border)"
              }
            />
            <rect
              x={x + 7}
              y={y + 7}
              width={taught || now ? 20 : 14}
              height={3}
              rx="1.5"
              fill="var(--border)"
            />
            <rect
              x={x + 7}
              y={y + 13}
              width={12}
              height={2.5}
              rx="1.2"
              fill="var(--border)"
              opacity="0.7"
            />
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Minutes leads; the band follows.
 *
 * The two were side by side and read as equal bets, which they are not. One
 * is in pilot with real colleges; the other is a design with a waitlist. The
 * layout now says so: Minutes takes the full width with its detail, and the
 * band sits underneath as a single quieter strip.
 */
export function ProductTiles() {
  return (
    <div className="product-stack">
      <article className="product-lead">
        <div className="product-lead-copy">
          <div className="tile-top">
            <span className="tile-index">Product 01 · Education software</span>
            <StatusToken status="building" label="In pilot with colleges" />
          </div>
          <h3>Minutes</h3>
          <p className="tile-who">For colleges and coaching institutes</p>
          <p className="product-lead-line">
            One syllabus in. A plan for the teacher, material for the student,
            and an honest number for the department — all from the same classes
            you already run.
          </p>

          {/*
            Three audiences, three reasons to care. This spoke only to the
            teacher, which left the person who approves the budget and the
            person who uses it daily with nothing to read.
          */}
          <ul className="tile-audiences">
            <li>
              <span className="tile-audience-who">Teachers</span>
              <span>
                A class-by-class plan that fits your real timetable, and
                projector-ready slides for every class
              </span>
            </li>
            <li>
              <span className="tile-audience-who">Students</span>
              <span>
                Notes, flashcards and answers built from exactly what was taught
                — not from what was supposed to be
              </span>
            </li>
            <li>
              <span className="tile-audience-who">Departments</span>
              <span>
                Two honest numbers per course: classes held, and syllabus
                actually taught, with the lecture as evidence
              </span>
            </li>
          </ul>
          <Link to="/minutes" className="btn-base btn-solid">
            Explore Minutes
          </Link>
        </div>
        <div className="product-lead-visual">
          <MinutesVisual />
        </div>
      </article>

      <Link to="/products/ai-wearable" className="product-aside">
        <div className="product-aside-visual">
          <img
            src="/brand/band-poster.png"
            alt="The proposed Audaxity band: a graphite body on a curved wrist strap"
            width="1168"
            height="651"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="product-aside-copy">
          <div className="tile-top">
            <span className="tile-index">Product 02 · Coming soon</span>
            <StatusToken status="proposed" label="Waitlist open" />
          </div>
          <h3>AI Wearable Band</h3>
          <p>
            A device that remembers what you don’t. In development — join the
            waitlist and see what it will do.
          </p>
        </div>
        <span className="product-aside-cue" aria-hidden>
          →
        </span>
      </Link>
    </div>
  );
}
