import { createFileRoute } from "@tanstack/react-router";
import { ogImage } from "@/lib/seo";
import { Section } from "@/components/site/blocks";
import { MinutesScene } from "@/components/site/MinutesScene";
import { MasterCaptureOverview } from "@/components/site/MasterCaptureOverview";
import { SemesterCalendar } from "@/components/live/deck/SemesterCalendar";
import { StudentNotes } from "@/components/live/deck/StudentNotes";
import { WhatElse } from "@/components/live/deck/WhatElse";
import { HODDashboard } from "@/components/site/HODDashboard";
import { SyllabusToDeck } from "@/components/live/SyllabusToDeck";
import { WaitlistForm } from "@/components/site/WaitlistForm";
import { StatusToken } from "@/components/live/StatusToken";

const title = "Minutes — Your syllabus, your classes, your slides | Audaxity";
const description =
  "Minutes turns your syllabus into a week-by-week plan, makes the slides for each class, and shows how much of the syllabus you have actually taught. Built for colleges and coaching institutes in India.";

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

function MinutesPage() {
  return (
    <>
      <header className="shell page-intro">
        <div>
          <p className="section-label">Minutes / For colleges and coaching</p>
          <h1 className="hero-title">Your slides are ready before class.</h1>
          <p className="lead">
            Give Minutes your syllabus once. It plans every week around your
            real timetable, builds the slides for each class, and keeps count of
            how much you have actually taught.
          </p>
          <div className="mt-7">
            <StatusToken
              status="building"
              label="Being tested with early colleges"
            />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#demo" className="btn-base btn-solid">
              Book a demo
            </a>
            <a href="#see-it" className="btn-base btn-ghost">
              See it work
            </a>
          </div>
          <p className="hero-note">
            Minutes is still being built. You cannot sign up yet, but you can
            ask for a demo on your own syllabus.
          </p>
        </div>
        <MinutesScene />
      </header>

      {/* The whole thing in one pass, before any detail. */}
      <Section id="see-it" eyebrow="Start here" tone="cream">
        <div className="explanation-grid">
          <h2 className="display-lg">One class, start to finish.</h2>
          <p className="lead">
            Press play and watch a single lecture go from the room to notes,
            alerts and answers.
          </p>
        </div>
        <div className="mt-10">
          <MasterCaptureOverview />
        </div>
      </Section>

      <Section eyebrow="From syllabus to slides">
        <div className="explanation-grid">
          <h2 className="display-lg">Four steps. Click through them.</h2>
          <p className="lead">
            This is the part that saves the most time, and the part you can
            judge fastest.
          </p>
        </div>
        <div className="mt-10">
          <SyllabusToDeck />
        </div>
      </Section>

      {/* Each audience gets the real screen, not a summary of it. */}
      <Section eyebrow="For teachers" tone="paper">
        <div className="explanation-grid">
          <h2 className="display-lg">Click a week. The class is ready.</h2>
          <p className="lead">
            Your whole semester on one screen. Click any week to open the slides
            for that class, with the notes on what to say.
          </p>
        </div>
        <div className="mt-10">
          <SemesterCalendar />
        </div>
      </Section>

      <Section eyebrow="For students" tone="cream">
        <div className="explanation-grid">
          <h2 className="display-lg">Ask the class you missed.</h2>
          <p className="lead">
            Notes, the diagram from the board, flashcards, and the slides
            themselves. Every answer says which class it came from.
          </p>
        </div>
        <div className="mt-10">
          <StudentNotes />
        </div>
      </Section>

      <Section eyebrow="For heads of department">
        <div className="explanation-grid">
          <h2 className="display-lg">Two numbers, not one.</h2>
          <p className="lead">
            Classes held is one thing. How much of the syllabus was actually
            taught is another. Open a faculty member to see each of their
            classes against where it should be this week.
          </p>
        </div>
        <div className="mt-10">
          <HODDashboard />
        </div>
      </Section>

      <Section eyebrow="What else it does" tone="cream">
        <div className="explanation-grid">
          <h2 className="display-lg">The parts that surprise people.</h2>
          <p className="lead">
            All of this is built and running today. Open any one of them.
          </p>
        </div>
        <div className="mt-10">
          <WhatElse />
        </div>
      </Section>

      <Section id="demo" eyebrow="Try it on your own course" tone="deep">
        <div className="waitlist-layout">
          <div>
            <h2 className="display-lg">
              Bring one syllabus. We'll do the rest.
            </h2>
            <p className="lead mt-6">
              We run the demo on a course you already teach, so you can compare
              the plan and the slides with what you would have made yourself.
            </p>
            <p className="mt-6 max-w-md text-muted-foreground">
              We are working with a few early partners: colleges, departments
              and coaching institutes. If you run an institute, this is also how
              you get the same quality of material in every batch.
            </p>
          </div>
          <WaitlistForm
            heading="Book a demo or ask for a pilot"
            interest="Minutes demo"
            intents={[
              "Book a demo",
              "Ask for a pilot",
              "Join the waitlist",
              "Work together",
            ]}
            messageLabel="Your college and the course you'd start with"
            messageHint="(optional)"
            submitLabel="Send request"
            successTitle="Thanks — we'll be in touch."
            successBody="Pulkit reads these and replies himself, usually within a couple of days."
            footnote="We use your details only to reply about Minutes."
          />
        </div>
      </Section>

      <Section eyebrow="Common questions">
        <h2 className="display-md">Short answers.</h2>
        <div className="faq-list">
          <details>
            <summary>Can I use Minutes today?</summary>
            <p>
              Not yet. We run demos on your syllabus with you. Everything on
              this page is an example screen, not a live account.
            </p>
          </details>
          <details>
            <summary>Where does the content come from?</summary>
            <p>
              From the syllabus you give us. Minutes does not add topics your
              syllabus does not have. It marks a topic as taught only when the
              lecture recording shows you taught it.
            </p>
          </details>
          <details>
            <summary>Does this help with NAAC or NBA files?</summary>
            <p>
              It keeps a record of what was taught, with the lecture it came
              from, as you teach. That is useful evidence. We are not promising
              an accreditation product beyond that — check the fit with your own
              IQAC.
            </p>
          </details>
          <details>
            <summary>Do I need the wearable band?</summary>
            <p>
              No. Minutes is software and works with a phone or laptop
              microphone. The band is a separate idea and is not needed.
            </p>
          </details>
        </div>
      </Section>
    </>
  );
}
