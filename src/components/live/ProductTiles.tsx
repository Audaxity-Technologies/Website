import { Link } from "@tanstack/react-router";
import { StatusToken } from "./StatusToken";

export function ProductTiles() {
  return (
    <div className="product-grid">
      <article className="product-card">
        <div className="product-card-visual" aria-hidden="true">
          <div className="mini-workspace">
            <header>Minutes / Biology 101</header>
            <h4>Your lecture, organised.</h4>
            <p>
              The Calvin cycle uses the products of the light reactions to build
              sugars from carbon dioxide.
            </p>
            <div className="mini-source">Lecture 15 · 18:32</div>
          </div>
        </div>
        <div className="product-card-copy">
          <StatusToken status="building" label="Pilot development" />
          <h3>Minutes</h3>
          <p>
            Software for colleges and coaching institutes. It plans your weeks
            from the syllabus, makes the slides for each class, and tracks what
            you actually taught.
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
            alt="Proposed graphite Audaxity band with a curved wrist strap"
            width="900"
            height="650"
            loading="lazy"
          />
        </div>
        <div className="product-card-copy">
          <StatusToken status="proposed" label="Hardware concept" />
          <h3>AI Wearable Band</h3>
          <p>
            A small band you wear on your wrist. The app remembers what was said
            and suggests what to do next, and you decide whether it happens.
          </p>
          <Link to="/products/ai-wearable" className="product-link">
            Explore the band concept
          </Link>
        </div>
      </article>
    </div>
  );
}
