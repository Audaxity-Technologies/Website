import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCheck,
  Cloud,
  FileAudio,
  FileText,
  Mic,
  Quote,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import { Section } from "@/components/site/blocks";
import { StatusToken } from "@/components/live/StatusToken";
import { TrustReview } from "@/components/site/TrustReview";
import { KeptOrNever, RetentionTimeline } from "@/components/site/TrustLedger";
import { SITE_URL } from "@/lib/seo";

const title =
  "Trust and privacy — Clear choices for your conversations | Audaxity";
const description =
  "See how Audaxity approaches deliberate recording, source-linked answers and human review. Follow the prototype data flow and understand which controls are still being developed.";
export const Route = createFileRoute("/trust")({
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_URL}/trust` }],
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: TrustPage,
});

function TrustPage() {
  return (
    <>
      <header className="trust-hero shell">
        <div>
          <p className="section-label mb-5">Trust & privacy</p>
          <h1 className="hero-title">
            Your conversations.
            <br />
            Your choices.
          </h1>
          <p className="lead mt-6">
            Start a session deliberately. Check the original words. Review what
            happens next.
          </p>
          <div className="trust-stage-note">
            <StatusToken status="building" label="Development-stage products" />
            <p>
              Software prototype. Minutes in pilot development. The band is a
              hardware concept.
            </p>
          </div>
        </div>
        <TrustReview />
      </header>

      <Section
        eyebrow="Control, at the moments that matter"
        tone="cream"
        className="launch-section"
      >
        <div className="trust-principle-grid">
          <article className="trust-principle-card">
            <div className="trust-card-icon">
              <Mic size={24} aria-hidden />
            </div>
            <h2>Choose when to record.</h2>
            <p>
              The software prototype starts with a person. Get everyone’s
              agreement before recording a session.
            </p>
            <div className="trust-mini-record">
              <span aria-hidden />
              <span>Recording starts with you</span>
            </div>
            <small>
              The band’s physical button and visible indicator are design goals.
            </small>
          </article>
          <article className="trust-principle-card">
            <div className="trust-card-icon">
              <Quote size={24} aria-hidden />
            </div>
            <h2>Keep the source close.</h2>
            <p>
              Decisions and commitments retain the words they came from, so the
              record can be checked and corrected.
            </p>
            <div className="trust-mini-source">
              <span>Decision or commitment</span>
              <span className="trust-source-connector" aria-hidden />
              <span>Original words</span>
            </div>
            <small>
              Source references support review; they do not guarantee accuracy.
            </small>
          </article>
          <article className="trust-principle-card">
            <div className="trust-card-icon">
              <CheckCheck size={24} aria-hidden />
            </div>
            <h2>Decide the next step.</h2>
            <p>
              Approve, edit or reject a proposed action. Live email and calendar
              execution are still in development.
            </p>
            <div className="trust-mini-review">
              <span>Approve</span>
              <span>Edit</span>
              <span>Reject</span>
            </div>
            <small>
              A suggestion stays a suggestion until a person reviews it.
            </small>
          </article>
        </div>
      </Section>

      <Section eyebrow="Where the audio goes" className="launch-section">
        <div className="section-heading">
          <h2 className="display-lg">A clear path through the prototype.</h2>
          <p>
            Audio is processed by a backend and third-party model APIs. Here is
            the flow to discuss before a pilot.
          </p>
        </div>
        <div
          className="trust-data-flow"
          aria-label="Prototype audio processing flow"
        >
          <article>
            <FileAudio size={27} aria-hidden />
            <p className="trust-flow-label">Capture</p>
            <h3>A session you start</h3>
            <p>Audio from a phone microphone or an uploaded file.</p>
          </article>
          <ArrowRight className="trust-flow-arrow" size={22} aria-hidden />
          <article>
            <Cloud size={29} aria-hidden />
            <p className="trust-flow-label">Processing</p>
            <h3>Backend + model services</h3>
            <p>External APIs handle transcription and extraction.</p>
          </article>
          <ArrowRight className="trust-flow-arrow" size={22} aria-hidden />
          <article>
            <FileText size={27} aria-hidden />
            <p className="trust-flow-label">Record</p>
            <h3>Words, sources & suggestions</h3>
            <p>Session audio is currently kept with its record.</p>
          </article>
        </div>
        <div className="trust-processing-note">
          <ShieldCheck size={21} aria-hidden />
          <p>
            Provider terms, audio retention and deletion handling need to be
            agreed before using real conversations in a pilot.
          </p>
          <Link to="/contact">Discuss your setup</Link>
        </div>
      </Section>

      <Section eyebrow="What happens to a recording" className="launch-section">
        <div className="section-heading">
          <h2 className="display-lg">Follow one conversation through.</h2>
          <p>From the moment you press record to the moment you delete it.</p>
        </div>
        <RetentionTimeline />
      </Section>

      <Section
        eyebrow="Kept, and never kept"
        tone="cream"
        className="launch-section"
      >
        <div className="section-heading">
          <h2 className="display-lg">The second list matters more.</h2>
          <p>
            Most privacy pages tell you what they store. This is also what we do
            not.
          </p>
        </div>
        <KeptOrNever />
      </Section>

      <Section
        eyebrow="An honest view of what’s ready"
        tone="paper"
        className="launch-section"
      >
        <div className="trust-readiness-layout">
          <div className="trust-readiness-copy">
            <Settings2 size={30} aria-hidden />
            <h2 className="display-lg">The controls still being built.</h2>
            <p>
              These are development plans, not settings you can switch on today.
            </p>
            <Link to="/changelog" className="inline-link">
              Follow the build log
            </Link>
          </div>
          <dl className="trust-readiness-list">
            {[
              {
                name: "Configurable retention",
                detail: "Agree retention and deletion handling before a pilot.",
                status: "Planned",
              },
              {
                name: "Speaker recognition",
                detail:
                  "Treat an owner as unverified when the speaker cannot be established.",
                status: "In development",
              },
              {
                name: "Email & calendar execution",
                detail:
                  "The review flow is demonstrated; live execution is still being developed.",
                status: "In development",
              },
              {
                name: "Band recording controls",
                detail:
                  "The physical button and indicator need hardware engineering and testing.",
                status: "Hardware concept",
              },
            ].map((item) => (
              <div key={item.name}>
                <dt>
                  {item.name}
                  <span>{item.status}</span>
                </dt>
                <dd>{item.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section
        eyebrow="Practical answers"
        tone="cream"
        className="launch-section"
      >
        <div className="trust-faq-grid">
          {[
            {
              q: "Does this website record me?",
              a: "No. All conversations, course records and interactions here are illustrative. The band’s indicator belongs to a 3D demonstration and does not control a microphone.",
            },
            {
              q: "What about third-party models and training?",
              a: "The prototype uses external model services. Their processing and retention terms matter. We do not claim a provider-independent training or retention guarantee; review the proposed setup with us before sharing real conversations.",
            },
            {
              q: "What should we agree before a pilot?",
              a: "Who is involved, how consent is obtained, which services process the audio, how long it is retained, and how deletion is handled. Configurable retention is not yet an available setting.",
            },
            {
              q: "Is there a public service to sign up for?",
              a: "Not yet. Minutes is in pilot development, and the wearable software is a prototype. Demo and contact forms let you ask about a pilot or either product.",
            },
          ].map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </Section>

      <section className="trust-closing shell">
        <div>
          <p className="section-label mb-4">Before your first session</p>
          <h2 className="display-md">Let’s review the setup together.</h2>
          <p>Bring your institution’s recording and privacy requirements.</p>
          <Link to="/contact" className="btn-base btn-solid mt-6">
            Ask about a pilot
          </Link>
        </div>
        <div className="trust-policy-links">
          <Link to="/privacy">
            <ShieldCheck size={21} aria-hidden />
            <span>
              <strong>Privacy policy</strong>
              <small>How website information is handled</small>
            </span>
          </Link>
          <Link to="/terms">
            <FileText size={21} aria-hidden />
            <span>
              <strong>Terms of use</strong>
              <small>The terms for this website</small>
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}
