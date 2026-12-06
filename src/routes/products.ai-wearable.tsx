import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, CircleDot, Mic, Watch } from "lucide-react";
import { CTABand, Section } from "@/components/site/blocks";
import { BandStage } from "@/components/live/BandStage";
import { MemoryGraph } from "@/components/live/MemoryGraph";
import { TaskApprovalDeck } from "@/components/live/TaskApprovalDeck";
import { StatusToken } from "@/components/live/StatusToken";

const title = "AI Wearable Band — A conversation capture concept | Audaxity";
const description =
  "Explore Audaxity’s proposed wrist-worn recorder in 3D. A hardware concept paired with software for searchable conversation memory and actions you review.";
export const Route = createFileRoute("/products/ai-wearable")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: WearablePage,
});
function WearablePage() {
  return (
    <>
      <header className="shell wearable-hero">
        <div>
          <p className="section-label">AI Wearable Band</p>
          <h1 className="hero-title">
            A small band.
            <br />A lasting memory.
          </h1>
          <p className="lead">
            A proposed wrist-worn recorder for your conversations. Paired
            software turns a session into searchable knowledge and tasks you
            review.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <StatusToken status="working" label="Software prototype" />
            <StatusToken status="proposed" label="Hardware concept" />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#wearable-workflow" className="btn-base btn-solid">
              See the workflow
            </a>
            <Link to="/contact" className="btn-base btn-ghost">
              Talk to us
            </Link>
          </div>
          <p className="hero-note">
            The software runs on a phone today. No hardware prototype has been
            built, and the band is not available to buy.
          </p>
        </div>
        <div>
          <BandStage />
          <p className="band-disclosure">
            Proposed industrial design. Materials, components and performance
            are still to be validated.
          </p>
        </div>
      </header>
      <Section
        id="wearable-workflow"
        eyebrow="The experience we’re building"
        tone="cream"
      >
        <div className="explanation-grid">
          <div>
            <h2 className="display-lg">
              Be in the conversation. Return to the details.
            </h2>
            <p className="lead mt-6">
              The band is a proposed way to capture a session. The software is
              where you revisit it, ask questions and review the next step.
            </p>
            <Link
              to="/platform"
              className="mt-6 inline-block text-signal underline underline-offset-4"
            >
              How the intelligence works
            </Link>
          </div>
          <ol className="explanation-steps">
            {[
              [
                "Start a session",
                "The intended design uses a physical record control and a visible indicator. Make sure the people involved agree before recording.",
              ],
              [
                "Keep the context",
                "The software prototype extracts decisions and commitments, with the words they came from. Revisit a conversation through its record.",
              ],
              [
                "Review what comes next",
                "Check a proposed task or follow-up. Approve it, change it or reject it before anything happens outside the app.",
              ],
            ].map(([h, b], i) => (
              <li key={h} className="explanation-step">
                <span>{i + 1}</span>
                <div>
                  <h3>{h}</h3>
                  <p>{b}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>
      <Section eyebrow="What it remembers">
        <div className="mb-10 grid gap-5 md:grid-cols-2">
          <h2 className="display-md max-w-lg">
            Monday is still there on Friday.
          </h2>
          <p className="text-muted-foreground max-w-md md:justify-self-end">
            Three conversations across a week, and a question only the three
            together can answer. The answer names the days it came from.
          </p>
        </div>
        <MemoryGraph />
      </Section>
      <Section eyebrow="Try the review step">
        <div className="mb-10 grid gap-5 md:grid-cols-2">
          <h2 className="display-md max-w-lg">It prepares. You decide.</h2>
          <p className="text-muted-foreground max-w-md md:justify-self-end">
            Try approving, editing or rejecting these sample actions. Calendar
            and mail execution are still in development.
          </p>
        </div>
        <TaskApprovalDeck />
      </Section>
      <Section eyebrow="A design with a clear purpose" tone="paper">
        <div className="hardware-facts">
          <div>
            <Watch size={26} aria-hidden className="text-signal" />
            <h3>Wear it, without another screen.</h3>
            <p>
              A compact body and soft wrist strap. The concept keeps the
              interface on your phone and the capture control on the band.
            </p>
          </div>
          <div>
            <Mic size={26} aria-hidden className="text-signal" />
            <h3>Designed around speech.</h3>
            <p>
              Paired microphone ports are proposed for conversation capture.
              Acoustic quality and real-world use still need testing.
            </p>
          </div>
          <div>
            <CircleDot size={26} aria-hidden className="text-signal" />
            <h3>Make the recording state clear.</h3>
            <p>
              A physical button and visible light are central to the design.
              Recording should be an intentional act that people can recognise.
            </p>
          </div>
        </div>
      </Section>
      <Section eyebrow="Where the project stands" tone="cream">
        <h2 className="display-md mb-10">
          Software first. Hardware after validation.
        </h2>
        <div className="build-status">
          <div>
            <StatusToken status="working" label="Software prototype" />
            <h3>What the software can do</h3>
            <ul className="check-list">
              {[
                "Capture on a phone and upload audio",
                "Transcribe and extract decisions and commitments",
                "Keep source quotes with the record",
                "Prepare actions for a person to review",
              ].map((t) => (
                <li key={t}>
                  <Check aria-hidden />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-muted-foreground">
              A development prototype, rather than a public multi-user service.
            </p>
          </div>
          <div>
            <StatusToken
              status="deferred"
              label="Hardware development deferred"
            />
            <h3>What still needs to be built</h3>
            <ul className="check-list">
              {[
                "The electronics, firmware and enclosure",
                "The connection between the band and software",
                "Battery, audio and wearability validation",
                "Live calendar and email integration",
              ].map((t) => (
                <li key={t}>
                  <span aria-hidden className="text-muted-foreground">
                    ○
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <Link
          to="/changelog"
          className="mt-8 inline-block text-signal underline underline-offset-4"
        >
          Read the development log
        </Link>
      </Section>
      <CTABand
        title="Interested in what comes next?"
        body="Tell us how you would use a conversation capture device, or ask about the software prototype."
        primary={{ to: "/contact", label: "Get in touch" }}
        secondary={{ to: "/trust", label: "Trust and privacy" }}
      />
    </>
  );
}
