import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { EMAIL, SOCIAL } from "@/lib/contact";
import { Reveal } from "./Reveal";
import { Brand } from "./Brand";

/**
 * Section background tone.
 *
 * Pages alternate these so the scroll has a rhythm instead of one unbroken
 * field of ivory. Every value comes from the existing palette — no new
 * colours, only the steps already defined in styles.css.
 */
export type Tone = "base" | "cream" | "paper" | "deep";

const TONE_CLASS: Record<Tone, string> = {
  base: "",
  cream: "surface-cream",
  paper: "surface-paper",
  deep: "surface-deep",
};

export function Section({
  id,
  index,
  eyebrow,
  children,
  className,
  bleed = false,
  tone = "base",
}: {
  id?: string;
  index?: string;
  eyebrow?: string;
  children: ReactNode;
  className?: string;
  bleed?: boolean;
  tone?: Tone;
}) {
  return (
    <section
      id={id}
      className={cn(
        "site-section rule-top py-16 md:py-24",
        TONE_CLASS[tone],
        className,
      )}
    >
      <div className={bleed ? "" : "shell"}>
        {eyebrow && (
          <Reveal className="mb-6 md:mb-8">
            <span className="section-label">{eyebrow}</span>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}

export function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: string;
}) {
  return (
    <header className="page-header shell pt-28 pb-12 md:pt-36 md:pb-16">
      <Reveal>
        <p className="section-label text-signal">{eyebrow}</p>
      </Reveal>
      <Reveal delay={80}>
        <h1 className="display-lg mt-6 max-w-4xl">{title}</h1>
      </Reveal>
      <Reveal delay={160}>
        <p className="lead mt-7 max-w-2xl">{intro}</p>
      </Reveal>
    </header>
  );
}

/** Horizontal (desktop) / vertical (mobile) pipeline diagram. */
export function Pipeline({
  stages,
}: {
  stages: { label: string; items: string[] }[];
}) {
  return (
    <ol className="grid gap-px overflow-hidden border border-border bg-border md:grid-cols-5">
      {stages.map((s, i) => (
        <li key={s.label} className="bg-background">
          <Reveal delay={i * 70} className="flex h-full flex-col p-6">
            <div className="flex items-center justify-between">
              <span className="tech-label">
                {String(i + 1).padStart(2, "0")}
              </span>
              {i < stages.length - 1 && (
                <span aria-hidden className="text-signal">
                  →
                </span>
              )}
            </div>
            <h3 className="mt-6 font-display text-lg font-medium">{s.label}</h3>
            <ul className="mt-4 space-y-1.5">
              {s.items.map((it) => (
                <li
                  key={it}
                  className="font-mono text-[0.7rem] tracking-wide text-muted-foreground"
                >
                  {it}
                </li>
              ))}
            </ul>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

export function StatementGrid({
  items,
}: {
  items: { title: string; body: string }[];
}) {
  return (
    <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it, i) => (
        <Reveal
          key={it.title}
          delay={i * 60}
          className="bg-background p-7 md:p-9"
        >
          <h3 className="font-display text-xl leading-snug font-medium">
            {it.title}
          </h3>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            {it.body}
          </p>
        </Reveal>
      ))}
    </div>
  );
}

export function CTABand({
  title,
  body,
  primary = { to: "/minutes", label: "Explore Minutes" },
  secondary = { to: "/contact", label: "Talk to us" },
}: {
  title: string;
  body: string;
  primary?: { to: string; label: string };
  secondary?: { to: string; label: string };
}) {
  return (
    <section className="rule-top py-20 md:py-28">
      <div className="shell">
        <Reveal className="cta-panel flex flex-col gap-8 border border-border bg-cream p-8 md:flex-row md:items-center md:justify-between md:p-12">
          <div>
            <h2 className="display-md max-w-xl">{title}</h2>
            <p className="lead mt-4 text-[1rem]">{body}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to={primary.to as never} className="btn-base btn-solid">
              {primary.label}
            </Link>
            <Link to={secondary.to as never} className="btn-base btn-ghost">
              {secondary.label}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  const cols = [
    {
      title: "Products",
      links: [
        { to: "/minutes", label: "Minutes" },
        { to: "/products/ai-wearable", label: "AI Wearable Band" },
        { to: "/platform", label: "Platform" },
      ],
    },
    {
      title: "Company",
      links: [
        { to: "/about", label: "About" },
        { to: "/vision", label: "Vision" },
      ],
    },
    {
      title: "More",
      links: [
        { to: "/trust", label: "Trust & recording" },
        { to: "/changelog", label: "Build log" },
        { to: "/contact", label: "Get in touch" },
        { to: "/privacy", label: "Privacy" },
        { to: "/terms", label: "Terms" },
      ],
    },
  ];

  return (
    <footer className="rule-top bg-cream">
      <div className="shell py-12 md:py-14">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,minmax(0,0.6fr))]">
          <div>
            <Link to="/" aria-label="Audaxity home">
              <Brand />
            </Link>
            <p className="brand-tagline footer-tagline">
              <span>The Universe Holds Every Word.</span>
              <span>Audaxity Holds Yours.</span>
            </p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="section-label">{c.title}</p>
              <ul className="mt-5 space-y-3">
                {c.links.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to as never}
                      className="text-sm text-muted-foreground transition-colors hover:text-signal"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Audaxity Technologies</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a
              href={`mailto:${EMAIL.founders}`}
              className="py-1 transition-colors hover:text-signal"
            >
              {EMAIL.founders}
            </a>
            <a
              href={SOCIAL.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              className="py-1 transition-colors hover:text-signal"
            >
              LinkedIn
            </a>
          </div>
        </div>
        {/* NVIDIA requires this line wherever its name or badge appears. */}
        <p className="mt-4 max-w-3xl text-xs leading-relaxed text-foreground/70">
          © 2026 NVIDIA and the NVIDIA logo are trademarks and/or registered
          trademarks of NVIDIA Corporation in the U.S. and other countries.
        </p>
      </div>
    </footer>
  );
}
