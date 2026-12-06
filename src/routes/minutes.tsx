import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Mic, Search } from "lucide-react";
import { Section } from "@/components/site/blocks";
import { MinutesScene } from "@/components/site/MinutesScene";
import { MinutesWorkspace } from "@/components/live/MinutesWorkspace";
import { WaitlistForm } from "@/components/site/WaitlistForm";
import { StatusToken } from "@/components/live/StatusToken";

const title = "Minutes — Lecture notes, course context and answers | Audaxity";
const description =
  "Minutes is conversation intelligence software in pilot development, starting in higher education. Turn lectures into structured notes, course connections and answers with sources.";
export const Route = createFileRoute("/minutes")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: MinutesPage,
});
function MinutesPage() {
  return (
    <>
      <header className="shell page-intro">
        <div>
          <p className="section-label">Minutes / Conversation intelligence</p>
          <h1 className="hero-title">Every lecture, ready to revisit.</h1>
          <p className="lead">
            Minutes turns lectures and course material into structured notes,
            connected concepts and answers you can trace back to what was
            taught.
          </p>
          <div className="mt-7">
            <StatusToken
              status="building"
              label="Pilot development · starting in higher education"
            />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#minutes-demo" className="btn-base btn-solid">
              Explore the demo
            </a>
            <a href="#waitlist" className="btn-base btn-ghost">
              Join the pilot waitlist
            </a>
          </div>
          <p className="hero-note">
            Minutes is being developed for early pilots. Public access is not
            available yet.
          </p>
        </div>
        <MinutesScene />
      </header>
      <Section
        id="minutes-demo"
        eyebrow="One course record. Useful to everyone."
        tone="cream"
      >
        <h2 className="display-lg max-w-2xl mb-8">
          Get back to the part that matters.
        </h2>
        <MinutesWorkspace />
      </Section>
      <Section eyebrow="How a lecture becomes useful">
        <div className="feature-row">
          {[
            {
              icon: Mic,
              title: "Bring in the lecture",
              body: "Capture a session with everyone’s agreement, or upload a recording you have permission to use.",
            },
            {
              icon: BookOpen,
              title: "Connect the course",
              body: "Organise explanations, concepts and announcements in the context of the syllabus.",
            },
            {
              icon: Search,
              title: "Find it when you need it",
              body: "Revisit your notes, ask a course question, or check the original explanation behind an answer.",
            },
          ].map((f) => (
            <div key={f.title}>
              <f.icon size={26} aria-hidden className="text-signal" />
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section id="waitlist" eyebrow="Help shape Minutes" tone="cream">
        <div className="waitlist-layout">
          <div>
            <h2 className="display-lg">
              Bring your course into the conversation.
            </h2>
            <p className="lead mt-6">
              We’re looking to hear from students, faculty and departments
              interested in an early pilot.
            </p>
            <p className="mt-6 text-muted-foreground max-w-md">
              Tell us about your institution and what you need. We’ll contact
              you about progress and pilot opportunities. Joining the list does
              not reserve a launch date.
            </p>
          </div>
          <WaitlistForm />
        </div>
      </Section>
      <Section eyebrow="Before you join">
        <h2 className="display-md">A few practical answers.</h2>
        <div className="faq-list">
          <details>
            <summary>Can I use Minutes today?</summary>
            <p>
              Minutes is in pilot development. Use the waitlist to express
              interest; the examples on this site are demonstrations, rather
              than access to the product.
            </p>
          </details>
          <details>
            <summary>Is Minutes only for classrooms?</summary>
            <p>
              The underlying software works with conversations. Higher education
              is the first focused experience, with course context and tools for
              students, teachers and departments.
            </p>
          </details>
          <details>
            <summary>Do I need the wearable band?</summary>
            <p>
              No. Minutes is software. The band is a separate hardware concept,
              and it is not required to explore a Minutes pilot.
            </p>
          </details>
        </div>
      </Section>
    </>
  );
}
