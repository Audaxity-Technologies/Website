import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";
import { PageHeader } from "@/components/site/blocks";
import { ContactForm } from "@/components/site/ContactForm";
import { EMAIL, SOCIAL } from "@/lib/contact";

const title = "Contact — Audaxity Technologies";
const description =
  "Reach Audaxity Technologies about Minutes, the AI Wearable Band, higher-education partnerships, or the intelligence platform.";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

const DIRECT = [
  {
    label: "The founders",
    value: EMAIL.founders,
    href: `mailto:${EMAIL.founders}`,
  },
  {
    label: "General enquiries",
    value: EMAIL.general,
    href: `mailto:${EMAIL.general}`,
  },
  {
    label: "LinkedIn",
    value: "Audaxity Technologies",
    href: SOCIAL.linkedin,
  },
  {
    label: "GitHub",
    value: "Audaxity-Technologies",
    href: SOCIAL.github,
  },
];

function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Let’s talk about what you need."
        intro="Ask about a Minutes pilot, share a use for the wearable concept, or start a conversation about working together."
      />

      <section className="shell pb-28">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <Reveal>
            <ContactForm />
          </Reveal>

          <div>
            <Reveal delay={100}>
              <p className="tech-label">Direct</p>
            </Reveal>

            <ul className="mt-5 grid gap-px border border-border bg-border">
              {DIRECT.map((d, i) => (
                <Reveal
                  key={d.label}
                  delay={140 + i * 60}
                  as="li"
                  className="bg-background p-5"
                >
                  <p className="tech-label">{d.label}</p>
                  <a
                    href={d.href}
                    className="mt-2 block font-display text-base font-medium break-all transition-colors hover:text-signal"
                    {...(d.href.startsWith("http")
                      ? { target: "_blank", rel: "noreferrer noopener" }
                      : {})}
                  >
                    {d.value}
                  </a>
                </Reveal>
              ))}
            </ul>

            <Reveal delay={340}>
              <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
                Tell us who the product would help and what you want to do with
                it. A few lines of context are enough to get started.
              </p>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
