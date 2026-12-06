import { createFileRoute } from "@tanstack/react-router";
import { CheckCheck, Mic, Quote } from "lucide-react";
import { CTABand, PageHeader, Section } from "@/components/site/blocks";
import { StatusToken } from "@/components/live/StatusToken";

const title =
  "Trust and privacy — Clear choices for your conversations | Audaxity";
const description =
  "How Audaxity approaches deliberate recording, source-linked knowledge and human review, with a clear account of what is working and what is still planned.";
export const Route = createFileRoute("/trust")({
  head: () => ({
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
      <PageHeader
        eyebrow="Trust and privacy"
        title="Your conversations deserve clear choices."
        intro="Start recording deliberately. Check the source behind an answer. Review a proposed action. These are the principles behind the software and the band concept."
      />
      <div className="shell pb-12">
        <StatusToken status="building" label="Development-stage products" />
        <p className="mt-4 max-w-2xl text-muted-foreground">
          The software is a prototype and Minutes is in pilot development. The
          band is a proposed design. This page separates current behaviour from
          the controls still being built.
        </p>
      </div>
      <Section eyebrow="The choices that matter" tone="cream">
        <div className="feature-row">
          <div>
            <Mic size={26} aria-hidden className="text-signal" />
            <h3>Start with agreement.</h3>
            <p>
              The software prototype records sessions that a person starts. The
              band concept follows the same approach, with a physical control
              and visible indicator. Get everyone’s agreement before recording.
            </p>
          </div>
          <div>
            <Quote size={26} aria-hidden className="text-signal" />
            <h3>Keep the source in reach.</h3>
            <p>
              A structured decision or commitment retains the words it came
              from. The aim is a record you can inspect and correct, rather than
              an answer you have to accept on trust.
            </p>
          </div>
          <div>
            <CheckCheck size={26} aria-hidden className="text-signal" />
            <h3>Review the next step.</h3>
            <p>
              Proposed actions wait for a person to approve, edit or reject
              them. Live email and calendar execution are still in development.
            </p>
          </div>
        </div>
      </Section>
      <Section eyebrow="Practical answers">
        <h2 className="display-md">Know what happens before a pilot.</h2>
        <div className="faq-list">
          <details open>
            <summary>Does this website record me?</summary>
            <p>
              No. The conversations and course records on this site are
              illustrative examples. The band’s indicator is part of a 3D
              demonstration; it does not control a microphone.
            </p>
          </details>
          <details>
            <summary>Where is prototype audio processed?</summary>
            <p>
              The prototype uploads audio to a backend and uses third-party
              model APIs for transcription and extraction. Processing is not
              entirely on the recording device. Audio is currently kept with its
              session.
            </p>
          </details>
          <details>
            <summary>Can I change how long recordings are kept?</summary>
            <p>
              Configurable retention is planned and is not yet an available
              setting. Retention, deletion and the handling of real recordings
              need to be agreed before a pilot.
            </p>
          </details>
          <details>
            <summary>What about third-party models and training?</summary>
            <p>
              The prototype relies on external model services. Their processing
              and retention terms matter. Contact us for the proposed processing
              setup before sharing real conversations; this site does not claim
              a provider-independent training or retention guarantee.
            </p>
          </details>
          <details>
            <summary>Can the software identify every speaker?</summary>
            <p>
              Speaker recognition is still in development. An owner should not
              be treated as verified when the system cannot establish who spoke.
            </p>
          </details>
          <details>
            <summary>Are the band’s privacy controls built?</summary>
            <p>
              No hardware prototype exists yet. Its physical record control and
              visible light are design goals that still need engineering and
              testing.
            </p>
          </details>
          <details>
            <summary>Can I sign up for a public service?</summary>
            <p>
              There is no public multi-user service yet. The Minutes waitlist
              records interest in pilot opportunities; the contact form is
              available for questions about either product.
            </p>
          </details>
        </div>
      </Section>
      <CTABand
        title="Let’s work through your requirements."
        body="Before a pilot, talk with us about the people involved, the recordings you plan to use, and the controls your institution needs."
        primary={{ to: "/contact", label: "Ask about a pilot" }}
        secondary={{ to: "/changelog", label: "Read the build log" }}
      />
    </>
  );
}
