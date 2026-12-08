import { SITE_URL } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCheck, Quote, ShieldCheck } from "lucide-react";
import { Section } from "@/components/site/blocks";
import { KnowledgeDemo } from "@/components/live/KnowledgeDemo";
import { ProductTiles } from "@/components/live/ProductTiles";
import { Recognition } from "@/components/site/Recognition";
import { InformationDecay } from "@/components/site/InformationDecay";

const title = "Audaxity — Making messy human conversations actionable";
const description =
  "Audaxity turns conversations into useful knowledge and next steps you review. Explore Minutes for education and our AI Wearable Band concept.";
export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <>
      <header className="home-hero launch-hero">
        <div
          aria-hidden="true"
          className="hairline-grid pointer-events-none absolute inset-0"
        />
        <div className="shell home-hero-grid">
          <div>
            <p className="section-label mb-5">Audaxity Technologies</p>
            <h1 className="hero-title">
              Making messy
              <br />
              human conversations
              <br />
              <span className="hero-emphasis">actionable.</span>
            </h1>
            <p className="lead">
              Turn what’s said into knowledge you can return to, and next steps
              you choose. In class, at work, and through your day.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#products" className="btn-base btn-solid">
                Explore the products
              </a>
              <Link to="/platform" className="btn-base btn-ghost">
                How it works
              </Link>
            </div>
            <p className="brand-tagline hero-tagline">
              <span>The Universe Holds Every Word.</span>
              <span>Audaxity Holds Yours.</span>
            </p>
          </div>
          <div className="hero-product">
            <KnowledgeDemo />
          </div>
        </div>
      </header>
      <div className="shell">
        <Recognition />
      </div>

      <Section
        id="products"
        eyebrow="What we’re building"
        tone="cream"
        className="launch-section"
      >
        <div className="section-heading">
          <h2 className="display-lg">Knowledge that carries forward.</h2>
          <p>
            For the classroom today. Exploring a new way to capture
            conversations next.
          </p>
        </div>
        <ProductTiles />
      </Section>

      <InformationDecay />

      <Section eyebrow="Useful AI. Human judgement." className="launch-section">
        <div className="trust-strip launch-trust">
          <div>
            <ShieldCheck size={24} aria-hidden />
            <h3>You choose when to record.</h3>
            <p>Start a session with the people involved.</p>
          </div>
          <div>
            <Quote size={24} aria-hidden />
            <h3>Go back to the source.</h3>
            <p>Keep the explanation beside its evidence.</p>
          </div>
          <div>
            <CheckCheck size={24} aria-hidden />
            <h3>Review the next step.</h3>
            <p>Approve, change or reject proposed actions.</p>
          </div>
        </div>
        <Link to="/trust" className="inline-link">
          Our approach to trust & privacy
        </Link>
      </Section>

      <Section tone="paper" className="launch-section">
        <div className="closing-layout">
          <div>
            <p className="section-label mb-4">Built in Chennai</p>
            <h2 className="display-lg">
              Bring us one course.
              <br />
              See what Minutes can do.
            </h2>
            <p className="lead mt-5">
              Start with your syllabus. Review the plan and slides with the
              people building them.
            </p>
            <Link to="/minutes" hash="demo" className="btn-base btn-solid mt-7">
              Request a Minutes demo
            </Link>
          </div>
          <div className="founder-note">
            <p className="section-label">Meet the founders</p>
            <ul className="founder-strip">
              {[
                {
                  name: "Pulkit Taneja",
                  role: "Co-founder · CEO",
                  photo: "/team/pulkit-taneja.jpg",
                },
                {
                  name: "Manan Dudeja",
                  role: "Co-founder · CTO",
                  photo: "/team/manan-dudeja.jpg",
                },
              ].map((f) => (
                <li key={f.name}>
                  <Link to="/about">
                    <img
                      src={f.photo}
                      alt=""
                      width="64"
                      height="64"
                      loading="lazy"
                      decoding="async"
                    />
                    <span>
                      <strong>{f.name}</strong>
                      <small>{f.role}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/about" className="inline-link">
              The people behind Audaxity
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
