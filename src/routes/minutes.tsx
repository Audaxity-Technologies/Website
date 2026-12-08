import { createFileRoute } from "@tanstack/react-router";
import { ogImage, SITE_URL } from "@/lib/seo";
import { Section } from "@/components/site/blocks";
import { ClassroomLive } from "@/components/live/ClassroomLive";
import { NoteStudio } from "@/components/live/NoteStudio";
import { SemesterCalendar } from "@/components/live/deck/SemesterCalendar";
import { StudentCourse } from "@/components/live/deck/StudentCourse";
import { ThreeProblems } from "@/components/live/deck/ThreeProblems";
import { HODDashboard } from "@/components/site/HODDashboard";
import { DeliveryTriage } from "@/components/site/DeliveryTriage";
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
      <header className="shell page-intro launch-classroom-hero">
        <div className="classroom-hero-copy">
          <div>
            <p className="section-label">Minutes / For colleges & coaching</p>
            <h1 className="hero-title">
              The class is over.
              <br />
              <span className="hero-emphasis">The class is still there.</span>
            </h1>
            <p className="brand-tagline hero-tagline">
              <span>The Universe Holds Every Word.</span>
              <span>Audaxity Holds Yours.</span>
            </p>
            <div className="mt-7">
              <StatusToken status="building" label="In pilot development" />
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#demo" className="btn-base btn-solid">
                Request a demo
              </a>
              <a href="#classroom" className="btn-base btn-ghost">
                See a class, after the class
              </a>
            </div>
            <p className="hero-note">
              Ask for a demo on your course. Public sign-up isn’t open yet.
            </p>
          </div>
          <ClassroomLive narrow />
        </div>

        <dl className="hero-audiences">
          <div>
            <dt>Students get</dt>
            <dd>
              the class back — a note that explains itself out loud and answers
              questions from the whole course.
            </dd>
          </div>
          <div>
            <dt>Teachers get</dt>
            <dd>
              a plan that fits the timetable, slides for every class, and the
              record of what was taught.
            </dd>
          </div>
          <div>
            <dt>Institutions get</dt>
            <dd>
              syllabus coverage measured against the plan, course by course,
              with the evidence attached.
            </dd>
          </div>
        </dl>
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
        id="classroom"
        eyebrow="A class, after the class"
        tone="cream"
        className="launch-section"
      >
        <div className="section-heading">
          <h2 className="display-lg">Not a transcript. The room, kept.</h2>
          <p>
            The lecture becomes a note with the diagram she drew, the words she
            defined and the line she said twice. Then press play: the note walks
            its own parts and explains them. Ask it anything from the course —
            and watch what it does when the course has no answer.
          </p>
        </div>
        <NoteStudio />
      </Section>

      <Section
        id="see-it"
        eyebrow="One connected course"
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
              title: "The course, from where you are standing.",
              description:
                "What you missed, one revision sheet, and what you actually know.",
              content: <StudentCourse />,
            },
            {
              label: "Departments",
              title: "See where teaching needs attention.",
              description:
                "Compare syllabus coverage with the plan. Open a course for the detail.",
              content: (
                <>
                  <DeliveryTriage />
                  <HODDashboard />
                </>
              ),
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
