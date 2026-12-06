import { createFileRoute } from "@tanstack/react-router";
import { Reveal } from "@/components/site/Reveal";
import { CTABand, PageHeader, Section } from "@/components/site/blocks";
import { StatusToken, type Status } from "@/components/live/StatusToken";

const title = "Build log — Audaxity";
const description =
  "Development notes from Audaxity: what the prototype can do, what is in progress, and what has been deferred.";

export const Route = createFileRoute("/changelog")({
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
  component: ChangelogPage,
});

/**
 * The build log.
 *
 * Entries describe work that has actually happened. A deferral is an entry
 * too — a decision not to build something is as real as a release, and
 * recording it is what stops a roadmap turning into a promise.
 */
const ENTRIES: {
  date: string;
  title: string;
  status: Status;
  statusLabel?: string;
  body: string;
  items?: string[];
}[] = [
  {
    date: "November 2026",
    title: "Memory you can question across days",
    status: "working",
    body: "Facts now carry both when they were true and when we learned them, so the record can be read as of a given day, and what changed between two days can be listed.",
    items: [
      "Bi-temporal facts with an as-of query",
      "A change log across the whole record",
      "Person identity with aliases and merging",
      "Utterance-level index for pinpointing a quote",
    ],
  },
  {
    date: "November 2026",
    title: "The band is deferred, on purpose",
    status: "deferred",
    statusLabel: "Deferred",
    body: "Firmware work was postponed so the software could be finished first. The ingest contract already treats the band as one client among three, so nothing has to be rebuilt when it arrives. Audio over Bluetooth remains a research question rather than a plan.",
  },
  {
    date: "November 2026",
    title: "Approval became the only door",
    status: "working",
    body: "Actions are proposed with a reason and a source and sit pending until a person approves, edits or rejects them. Approval is the single transition into execution, and execution runs exactly once.",
  },
  {
    date: "November 2026",
    title: "Extraction pinned to be repeatable",
    status: "working",
    body: "Extraction settings were adjusted after inconsistent evaluation results. Ongoing checks compare the outputs from the same sample conversations to track repeatability.",
  },
  {
    date: "November 2026",
    title: "End-to-end on a real phone",
    status: "working",
    body: "A recording made on a handset went the whole way through — segmented upload, transcription, extraction, tasks and proposed actions — with quotes attached and relative dates resolved correctly.",
  },
  {
    date: "In progress",
    title: "Speaker recognition",
    status: "building",
    statusLabel: "Not working yet",
    body: "Enrolment, verification and deletion are built and tested, but the driver behind them is a placeholder rather than a model. Until that changes, a commitment the system cannot attribute is left unattributed instead of being filed against you.",
  },
  {
    date: "In progress",
    title: "Calendar and mail execution",
    status: "building",
    statusLabel: "Gated, not live",
    body: "The code is written, idempotent and behind the approval gate. It has not been run against a live account, and mail access is off by default.",
  },
];

function ChangelogPage() {
  return (
    <>
      <PageHeader
        eyebrow="Build log"
        title="Progress, decisions and what’s still ahead."
        intro="Notes from developing the software prototype and planning the band. These are development milestones, rather than public product releases."
      />

      <Section index="01" eyebrow="Recent">
        <ol className="grid gap-px border border-border bg-border">
          {ENTRIES.map((e, i) => (
            <Reveal
              key={e.title}
              delay={i * 50}
              as="li"
              className="bg-background p-6 md:p-9"
            >
              <div className="grid gap-5 md:grid-cols-[10rem_1fr] md:gap-10">
                <div>
                  <p className="tech-label">{e.date}</p>
                  <StatusToken
                    status={e.status}
                    label={e.statusLabel}
                    className="mt-3"
                  />
                </div>

                <div>
                  <h2 className="font-display text-xl font-medium md:text-2xl">
                    {e.title}
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {e.body}
                  </p>

                  {e.items && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {e.items.map((it) => (
                        <li
                          key={it}
                          className="border border-border px-2.5 py-1 font-mono text-[0.625rem] tracking-wide text-muted-foreground"
                        >
                          {it}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </ol>
      </Section>

      <CTABand
        title="Want the detail?"
        body="We share progress directly with people working on the same problems."
        primary={{ to: "/contact", label: "Get in touch" }}
        secondary={{ to: "/trust", label: "Recording and consent" }}
      />
    </>
  );
}
