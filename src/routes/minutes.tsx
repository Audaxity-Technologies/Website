import { createFileRoute } from "@tanstack/react-router";
import { ogImage, SITE_URL } from "@/lib/seo";
import { Section } from "@/components/site/blocks";
import { CoursePreview } from "@/components/live/CoursePreview";
import { SemesterCalendar } from "@/components/live/deck/SemesterCalendar";
import { StudentNotes } from "@/components/live/deck/StudentNotes";
import { ThreeProblems } from "@/components/live/deck/ThreeProblems";
import { HODDashboard } from "@/components/site/HODDashboard";
import { SyllabusToDeck } from "@/components/live/SyllabusToDeck";
import { WaitlistForm } from "@/components/site/WaitlistForm";
import { StatusToken } from "@/components/live/StatusToken";
import { ProductWorkspace } from "@/components/site/ProductWorkspace";

const title =
  "Minutes — Your syllabus. Your plan. Your class, ready. | Audaxity";
const description =
  "Turn your syllabus into a timetable-aware teaching plan, class decks and a record of coverage. Minutes is being developed with early colleges and coaching institutes.";
export const Route = createFileRoute("/minutes")({
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_URL}/minutes` }],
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
      <header className="shell page-intro launch-product-hero">
        <div>
          <p className="section-label">Minutes / For colleges & coaching</p>
          <h1 className="hero-title">
            Your next class.
            <br />
            <span className="hero-emphasis">Already prepared.</span>
          </h1>
          <p className="lead">
            Upload your syllabus. Get a plan that fits your timetable, slides
            for every class, and a clear view of what you’ve taught.
          </p>
          <div className="mt-6">
            <StatusToken status="building" label="In pilot development" />
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#demo" className="btn-base btn-solid">
              Request a demo
            </a>
            <a href="#see-it" className="btn-base btn-ghost">
              Explore the workflow
            </a>
          </div>
          <p className="hero-note">
            Ask for a demo on your course. Public sign-up isn’t open yet.
          </p>
        </div>
        <div className="hero-product">
          <CoursePreview />
        </div>
      </header>
      <Section eyebrow="The problem" className="launch-section">
        <div className="section-heading">
          <h2 className="display-lg">
            At 9:14 this morning, someone explained it better than the textbook
            does.
          </h2>
          <p>
            By lunch it existed in four students’ memories, and three of them
            wrote it down wrong. That is not a classroom problem — it is the
            shape of almost everything important that happens in an institution.
          </p>
        </div>
        <ThreeProblems />
      </Section>

      <Section
        id="see-it"
        eyebrow="One connected course"
        tone="cream"
        className="launch-section"
      >
        <div className="section-heading">
          <h2 className="display-lg">From syllabus to taught.</h2>
          <p>
            Start with your document. Leave with a class plan, a deck, and
            evidence of coverage.
          </p>
        </div>
        <SyllabusToDeck />
      </Section>
      <Section eyebrow="A useful view for everyone" className="launch-section">
        <div className="section-heading">
          <h2 className="display-lg">One course. Three perspectives.</h2>
          <p>
            Explore the sample workspace. Open a class, revise a topic, or check
            how teaching is progressing.
          </p>
        </div>
        <ProductWorkspace
          label="Minutes workspace"
          views={[
            {
              label: "Teachers",
              title: "Your semester, ready to teach.",
              description:
                "Open any week for the class deck and speaker notes.",
              content: <SemesterCalendar />,
            },
            {
              label: "Students",
              title: "Return to the class you missed.",
              description:
                "Notes, flashcards and answers connected to the lesson.",
              content: <StudentNotes />,
            },
            {
              label: "Departments",
              title: "See where teaching needs attention.",
              description:
                "Compare syllabus coverage with the plan. Open a course for the detail.",
              content: <HODDashboard />,
            },
          ]}
        />
      </Section>
      <Section
        id="demo"
        eyebrow="Try your own syllabus"
        tone="deep"
        className="launch-section"
      >
        <div className="waitlist-layout">
          <div>
            <h2 className="display-lg">
              Bring one course.
              <br />
              Judge the output.
            </h2>
            <p className="lead mt-5">
              We’ll walk through your teaching plan and class slides together.
              For colleges, departments and coaching institutes.
            </p>
            <p className="demo-expectation">
              Our team will reply, usually within a couple of days, to arrange
              the demo.
            </p>
          </div>
          <WaitlistForm
            heading="Request a Minutes demo"
            interest="Minutes demo"
            messageLabel="Your institution and course"
            messageHint="(optional)"
            submitLabel="Request a demo"
            successTitle="Your request is in."
            successBody="Our team will reply to arrange a demo, usually within a couple of days."
            footnote="Your details are used only to respond about Minutes."
          />
        </div>
      </Section>
      <Section eyebrow="Before you ask" className="launch-section">
        <div className="faq-layout">
          <h2 className="display-md">A few useful details.</h2>
          <div className="faq-list">
            <details>
              <summary>Can I use Minutes today?</summary>
              <p>
                Minutes is in pilot development. Request a demo on your course;
                the interactive screens here use illustrative sample data.
              </p>
            </details>
            <details>
              <summary>Where does the teaching material come from?</summary>
              <p>
                Your syllabus sets the topics. Minutes prepares a plan and
                teaching material for faculty to review. Coverage is assessed
                against lecture content, with the source available to check.
              </p>
            </details>
            <details>
              <summary>
                Does this replace faculty or guarantee accreditation?
              </summary>
              <p>
                No. Faculty review the material and lead the class. Teaching
                records can support internal reviews; suitability for NAAC or
                NBA evidence needs to be checked by your institution.
              </p>
            </details>
            <details>
              <summary>Do we need the wearable?</summary>
              <p>
                No. Minutes works with a phone or laptop microphone. The
                wearable is a separate hardware concept.
              </p>
            </details>
          </div>
        </div>
      </Section>
    </>
  );
}
