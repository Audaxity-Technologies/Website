import { createFileRoute } from "@tanstack/react-router";
import {
  CTABand,
  PageHeader,
  Section,
  StatementGrid,
} from "@/components/site/blocks";
import { ArchitectureDiagram } from "@/components/live/ArchitectureDiagram";
import { PipelineFlow } from "@/components/live/PipelineFlow";

const title = "How it works — The Audaxity intelligence platform";
const description =
  "Follow a conversation from deliberate capture to structured knowledge, searchable memory and proposed actions that wait for your review.";
export const Route = createFileRoute("/platform")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: PlatformPage,
});
function PlatformPage() {
  return (
    <>
      <PageHeader
        eyebrow="How it works"
        title="Understand the conversation. Keep control of the next step."
        intro="Audaxity’s software connects what was said with what it means and what needs to happen. The same approach supports Minutes and the wearable software prototype."
      />
      <section className="shell pb-16">
        <h2 className="display-md mb-4">Follow the conversation through.</h2>
        <p className="mb-8 text-muted-foreground">
          Select a stage to see what it does and where development stands.
        </p>
        <PipelineFlow />
      </section>
      <Section eyebrow="A record you can check" tone="cream">
        <h2 className="display-lg max-w-2xl mb-10">
          The answer should come with its context.
        </h2>
        <StatementGrid
          items={[
            {
              title: "Keep the original words",
              body: "A decision or commitment stays connected to its source, so you can check what was actually said.",
            },
            {
              title: "Preserve what changed",
              body: "When conversations disagree, the memory keeps the conflict instead of silently replacing the earlier record.",
            },
            {
              title: "Review before acting",
              body: "The system proposes a next step with its reason and source. You decide whether it should happen.",
            },
          ]}
        />
      </Section>
      <Section eyebrow="For a closer look">
        <h2 className="display-md">One foundation behind the products.</h2>
        <p className="lead mt-5">
          Phone capture and file uploads feed the software today. The proposed
          band is another way to bring a conversation into the same system.
        </p>
        <details className="mt-8 rounded-md border border-border p-5">
          <summary className="font-medium">
            Explore the technical architecture
          </summary>
          <div className="mt-6">
            <ArchitectureDiagram />
          </div>
        </details>
      </Section>
      <CTABand
        title="See what it means in practice."
        body="Explore Minutes for higher education, or the band concept for everyday conversation capture."
        primary={{ to: "/minutes", label: "Explore Minutes" }}
        secondary={{ to: "/products/ai-wearable", label: "Explore the band" }}
      />
    </>
  );
}
