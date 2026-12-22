import { useState, type CSSProperties } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ogImage, SITE_URL } from "@/lib/seo";
import { Section } from "@/components/site/blocks";
import { BandStage } from "@/components/live/BandStage";
import { SoonStage } from "@/components/live/wearable/SoonStage";
import { Moments } from "@/components/live/wearable/Moments";
import { Threads } from "@/components/live/wearable/Threads";
import { PhoneStory } from "@/components/live/wearable/PhoneStory";
import { LiveTalk } from "@/components/live/wearable/LiveTalk";
import { SoonSignup, type Kept } from "@/components/live/wearable/SoonSignup";

const title = "AI Wearable — Remember nothing. Miss nothing. | Audaxity";
const description =
  "A band that listens to your day, keeps every promise and plan, and gets the next step ready for you. Coming soon — get notified at launch.";

export const Route = createFileRoute("/products/ai-wearable")({
  head: () => ({
    links: [{ rel: "canonical", href: `${SITE_URL}/products/ai-wearable` }],
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      ...ogImage("ai-wearable"),
    ],
  }),
  component: WearablePage,
});

const YOURS = [
  {
    title: "Nothing happens without your yes.",
    line: "It gets everything ready. You approve with one tap.",
  },
  {
    title: "Secrets stay unsaid.",
    line: "Passwords, OTPs and card numbers spoken aloud are hidden.",
  },
  {
    title: "Delete anything, any time.",
    line: "One conversation or all of it.",
  },
] as const;

function WearablePage() {
  // One sign-up, shown twice: once it goes through, both places know.
  const [kept, setKept] = useState<Kept | null>(null);

  return (
    <div className="soon-page" data-kept={kept !== null}>
      <header className="shell soon-hero">
        <div className="soon-copy">
          <p className="soon-eyebrow">Coming soon</p>
          <h1
            className="hero-title"
            aria-label="Remember nothing. Miss nothing."
          >
            <span className="soon-fading" aria-hidden>
              {"Remember nothing.".split("").map((ch, i) => (
                <span key={i} style={{ "--i": i } as CSSProperties}>
                  {ch === " " ? "\u00a0" : ch}
                </span>
              ))}
            </span>
            <span className="soon-kept" aria-hidden>
              Miss nothing.
            </span>
          </h1>
          <p className="lead">
            Wear it and live your day. It listens, keeps every promise and plan,
            and gets the next step ready.
          </p>
          <SoonSignup id="waitlist" kept={kept} onKept={setKept} />
        </div>

        <SoonStage />
      </header>

      <Section id="the-band" className="launch-section">
        <div className="section-heading">
          <h2 className="display-lg">
            Less on your wrist.
            <br />
            More in your control.
          </h2>
          <p>
            A physical record button, a visible recording light and an
            adjustable strap. The interface stays on your phone.
          </p>
        </div>
        <BandStage />
      </Section>

      <Section id="one-talk" tone="cream" className="launch-section">
        <h2 className="display-lg soon-h2">Say it once.</h2>
        <PhoneStory />
      </Section>

      <Section id="what-it-does" className="launch-section">
        <h2 className="display-lg soon-h2">Wherever the day takes you.</h2>
        <Moments />
      </Section>

      <Section id="live" tone="cream" className="launch-section">
        <h2 className="display-lg soon-h2">Then just ask.</h2>
        <LiveTalk />
      </Section>

      <Section id="wearable-workflow" className="launch-section">
        <h2 className="display-lg soon-h2">The conversation stays useful.</h2>
        <Threads />
      </Section>

      <Section tone="cream" className="launch-section">
        <ul className="soon-yours">
          {YOURS.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.line}</p>
            </li>
          ))}
        </ul>
      </Section>

      <section className="soon-close">
        <div className="shell">
          <h2>
            Stop remembering.
            <br />
            Start living.
          </h2>
          <SoonSignup kept={kept} onKept={setKept} />
        </div>
      </section>
    </div>
  );
}
