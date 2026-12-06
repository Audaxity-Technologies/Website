import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, Section } from "@/components/site/blocks";
import { EMAIL } from "@/lib/contact";

const title = "Terms of use — Audaxity Technologies";
const description =
  "The terms for using the Audaxity website. No product is on sale here, and nothing on this site is a commitment to ship.";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: TermsPage,
});

const UPDATED = "6 December 2026";

function TermsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Terms"
        title="Terms of use."
        intro="These cover this website. They are short because this site sells nothing and gives you no account."
      />

      <Section eyebrow="The short version" tone="cream">
        <ul className="check-list">
          {[
            "This is a website about products that are still being built.",
            "Every interface you see here is a demonstration with sample data, not the product.",
            "Nothing here is an offer to sell, a price, or a promise of a date.",
            "Joining a waitlist reserves nothing.",
          ].map((t) => (
            <li key={t}>
              <span aria-hidden className="text-signal">
                →
              </span>
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="In detail">
        <div className="legal-body">
          <h2>Who these are with</h2>
          <p>
            Audaxity Technologies Private Limited, India. Using this site means
            you accept what is written here. If you do not, please stop using
            it.
          </p>

          <h2>What this site is</h2>
          <p>
            Information about two products in development: Minutes, and a
            wearable band concept. The screens shown are demonstrations built
            with sample data. They are not a live account, and signing in is not
            possible because there is nothing to sign in to yet.
          </p>

          <h2>What it is not</h2>
          <p>
            Nothing on this site is an offer to sell, a quotation, or a
            commitment to deliver anything by any date. Capabilities are
            labelled on each page as working, in development, proposed or
            deferred, and those labels are the accurate statement — not the
            headline above them. The band has no hardware prototype and is not
            available to buy.
          </p>

          <h2>Waitlists and enquiries</h2>
          <p>
            Joining a waitlist or asking for a demo creates no contract, costs
            nothing, and reserves no place, price or date. We may contact you
            about what you asked about. You can ask us to stop at any time, and
            we will. How we handle your details is in the{" "}
            <Link to="/privacy">privacy policy</Link>.
          </p>

          <h2>Accuracy</h2>
          <p>
            We try hard to keep this site honest about what exists, and we
            publish what changes in the <Link to="/changelog">build log</Link>,
            including the parts that are not finished. Even so, the site is
            provided as it is, and we do not guarantee it is complete or free of
            error. We are not liable for decisions made solely on the basis of a
            page here — if something matters to you, ask us and we will tell you
            plainly.
          </p>

          <h2>Our content</h2>
          <p>
            The text, design, diagrams and code of this site belong to Audaxity
            Technologies. The V-NEST mark belongs to V-NEST, VIT Chennai, and
            appears with their association acknowledged. You are welcome to
            quote or link to this site with attribution; please do not pass our
            material off as your own.
          </p>

          <h2>Links out</h2>
          <p>
            We link to places such as LinkedIn and GitHub. What happens on those
            sites is governed by their terms, not ours.
          </p>

          <h2>Law</h2>
          <p>
            These terms are governed by the laws of India, and the courts of
            Chennai, Tamil Nadu have jurisdiction.
          </p>

          <h2>Contact</h2>
          <p>
            Questions about any of this go to{" "}
            <a href={`mailto:${EMAIL.general}`}>{EMAIL.general}</a>.
          </p>

          <p className="legal-updated">Last updated: {UPDATED}</p>
        </div>
      </Section>
    </>
  );
}
