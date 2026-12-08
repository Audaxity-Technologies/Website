import { useRef, useState } from "react";
import { submitWaitlist } from "@/lib/waitlist";
import { SubmissionPanel } from "./SubmissionPanel";

/**
 * The contact form.
 *
 * Writes through the same path as the Minutes waitlist — one table, one error
 * vocabulary — with `interest` recording why someone got in touch. The page
 * previously offered three mailto links and no form.
 */

const INTERESTS = [
  "Minutes for my institution",
  "The AI Wearable",
  "Partnership",
  "Press / media",
  "Careers",
  "Something else",
];

export function ContactForm({ className }: { className?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (state !== "idle") return;

    const form = e.currentTarget;
    const data = new FormData(form);

    setState("sending");
    setError(null);

    const result = await submitWaitlist({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      interest: String(data.get("interest") ?? ""),
      message: String(data.get("message") ?? ""),
    });

    if (result.ok) {
      setState("sent");
    } else {
      setError(result.error);
      setState("idle");
    }
  };

  return (
    <SubmissionPanel
      className={className}
      submitted={state === "sent"}
      confirmation={
        <>
          <p className="tech-label text-signal">Received</p>
          <h2 className="display-md mt-4">Your message is with us.</h2>
          <p className="mt-4 max-w-md text-sm text-muted-foreground">
            Our team will read your message and reply, usually within a couple
            of days.
          </p>
          <button
            type="button"
            onClick={() => {
              formRef.current?.reset();
              setState("idle");
            }}
            className="btn-base btn-ghost mt-6 !px-4 !py-2 text-[0.8rem]"
          >
            Send another
          </button>
        </>
      }
    >
      <form ref={formRef} onSubmit={onSubmit} aria-busy={state === "sending"}>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="tech-label">Name</span>
            <input
              name="name"
              type="text"
              required
              maxLength={120}
              autoComplete="name"
              className="mt-2 w-full border border-border bg-background px-3 py-2.5 text-sm transition-colors outline-none focus:border-signal"
            />
          </label>

          <label className="block">
            <span className="tech-label">Email</span>
            <input
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              className="mt-2 w-full border border-border bg-background px-3 py-2.5 text-sm transition-colors outline-none focus:border-signal"
            />
          </label>
        </div>

        <label className="mt-5 block">
          <span className="tech-label">What about</span>
          <select
            name="interest"
            required
            defaultValue=""
            className="mt-2 w-full border border-border bg-background px-3 py-2.5 text-sm transition-colors outline-none focus:border-signal"
          >
            <option value="" disabled>
              Select one
            </option>
            {INTERESTS.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </label>

        <label className="mt-5 block">
          <span className="tech-label">Message</span>
          <textarea
            name="message"
            rows={5}
            required
            maxLength={4000}
            className="mt-2 w-full resize-y border border-border bg-background px-3 py-2.5 text-sm transition-colors outline-none focus:border-signal"
            placeholder="What are you trying to make sense of?"
          />
        </label>

        {error && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={state === "sending"}
          className="btn-base btn-solid mt-6 disabled:opacity-60"
        >
          {state === "sending" ? "Sending…" : "Send message"}
        </button>
        <p className="mt-4 text-xs text-muted-foreground">
          We use these details to respond to your enquiry.
        </p>
      </form>
    </SubmissionPanel>
  );
}
