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
            <p className="section-label mb-5">
              Conversation intelligence by Audaxity
            </p>
            <h1 className="hero-title">
              From said
              <br />
              to done.
            </h1>
            <p className="lead">
              We’re building AI software that turns lectures and conversations
              into useful notes, searchable knowledge and tasks you review.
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
              Minutes is in pilot development. The AI Wearable Band is a
              hardware concept with a software prototype.
            </p>
          </div>
          <ConversationToStructure />
        </div>
      </header>

      <Section id="products" eyebrow="What we’re building" tone="cream">
        <div className="mb-10 grid items-end gap-5 md:grid-cols-2">
          <h2 className="display-md max-w-lg">
            Two products. One idea: make the conversation useful.
          </h2>
          <p className="max-w-md text-base leading-relaxed text-muted-foreground md:justify-self-end">
            Software for the knowledge in your conversations, and a proposed
            device to make capturing them easier.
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
                "Capture deliberately",
                "Start a recording with the people involved, or bring in an existing audio file.",
              ],
              [
                "Find what matters",
                "Turn speech into concepts, decisions and commitments. Keep a source you can check.",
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
              Capture starts deliberately. Make sure everyone involved knows and
              agrees before you record.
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

      <CTABand
        title="Help shape what comes next."
        body="Talk to us about Minutes for your institution, the band concept, or a conversation workflow you want to improve."
        primary={{ to: "/contact", label: "Get in touch" }}
        secondary={{ to: "/changelog", label: "Follow the build" }}
      />
    </>
  );
}
