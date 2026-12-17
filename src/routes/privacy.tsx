import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader, Section } from "@/components/site/blocks";
import { EMAIL } from "@/lib/contact";

const title = "Privacy policy — Audaxity Technologies";
const description =
  "What Audaxity collects when you use this website or write to us, why, how long we keep it, and how to have it deleted.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: PrivacyPage,
});

const UPDATED = "16 December 2026";

function PrivacyPage() {
  return (
    <>
      <PageHeader
        eyebrow="Privacy"
        title="What we collect, and what we don't."
        intro="This covers this website and the forms on it. It is written to be read, not to protect us."
      />

      <Section eyebrow="The short version" tone="cream">
        <ul className="check-list">
          {[
            "We collect the details you submit in forms and basic website activity to understand which pages are useful.",
            "There is no advertising, no tracking pixel and no third-party analytics on this website.",
            "We use your details to reply to you. We do not sell or share them.",
            "Ask us to delete your details and we will, within 30 days.",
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
          <h2>Who we are</h2>
          <p>
            Audaxity Technologies Private Limited, an early-stage company
            incubated at V-NEST, VIT Chennai, India. For anything in this
            policy, write to{" "}
            <a href={`mailto:${EMAIL.general}`}>{EMAIL.general}</a>.
          </p>

          <h2>What we collect</h2>
          <p>
            The forms on this site ask for a name and an email address, and
            depending on the form a phone number, your institution, what you are
            interested in, and a message.
          </p>
          <p>
            We also count public page views, selected link clicks, successful
            form submissions and form issues. These activity records contain the
            page path, referring website’s domain, broad device category and a
            random browser-tab session identifier and a random browser visitor
            identifier. We do not include form contents, email addresses, full
            referring URLs or URL query strings in these records. We honour your
            browser’s Do Not Track setting. The session identifier is kept in
            session storage. The visitor identifier is kept in local storage for
            up to 90 days to recognise returning browsers; clearing site data
            resets it. Neither follows you across websites.
          </p>
          <p>
            Our hosting provider processes ordinary web request data, such as
            your IP address, in order to serve the page and defend against
            abuse. We do not combine that with anything you submit.
          </p>

          <h2>What we do not do</h2>
          <p>
            This site carries no advertising network, no social or marketing
            pixel, and no third-party analytics. We do not set cookies for
            tracking. Our basic activity counts are stored in our own database.
            The site stores your theme choice in your own browser, which never
            leaves your device and is not personal data.
          </p>

          <h2>Why we hold it</h2>
          <p>
            To reply to you, to talk to you about a demo or a pilot, and to let
            you know when something you asked about is ready. Website activity
            helps us understand which pages people use and whether forms work.
            We do not sell your details, and we do not share them with anyone
            for their own purposes.
          </p>

          <h2>Where it goes</h2>
          <p>
            Form submissions and basic activity records are stored with
            Supabase, our database provider, which processes the data on our
            behalf under its own terms. Email you send us sits in our mail
            provider's systems. Both may store data outside India.
          </p>

          <h2>How long we keep it</h2>
          <p>
            Until it is no longer useful for the reason you gave it, or until
            you ask us to remove it. If you join a waitlist and we never launch,
            we will delete the list rather than keep it.
          </p>

          <h2>Your choices</h2>
          <p>
            You can ask what we hold about you, ask us to correct it, or ask us
            to delete it. Write to{" "}
            <a href={`mailto:${EMAIL.general}`}>{EMAIL.general}</a> and we will
            act within 30 days. You do not need to give a reason, and asking
            costs you nothing.
          </p>

          <h2>Recordings</h2>
          <p>
            This website does not record anything. Our products do, and how that
            works is a separate question we answer on the{" "}
            <Link to="/trust">trust page</Link> — including what is built today
            and what is not.
          </p>

          <h2>Children</h2>
          <p>
            This site is aimed at institutions and adults. We do not knowingly
            collect details from anyone under 18. If you believe we have, tell
            us and we will delete them.
          </p>

          <h2>Changes</h2>
          <p>
            If this policy changes in a way that matters, we will say so here
            and change the date below rather than quietly editing it.
          </p>

          <p className="legal-updated">Last updated: {UPDATED}</p>
        </div>
      </Section>
    </>
  );
}
