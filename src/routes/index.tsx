import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCheck, Quote, ShieldCheck } from "lucide-react";
import { CTABand, Section } from "@/components/site/blocks";
import { ConversationToStructure } from "@/components/live/ConversationToStructure";
import { ProductTiles } from "@/components/live/ProductTiles";

const title = "Audaxity — Turn conversations into knowledge and action";
const description =
  "Meet Minutes, our conversation intelligence software, and the AI Wearable Band concept. Capture what was said, find what matters, and review what happens next.";
export const Route = createFileRoute("/")({
  head: () => ({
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
      <header className="home-hero">
        <div
          aria-hidden="true"
          className="hairline-grid pointer-events-none absolute inset-0"
        />
        <div className="shell home-hero-grid">
          <div>
            <p className="section-label mb-5">Audaxity Technologies</p>
            <h1 className="hero-title">
              From said
              <br />
              to done.
            </h1>
            <p className="lead">
              We build AI that listens to a lecture or a meeting and turns it
              into clear notes, answers you can search, and a to-do list you
              approve.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#products" className="btn-base btn-solid">
                Meet the products
              </a>
              <Link to="/platform" className="btn-base btn-ghost">
                How it works
              </Link>
            </div>
            <p className="hero-note">
              Minutes is being tested with early colleges. The band is still a
              design — only its app is built.
            </p>
          </div>
          <ConversationToStructure />
        </div>
      </header>

      {/*
        Who stands behind us, directly under the hero.
        An early-stage company's credibility arrives before its pitch does,
        and this is the one thing a visitor can check independently.
      */}
      <div className="shell">
        <div className="backed-by">
          <p className="section-label">Backed by</p>
          <ul>
            <li>
              <span
                className="vnest-mark"
                role="img"
                aria-label="V-NEST, VIT Chennai Startup and Research Foundation"
              />
              <span className="backed-by-note">
                Incubated at V-NEST, VIT Chennai
              </span>
            </li>
          </ul>
        </div>
      </div>

      <Section id="products" eyebrow="What we’re building" tone="cream">
        <div className="mb-10 grid items-end gap-5 md:grid-cols-2">
          <h2 className="display-md max-w-lg">
            Two products. One idea: make the conversation useful.
          </h2>
          <p className="max-w-md text-base leading-relaxed text-muted-foreground md:justify-self-end">
            Software that makes sense of what people say, and a device idea to
            make recording it easier.
          </p>
        </div>
        <ProductTiles />
      </Section>

      <Section eyebrow="From conversation to a clear next step">
        <div className="explanation-grid">
          <div>
            <h2 className="display-lg max-w-lg">
              Keep the meaning, alongside the words.
            </h2>
            <p className="lead mt-6">
              The useful part of a conversation is often a decision, an
              explanation or a promise. Audaxity keeps it connected to the
              moment it came from.
            </p>
            <Link
              to="/platform"
              className="mt-7 inline-block text-signal underline underline-offset-4"
            >
              Explore how the system works
            </Link>
          </div>
          <ol className="explanation-steps">
            {[
              [
                "You choose when it records",
                "Start a recording with the people involved, or bring in an existing audio file.",
              ],
              [
                "Find what matters",
                "Pull out the decisions, promises and key points — each one linked to the exact words.",
              ],
              [
                "Decide what happens next",
                "Find an answer, revisit a note or review a proposed action. You stay in control.",
              ],
            ].map(([heading, body], i) => (
              <li key={heading} className="explanation-step">
                <span>{i + 1}</span>
                <div>
                  <h3>{heading}</h3>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section eyebrow="Built around your control" tone="paper">
        <div className="trust-strip">
          <div>
            <ShieldCheck size={26} aria-hidden />
            <h3>Recording is a choice.</h3>
            <p>
              Recording only starts when you start it. Make sure everyone in the
              room knows and agrees before you record.
            </p>
          </div>
          <div>
            <Quote size={26} aria-hidden />
            <h3>Check the source.</h3>
            <p>
              Notes and answers keep their connection to the conversation they
              came from.
            </p>
          </div>
          <div>
            <CheckCheck size={26} aria-hidden />
            <h3>Review before action.</h3>
            <p>
              The software prepares the next step. You approve, change or reject
              it.
            </p>
          </div>
        </div>
        <Link
          to="/trust"
          className="mt-8 inline-block text-signal underline underline-offset-4"
        >
          Read about trust and privacy
        </Link>
      </Section>

      {/*
        Faces before the closing ask. For a company this early the founders
        are the thing a visitor can actually verify, and the full bios are a
        click away rather than repeated here.
      */}
      <Section eyebrow="Who's building it" tone="cream">
        <div className="explanation-grid">
          <h2 className="display-md">Two founders, out of VIT Chennai.</h2>
          <p className="lead">
            We are early, and we would rather you knew exactly who you are
            talking to.
          </p>
        </div>

        <ul className="founder-strip mt-10">
          {[
            {
              name: "Pulkit Taneja",
              role: "Co-founder · CEO",
              photo: "/team/pulkit-taneja.jpg",
              href: "https://www.linkedin.com/in/pulkit-taneja-627437366/",
            },
            {
              name: "Manan Dudeja",
              role: "Co-founder · CTO",
              photo: "/team/manan-dudeja.jpg",
              href: "https://linkedin.com/in/dudejamanan",
            },
          ].map((f) => (
            <li key={f.name}>
              <a href={f.href} target="_blank" rel="noreferrer noopener">
                <img
                  src={f.photo}
                  alt={f.name}
                  width="64"
                  height="64"
                  loading="lazy"
                  decoding="async"
                />
                <span>
                  <strong>{f.name}</strong>
                  <small>{f.role}</small>
                </span>
              </a>
            </li>
          ))}
        </ul>

        <Link
          to="/about"
          className="mt-8 inline-block text-signal underline underline-offset-4"
        >
          More about us
        </Link>
      </Section>

      <CTABand
        title="Help shape what comes next."
        body="Talk to us about Minutes for your institution, the band concept, or a conversation workflow you want to improve."
        primary={{ to: "/contact", label: "Get in touch" }}
        secondary={{ to: "/changelog", label: "Follow the build" }}
      />
    </>
  );
}
