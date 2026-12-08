import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";
import { CTABand, PageHeader, Section } from "@/components/site/blocks";

const title =
  "Vision — The intelligence layer for human conversations | Audaxity";
const description =
  "Audaxity starts in higher education with Minutes and extends the same understanding-to-action pattern to research, organisations and other knowledge-heavy domains.";

export const Route = createFileRoute("/vision")({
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
  component: VisionPage,
});

const DOMAINS = [
  {
    tag: "Pilot development — Minutes",
    name: "Education",
    flow: "Lecture → concepts → course context → student & teacher outcomes",
    status: "current",
  },
  {
    tag: "Software prototype / hardware concept",
    name: "Personal capture",
    flow: "Conversation → memory → prepared action → your approval",
    status: "current",
  },
  {
    tag: "Exploration",
    name: "Organisations",
    flow: "Meetings → decisions → owners → workflows",
    status: "future",
  },
  {
    tag: "Exploration",
    name: "Research",
    flow: "Papers → concepts → connections → open questions",
    status: "future",
  },
  {
    tag: "Exploration",
    name: "Business",
    flow: "Communication → context → decisions → actions",
    status: "future",
  },
];

function VisionPage() {
  return (
    <>
      <PageHeader
        eyebrow="Vision"
        title="Start with a real need. Build from what we learn."
        intro="We’re starting with course knowledge and conversation capture. The longer-term ambition is to help people carry context from what they hear into the work they do."
      />

      <Section index="01" eyebrow="Where the pattern travels">
        <ul className="grid gap-px border border-border bg-border">
          {DOMAINS.map((d, i) => (
            <Reveal
              key={d.name}
              delay={i * 70}
              as="li"
              className="flex flex-col gap-3 bg-background p-6 md:flex-row md:items-center md:justify-between md:p-8"
            >
              <div className="flex flex-col gap-3">
                <span
                  className={
                    d.status === "current"
                      ? "tech-label text-signal"
                      : "tech-label"
                  }
                >
                  {d.tag}
                </span>
                <h3 className="font-display text-2xl font-medium">{d.name}</h3>
              </div>
              <p className="text-base text-muted-foreground md:max-w-md">
                {d.flow}
              </p>
            </Reveal>
          ))}
        </ul>
        <Reveal delay={120}>
          <p className="mt-6 max-w-2xl text-sm text-muted-foreground">
            Minutes and the wearable's software are being built today; the band
            itself is deferred. The other domains describe where the
            architecture can go — not products that exist.
          </p>
        </Reveal>
      </Section>

      <Section index="02" eyebrow="The long view">
        <Reveal>
          <blockquote className="display-lg max-w-4xl">
            “Keep the context close to the work.”
          </blockquote>
        </Reveal>
        <Reveal delay={120}>
          <p className="lead mt-8">
            A useful record should help people see what was said, understand
            what changed, and make a better next decision. That is the direction
            we want the products to grow in, with sources and human review kept
            in reach.
          </p>
        </Reveal>
      </Section>

      <CTABand
        title="We're building the first layer now."
        body="Minutes is where the thesis gets tested against real classrooms."
      />
    </>
  );
}
