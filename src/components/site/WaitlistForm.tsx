import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitWaitlist } from "@/lib/waitlist";

export function WaitlistForm() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    setState("sending");
    setError(null);
    const result = await submitWaitlist({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      interest: "Minutes pilot",
      message: String(data.get("message") ?? ""),
    });
    if (result.ok) {
      form.reset();
      setState("sent");
    } else {
      setError(result.error);
      setState("idle");
    }
  }
  return (
    <div className="form-panel">
      {state === "sent" ? (
        <div role="status">
          <CheckCircle2 size={30} aria-hidden className="text-signal mb-5" />
          <h3 className="display-md">You’re on the Minutes list.</h3>
          <p className="mt-4 text-muted-foreground">
            We’ve received your interest. We’ll be in touch with progress and
            pilot opportunities.
          </p>
        </div>
      ) : (
        <>
          <h3 className="text-2xl font-medium">Join the pilot waitlist</h3>
          <form
            onSubmit={submit}
            className="mt-6 space-y-5"
            aria-busy={state === "sending"}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Name
                <input
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={120}
                  className="mt-2 w-full border border-border bg-background px-3 py-3"
                />
              </label>
              <label className="block text-sm font-medium">
                Email
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  className="mt-2 w-full border border-border bg-background px-3 py-3"
                />
              </label>
            </div>
            <label className="block text-sm font-medium">
              Your institution and what you need{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
              <textarea
                name="message"
                rows={3}
                maxLength={3000}
                className="mt-2 w-full border border-border bg-background px-3 py-3"
              />
            </label>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={state === "sending"}
              className="btn-base btn-solid disabled:opacity-60"
            >
              {state === "sending" ? "Joining…" : "Join the waitlist"}
            </button>
            <p className="text-xs text-muted-foreground">
              Your details help us respond about Minutes and pilot availability.
            </p>
          </form>
        </>
      )}
    </div>
  );
}
