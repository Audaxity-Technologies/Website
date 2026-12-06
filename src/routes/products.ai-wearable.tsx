import { createFileRoute, Link } from "@tanstack/react-router";
import { ogImage } from "@/lib/seo";
import {
  Briefcase,
  Check,
  CircleDot,
  GraduationCap,
  HeartPulse,
  Mic,
  Watch,
} from "lucide-react";
import { CTABand, Section } from "@/components/site/blocks";
import { BandStage } from "@/components/live/BandStage";
import { MemoryGraph } from "@/components/live/MemoryGraph";
import { TaskApprovalDeck } from "@/components/live/TaskApprovalDeck";
import { StatusToken } from "@/components/live/StatusToken";
import { WaitlistForm } from "@/components/site/WaitlistForm";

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
      ...ogImage("ai-wearable"),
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
          <h1 className="hero-title">Never drop a promise again.</h1>
          <p className="lead">
            It listens, works out who committed to what, and asks before it
            acts. The software runs on your phone today; the band is the
            hands-free version of the same thing.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <StatusToken status="working" label="Software prototype" />
            <StatusToken status="proposed" label="Hardware concept" />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#waitlist" className="btn-base btn-solid">
              Join the waitlist
            </a>
            <a href="#wearable-workflow" className="btn-base btn-ghost">
              See how it works
            </a>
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
      {/*
        The four claims that separate this from the "AI pendant" shelf. Each
        one is something the software actually does today, and the two
        sections below demonstrate the middle two.
      */}
      <Section eyebrow="Why this isn't another recorder">
        <div className="explanation-grid">
          <h2 className="display-lg">
            Capturing is easy. Knowing who owes what is the hard part.
          </h2>
          <p className="lead">
            Most tools record and summarise. This one tells a promise from a
            passing thought, and keeps track of it.
          </p>
        </div>
        <ul className="demo-result-list mt-10">
          {[
            [
              "It never invents a task",
              "Every item has to quote what was actually said, so it will not pull a to-do out of the television.",
            ],
            [
              "It knows who owes what",
              "“I'll send it Friday” is a commitment. “Maybe we should” is not. Open promises are tracked across conversations.",
            ],
            [
              "It notices what changed",
              "When a date moves for the third time, that is in the record too.",
            ],
            [
              "It asks before it acts",
              "Calendar and email actions wait for your approval. Nothing leaves the app on its own.",
            ],
          ].map(([h, b]) => (
            <li key={h} className="demo-result">
              <div>
                <span className="font-medium">{h}</span>
                <small>{b}</small>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="Who it's for" tone="paper">
        <h2 className="display-md mb-10">Three conversations worth keeping.</h2>
        <div className="feature-row">
          {[
            {
              icon: Briefcase,
              title: "Work that runs on follow-ups",
              body: "Founders, managers and sales people live on commitments made out loud. This is the first group we're testing with.",
            },
            {
              icon: HeartPulse,
              title: "A parent's appointment",
              body: "Doses, dates and restrictions, said once by a doctor and remembered by everyone afterwards.",
            },
            {
              icon: GraduationCap,
              title: "The part you missed",
              body: "A long explanation you can return to, with the exact words rather than your notes about them.",
            },
          ].map((u) => (
            <div key={u.title}>
              <u.icon size={26} aria-hidden className="text-signal" />
              <h3>{u.title}</h3>
              <p>{u.body}</p>
            </div>
          ))}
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
      {/*
        The privacy promise sits on the product page, not only on /trust.
        A recording product that makes people find its policy has already
        lost the argument.
      */}
      <Section eyebrow="Your recordings, your terms" tone="deep">
        <div className="explanation-grid">
          <h2 className="display-lg">Built in India, under Indian law.</h2>
          <p className="lead">
            A device that listens has to be straight with you about what happens
            to the audio.
          </p>
        </div>
        <ul className="check-list mt-10">
          {[
            "Built in India and handled under the DPDP Act — not owned by a foreign platform that can switch your region off.",
            "Recording is deliberate: a physical control and a visible light, never an always-on default.",
            "How long audio is kept will be your setting, and we will state the default plainly rather than bury it.",
            "Nothing is sent anywhere until you approve it.",
          ].map((t) => (
            <li key={t}>
              <Check aria-hidden />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <Link
          to="/trust"
          className="mt-8 inline-block text-signal underline underline-offset-4"
        >
          Read the full position on recording and consent
        </Link>
      </Section>

      <Section id="waitlist" eyebrow="Be early">
        <div className="waitlist-layout">
          <div>
            <h2 className="display-lg">
              The app comes first. The band follows.
            </h2>
            <p className="lead mt-6">
              The software already works on a phone microphone. Join the list to
              try that beta, and to hear first when the band is real.
            </p>
            <p className="mt-6 text-muted-foreground max-w-md">
              Joining reserves nothing and commits you to nothing. There is no
              price, no ship date, and no hardware prototype yet.
            </p>
          </div>
          <WaitlistForm
            heading="Join the waitlist"
            interest="AI Wearable waitlist"
            askPhone
            audienceLabel="Who is it for?"
            audiences={["Work", "Family", "Study", "Not sure yet"]}
            messageLabel="What would you want it to catch?"
            messageHint="(optional)"
            submitLabel="Join the waitlist"
            successTitle="You're on the list."
            successBody="We'll be in touch about the phone beta first, and about the band when there is something real to show."
            footnote="We use your details to contact you about the beta and the band. Nothing else."
          />
        </div>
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
