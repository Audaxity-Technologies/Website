import { createFileRoute, Link } from "@tanstack/react-router";
import { CTABand, PageHeader, Section } from "@/components/site/blocks";
import { Recognition } from "@/components/site/Recognition";
import { GuidingPrinciples } from "@/components/site/GuidingPrinciples";
import { StatusToken } from "@/components/live/StatusToken";
import { EMAIL } from "@/lib/contact";

const title = "About Audaxity — Make the conversation useful";
const description =
  "Audaxity Technologies is building conversation intelligence: Minutes for higher education, and a wearable capture concept paired with software for memory and reviewed actions.";
export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: AboutPage,
});
function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Audaxity"
        title="The Universe Holds Every Word. Audaxity Holds Yours."
        intro="Audaxity Technologies is an early-stage company building software that understands spoken knowledge and connects it to something people can use."
      />
      <Section eyebrow="Why we’re building this" tone="cream">
        <div className="explanation-grid">
          <h2 className="display-lg">
            Too much context disappears when the conversation ends.
          </h2>
          <div className="space-y-5">
            <p className="lead">
              A teacher explains a difficult idea. A team agrees on the next
              step. Someone makes a promise. The useful detail is there, but
              turning it into a reliable record takes more work.
            </p>
            <p className="lead">
              We’re building tools to keep that context: what was said, what it
              connects to, and what needs someone’s attention. Human review
              remains part of the process.
            </p>
          </div>
        </div>
      </Section>
      {/*
        Buyers trust faces. There are no photographs yet, so this gives the
        names, the roles and a way to check the people out, rather than a
        placeholder avatar pretending to be one.
      */}
      <Section eyebrow="Who's building it">
        <div className="explanation-grid">
          <h2 className="display-lg">Two founders, one problem.</h2>
          <p className="lead">
            We met the problem before we had a product: a syllabus that never
            fits the timetable, and decisions that survive only in somebody's
            memory.
          </p>
        </div>

        <ul className="team-grid mt-10">
          {[
            {
              name: "Pulkit Taneja",
              role: "Co-founder · CEO",
              photo: "/team/pulkit-taneja.jpg",
              bio: "Works on the product and the people it is for: teachers, departments and the first colleges we pilot with.",
              href: "https://www.linkedin.com/in/pulkit-taneja-627437366/",
              email: EMAIL.pulkit,
            },
            {
              name: "Manan Dudeja",
              role: "Co-founder · CTO",
              photo: "/team/manan-dudeja.jpg",
              bio: "Builds what sits underneath both products: recording, understanding, memory, and the approval step before anything happens.",
              href: "https://linkedin.com/in/dudejamanan",
              email: EMAIL.manan,
            },
          ].map((f) => (
            <li key={f.name} className="team-card">
              <img
                className="team-photo"
                src={f.photo}
                alt={`${f.name}, ${f.role.replace("·", "and")}`}
                width="96"
                height="96"
                loading="lazy"
                decoding="async"
              />
              <div>
                <p className="section-label">{f.role}</p>
                <h3>{f.name}</h3>
                <p className="text-muted-foreground">{f.bio}</p>
                <a
                  href={`mailto:${f.email}`}
                  className="mt-4 block w-fit max-w-full break-all text-foreground underline-offset-4 hover:underline"
                >
                  {f.email}
                </a>
                <a
                  href={f.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-2 inline-block text-signal underline underline-offset-4"
                >
                  Connect on LinkedIn
                </a>
              </div>
            </li>
          ))}
        </ul>

        {/*
          The V-NEST mark ships as a transparent alpha mask rather than the
          original navy-on-white JPEG, so CSS paints it in the current text
          colour and it works on ivory and on near-black from one file.
        */}
        <div className="mt-10">
          <Recognition />
        </div>
        <p className="mt-6 max-w-2xl text-muted-foreground">
          Audaxity Technologies is a member of the NVIDIA Inception program.
        </p>
      </Section>

      <Section eyebrow="How we work">
        <h2 className="display-md mb-10">
          The principles behind the products.
        </h2>
        <GuidingPrinciples />
      </Section>
      <Section eyebrow="Our focus today" tone="cream">
        <div className="build-status">
          <div>
            <StatusToken status="building" label="Pilot development" />
            <h3>Minutes, starting in higher education.</h3>
            <p className="text-muted-foreground">
              Starting in one place keeps the job clear: help teachers plan and
              teach, and help students revise.
            </p>
            <Link
              to="/minutes"
              className="mt-5 inline-block text-signal underline underline-offset-4"
            >
              Explore Minutes
            </Link>
          </div>
          <div>
            <StatusToken status="proposed" label="Hardware concept" />
            <h3>A new way to capture a conversation.</h3>
            <p className="text-muted-foreground">
              The band explores a wrist-worn input for the same intelligence
              software. Its phone-based software prototype comes first; hardware
              development is deferred.
            </p>
            <Link
              to="/products/ai-wearable"
              className="mt-5 inline-block text-signal underline underline-offset-4"
            >
              Explore the band concept
            </Link>
          </div>
        </div>
        <p className="mt-10 max-w-2xl text-muted-foreground">
          We publish development progress as it happens. There is no fixed
          public launch date or hardware release schedule.
        </p>
      </Section>
      <CTABand
        title="Build with real needs in mind."
        body="We want to hear from people who teach, learn and work through conversations. Tell us where the context gets lost."
        primary={{ to: "/contact", label: "Get in touch" }}
        secondary={{ to: "/vision", label: "Our longer view" }}
      />
    </>
  );
}
