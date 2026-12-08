import { createFileRoute, Link } from "@tanstack/react-router";
import { ogImage, SITE_URL } from "@/lib/seo";
import { Section } from "@/components/site/blocks";
import { BandStage } from "@/components/live/BandStage";
import { MemoryGraph } from "@/components/live/MemoryGraph";
import { TaskApprovalDeck } from "@/components/live/TaskApprovalDeck";
import { StatusToken } from "@/components/live/StatusToken";
import { WaitlistForm } from "@/components/site/WaitlistForm";
import { ProductWorkspace } from "@/components/site/ProductWorkspace";

const title =
  "AI Wearable Band — Keep the conversation. Review the next step. | Audaxity";
const description =
  "Explore Audaxity’s wrist-worn recorder concept in an interactive engineering view. Paired with software for searchable conversation memory and actions you review.";
export const Route = createFileRoute("/products/ai-wearable")({
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_URL}/products/ai-wearable` }],
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      ...ogImage("ai-wearable"),
    ],
  }),
  component: WearablePage,
});
function WearablePage() {
  return (
    <>
      <header className="shell wearable-hero wearable-engineering-hero launch-band-hero">
        <div className="band-intro">
          <div>
            <p className="section-label mb-4">Audaxity AI Wearable Band</p>
            <h1 className="hero-title">
              Be present.
              <br />
              <span className="hero-emphasis">Keep the details.</span>
            </h1>
          </div>
          <div>
            <p className="lead">
              A wrist-worn recorder concept. Capture a conversation, revisit a
              commitment, and review the next step on your phone.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <StatusToken status="working" label="Software prototype" />
              <StatusToken status="proposed" label="Hardware concept" />
            </div>
            <a href="#waitlist" className="btn-base btn-solid mt-6">
              Follow the build
            </a>
          </div>
        </div>
        <BandStage />
        <p className="band-disclosure">
          Engineering packaging study · Hardware has not been built or
          validated. Explore the assembly to inspect each component and its
          source.
        </p>
      </header>
      <Section
        id="wearable-workflow"
        eyebrow="Capture. Remember. Review."
        tone="cream"
        className="launch-section"
      >
        <div className="section-heading">
          <h2 className="display-lg">The conversation stays useful.</h2>
          <p>
            The phone software is the first prototype. Try two parts of the
            experience below with sample conversations.
          </p>
        </div>
        <div className="capture-flow" aria-label="Intended recording workflow">
          <span>
            <b>01</b> Start a session with consent
          </span>
          <span>
            <b>02</b> Keep quotes & commitments
          </span>
          <span>
            <b>03</b> Review before action
          </span>
        </div>
        <ProductWorkspace
          label="Wearable software preview"
          views={[
            {
              label: "Conversation memory",
              title: "Monday’s promise, still there on Friday.",
              description:
                "Follow one commitment across three conversations. Ask what changed and check the source.",
              content: <MemoryGraph />,
            },
            {
              label: "Action review",
              title: "It prepares. You decide.",
              description:
                "Approve, edit or reject a sample action. Live calendar and email execution are still in development.",
              content: <TaskApprovalDeck />,
            },
          ]}
        />
      </Section>
      <Section eyebrow="An intentional design" className="launch-section">
        <div className="section-heading">
          <h2 className="display-lg">
            Less on your wrist.
            <br />
            More in your control.
          </h2>
          <p>
            A physical record button, a visible recording light and an
            adjustable strap. The interface stays on your phone.
          </p>
        </div>
        <div className="project-status-grid">
          <div>
            <StatusToken status="working" label="Software prototype" />
            <h3>Built first, on a phone.</h3>
            <p>
              Audio capture, transcription, source-linked commitments and
              proposed actions for review.
            </p>
          </div>
          <div>
            <StatusToken status="proposed" label="Hardware concept" />
            <h3>Designed. Still to be validated.</h3>
            <p>
              Electronics, firmware, enclosure, battery life and acoustic
              performance all need physical testing.
            </p>
          </div>
        </div>
        <div className="project-links">
          <Link to="/changelog" className="inline-link">
            Development log
          </Link>
          <Link to="/trust" className="inline-link">
            Recording, consent & privacy
          </Link>
        </div>
      </Section>
      <Section
        id="waitlist"
        eyebrow="Follow what comes next"
        tone="deep"
        className="launch-section"
      >
        <div className="waitlist-layout">
          <div>
            <h2 className="display-lg">
              The app comes first.
              <br />
              The band follows.
            </h2>
            <p className="lead mt-5">
              Get updates about the phone beta and hardware progress. No
              deposit, reservation or announced shipping date.
            </p>
          </div>
          <WaitlistForm
            heading="Join the wearable updates"
            interest="AI Wearable waitlist"
            messageLabel="What would you want it to remember?"
            messageHint="(optional)"
            submitLabel="Keep me updated"
            successTitle="You’re on the list."
            successBody="We’ll write about the phone beta and the band when there is progress to share."
            footnote="Your details are used only for updates about the beta and band."
          />
        </div>
      </Section>
    </>
  );
}
