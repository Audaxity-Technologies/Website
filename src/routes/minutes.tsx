import { createFileRoute } from "@tanstack/react-router";
import { ogImage } from "@/lib/seo";
import { CalendarCheck, FileText, Presentation } from "lucide-react";
import { Section } from "@/components/site/blocks";
import { MinutesScene } from "@/components/site/MinutesScene";
import { MinutesWorkspace } from "@/components/live/MinutesWorkspace";
import { SyllabusToDeck } from "@/components/live/SyllabusToDeck";
import { WaitlistForm } from "@/components/site/WaitlistForm";
import { StatusToken } from "@/components/live/StatusToken";

const title = "Minutes — Syllabus to class deck to real coverage | Audaxity";
const description =
  "Minutes turns an approved syllabus into a class-by-class plan that fits your timetable, a ready deck for every class, and an honest measure of what was actually taught. In pilot development for colleges and coaching institutes in India.";

export const Route = createFileRoute("/minutes")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      ...ogImage("minutes"),
    ],
  }),
  component: MinutesPage,
});

/**
 * Who feels which pain, and the one line that answers it.
 *
 * Teachers adopt Minutes for class prep; institutions pay for coverage. Both
 * sentences need to be on the page, aimed at the person who cares about them.
 */
const ROLES = [
  {
    role: "Teacher",
    pain: "Hours of prep every week, and a 45-hour syllabus to squeeze into 36 real classes.",
    answer:
      "Upload your syllabus once. Get a plan that fits your timetable and a ready deck for every class.",
  },
  {
    role: "Coaching-institute owner",
    pain: "Quality swings between faculty, and students notice.",
    answer:
      "The same standard of material in every batch, whichever teacher takes it.",
  },
  {
    role: "Head of department",
    pain: "No real view of syllabus pace until the exams are close.",
    answer:
      "Two honest numbers per course: classes held, and syllabus actually taught, with the evidence.",
  },
  {
    role: "Student",
    pain: "Missed lectures, patchy notes, and panic before the exam.",
    answer:
      "Notes, questions and answers built from exactly what your teacher taught.",
  },
];

function MinutesPage() {
  return (
    <>
      <header className="shell page-intro">
        <div>
          <p className="section-label">Minutes / Academic intelligence</p>
          <h1 className="hero-title">
            Walk into class with the deck already made.
          </h1>
          <p className="lead">
            Minutes turns your approved syllabus into a class-by-class plan that
            fits your real timetable, a projector-ready deck for every class,
            and an honest measure of what was actually taught.
          </p>
          <div className="mt-7">
            <StatusToken
              status="building"
              label="Pilot development · colleges and coaching institutes"
            />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#demo" className="btn-base btn-solid">
              Book a demo
            </a>
            <a href="#minutes-flow" className="btn-base btn-ghost">
              See how it works
            </a>
          </div>
          <p className="hero-note">
            Minutes is being developed for early pilots. Public access is not
            available yet.
          </p>
        </div>
        <MinutesScene />
      </header>

      {/* The flow the site never showed: syllabus → plan → deck → coverage. */}
      <Section
        id="minutes-flow"
        eyebrow="From syllabus to a ready class"
        tone="cream"
      >
        <h2 className="display-lg max-w-2xl mb-8">
          Four steps, and you can click through all of them.
        </h2>
        <SyllabusToDeck />
      </Section>

      <Section eyebrow="What you get back">
        <div className="feature-row">
          {[
            {
              icon: CalendarCheck,
              title: "A plan that fits reality",
              body: "Built against the classes you actually have. Move a topic and the rest of the semester re-fits around it.",
            },
            {
              icon: Presentation,
              title: "A deck for every class",
              body: "Projector-ready and paced for the period, with a teaching plan beside it. Every slide traces back to the syllabus.",
            },
            {
              icon: FileText,
              title: "Coverage you can defend",
              body: "What was taught, measured from the lecture itself and quotable, rather than inferred from attendance.",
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

      <Section eyebrow="Who it's for" tone="paper">
        <h2 className="display-md mb-10">
          Different people, different reasons.
        </h2>
        <ul className="demo-result-list">
          {ROLES.map((r) => (
            <li key={r.role} className="demo-result">
              <div>
                <span className="section-label">{r.role}</span>
                <span className="mt-2 block font-medium">{r.answer}</span>
                <small>{r.pain}</small>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="One course record. Useful to everyone.">
        <h2 className="display-lg max-w-2xl mb-8">
          Get back to the part that matters.
        </h2>
        <MinutesWorkspace />
      </Section>

      <Section id="demo" eyebrow="See it on your own syllabus" tone="cream">
        <div className="waitlist-layout">
          <div>
            <h2 className="display-lg">
              Bring one course, and we'll show you the rest.
            </h2>
            <p className="lead mt-6">
              A demo runs on a syllabus you already teach, so you can judge the
              plan and the deck against what you would have written yourself.
            </p>
            <p className="mt-6 text-muted-foreground max-w-md">
              We're working with a small number of early partners: colleges,
              departments and coaching institutes. Tell us which course to start
              with.
            </p>
          </div>
          <WaitlistForm
            heading="Book a demo or request a pilot"
            interest="Minutes demo"
            intents={[
              "Book a demo",
              "Request a pilot",
              "Join the waitlist",
              "Partnership",
            ]}
            messageLabel="Your institution and the course you'd start with"
            messageHint="(optional)"
            submitLabel="Send request"
            successTitle="Thanks — we'll be in touch."
            successBody="We read every request and reply about demo slots and pilot availability."
            footnote="Your details help us respond about Minutes, demos and pilot availability."
          />
        </div>
      </Section>

      <Section eyebrow="Before you ask">
        <h2 className="display-md">A few practical answers.</h2>
        <div className="faq-list">
          <details>
            <summary>Can I use Minutes today?</summary>
            <p>
              Minutes is in pilot development. A demo runs on your syllabus with
              us; the examples on this site are demonstrations rather than
              access to the product.
            </p>
          </details>
          <details>
            <summary>Where does the content come from?</summary>
            <p>
              Everything hangs off the syllabus you upload. Minutes does not add
              topics the syllabus does not contain, and it only reports a topic
              as taught when the lecture transcript shows it.
            </p>
          </details>
          <details>
            <summary>Does this help with NAAC or NBA documentation?</summary>
            <p>
              It produces a record of what was taught, with the lecture evidence
              behind it, as teaching happens. We are not claiming an
              accreditation product beyond that, and we would rather you check
              the fit with your own IQAC than take our word for it.
            </p>
          </details>
          <details>
            <summary>Do I need the wearable band?</summary>
            <p>
              No. Minutes is software and runs on a phone or laptop microphone.
              The band is a separate hardware concept and is not required.
            </p>
          </details>
        </div>
      </Section>
    </>
  );
}
