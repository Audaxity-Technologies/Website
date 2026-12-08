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

export function ProductTiles() {
  return (
    <div className="product-grid">
      <article className="product-card">
        <div className="product-card-visual">
          <MinutesVisual />
        </div>
        <div className="product-card-copy">
          <div className="tile-top">
            <span className="tile-index">Education software</span>
            <StatusToken status="building" label="Pilot development" />
          </div>
          <h3>Minutes</h3>
          <p className="tile-who">For colleges and coaching institutes</p>
          <p>
            A plan for every class. Slides ready to teach. A record of the
            syllabus you’ve covered.
          </p>
          <Link to="/minutes" className="product-link">
            Explore Minutes
          </Link>
        </div>
      </article>

      <article className="product-card">
        <div className="product-card-visual band-card-visual">
          <img
            src="/brand/band-poster.png"
            alt="The proposed Audaxity band: a graphite body on a curved wrist strap, with microphone ports, a side button and a recording light"
            width="1168"
            height="651"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="product-card-copy">
          <div className="tile-top">
            <span className="tile-index">Conversation capture</span>
            <StatusToken status="proposed" label="Hardware concept" />
          </div>
          <h3>AI Wearable Band</h3>
          <p className="tile-who">For conversations worth returning to</p>
          <p>
            A proposed recorder for your wrist, paired with a phone app that
            keeps commitments and prepares actions for review.
          </p>
          <Link to="/products/ai-wearable" className="product-link">
            Explore the band
          </Link>
        </div>
      </article>
    </div>
  );
}
