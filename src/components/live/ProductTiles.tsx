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
            Conversation intelligence software, starting in higher education.
            Turn lectures into structured notes, course connections and answers
            with sources.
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
            A proposed wrist-worn recorder for everyday conversations. Paired
            software builds a searchable memory and prepares tasks for you to
            review.
          </p>
          <Link to="/products/ai-wearable" className="product-link">
            Explore the band concept
          </Link>
        </div>
      </article>
    </div>
  );
}
