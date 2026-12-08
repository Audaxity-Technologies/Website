import { createFileRoute, Link } from "@tanstack/react-router";
import { ogImage, SITE_URL } from "@/lib/seo";
import { Section } from "@/components/site/blocks";
import { BandStage } from "@/components/live/BandStage";
import { UseCaseTheatre } from "@/components/live/band/UseCaseTheatre";
import { MemoryGraph } from "@/components/live/MemoryGraph";
import { TaskApprovalDeck } from "@/components/live/TaskApprovalDeck";
import { StatusToken } from "@/components/live/StatusToken";
import { WaitlistForm } from "@/components/site/WaitlistForm";
import { ProductWorkspace } from "@/components/site/ProductWorkspace";

const title =
  "AI Wearable Band — The device that remembers what you don’t | Audaxity";
const description =
  "A wrist-worn device that keeps what was said, remembers who promised what, and prepares the next step for you to approve. In development — join the waitlist.";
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
            <p className="coming-badge">
              <span className="coming-dot" aria-hidden /> In development ·
              Waitlist open
            </p>
            <h1 className="hero-title">
              The device that
              <br />
              <span className="hero-emphasis">remembers what you don’t.</span>
            </h1>
            <p className="brand-tagline hero-tagline">
              <span>The Universe Holds Every Word.</span>
              <span>Audaxity Holds Yours.</span>
            </p>
          </div>
          <div>
            <p className="lead">
              Wear it, talk normally, and stop carrying the details. It keeps
              what was said, works out who owes what, and brings the next step
              to your phone for you to approve.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <StatusToken
                status="working"
                label="Software running on a phone"
              />
              <StatusToken status="proposed" label="Band still in design" />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#waitlist" className="btn-base btn-solid">
                Join the waitlist
              </a>
              <a href="#what-it-does" className="btn-base btn-ghost">
                See what it does
              </a>
            </div>
            <p className="hero-note">
              No deposit, no price, no shipping date. The app works today; the
              band has not been built.
            </p>
          </div>
        </div>
        <BandStage />
        <p className="band-disclosure">
          Engineering packaging study · Hardware has not been built or
          validated. Explore the assembly to inspect each component and its
          source.
        </p>
      </header>

      {/* What it does, before anything else is asked of the visitor. */}
      <Section
        id="what-it-does"
        eyebrow="Five moments"
        tone="cream"
        className="launch-section"
      >
        <div className="section-heading">
          <h2 className="display-lg">You stop holding it all in your head.</h2>
          <p>
            Every scene below is a real sentence and what would arrive on your
            phone afterwards. Four of them run today on the phone prototype. One
            is on the roadmap, and says so.
          </p>
        </div>
        <UseCaseTheatre />
      </Section>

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
