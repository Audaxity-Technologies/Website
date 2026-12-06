import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitWaitlist } from "@/lib/waitlist";

/**
 * One form, three jobs: the Minutes pilot waitlist, a Minutes demo or pilot
 * request, and the band waitlist.
 *
 * The `waitlist` table has four columns (name, email, interest, message), and
 * adding more would mean a migration nobody can run from here. So the extra
 * answers the playbook asks for — a phone number and who the band is for —
 * are written into `message` as labelled lines. They arrive readable, and the
 * schema is untouched.
 */

export type WaitlistFormProps = {
  heading: string;
  /** Written to the `interest` column when there is no intent picker. */
  interest: string;
  /** Shown as a required picker, and written to `interest` instead. */
  intents?: readonly string[];
  intentLabel?: string;
  messageLabel: string;
  messageHint?: string;
  submitLabel: string;
  sendingLabel?: string;
  successTitle: string;
  successBody: string;
  footnote: string;
  /** The band waitlist asks for these two; Minutes does not. */
  askPhone?: boolean;
  audienceLabel?: string;
  audiences?: readonly string[];
};

export function WaitlistForm({
  heading,
  interest,
  intents,
  intentLabel = "I'm interested in",
  messageLabel,
  messageHint,
  submitLabel,
  sendingLabel = "Sending…",
  successTitle,
  successBody,
  footnote,
  askPhone = false,
  audienceLabel,
  audiences,
}: WaitlistFormProps) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;

    const form = e.currentTarget;
    const data = new FormData(form);

    setState("sending");
    setError(null);

    // Fold the extra answers into the message body rather than losing them.
    const extras = [
      askPhone ? `Phone: ${String(data.get("phone") ?? "").trim()}` : "",
      audiences
        ? `Who it's for: ${String(data.get("audience") ?? "").trim()}`
        : "",
    ].filter((line) => line && !line.endsWith(": "));

    const note = String(data.get("message") ?? "").trim();

    const result = await submitWaitlist({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      interest: intents ? String(data.get("interest") ?? interest) : interest,
      message: [...extras, note].filter(Boolean).join("\n"),
    });

    if (result.ok) {
      form.reset();
      setState("sent");
    } else {
      setError(result.error);
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div className="form-panel">
        <div role="status">
          <CheckCircle2 size={30} aria-hidden className="text-signal mb-5" />
          <h3 className="display-md">{successTitle}</h3>
          <p className="mt-4 text-muted-foreground">{successBody}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="form-panel">
      <h3 className="text-2xl font-medium">{heading}</h3>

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

        {askPhone && (
          <label className="block text-sm font-medium">
            Phone{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={32}
              className="mt-2 w-full border border-border bg-background px-3 py-3"
            />
          </label>
        )}

        {intents && (
          <label className="block text-sm font-medium">
            {intentLabel}
            <select
              name="interest"
              required
              defaultValue={intents[0]}
              className="mt-2 w-full border border-border bg-background px-3 py-3"
            >
              {intents.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </label>
        )}

        {audiences && (
          <fieldset>
            <legend className="block text-sm font-medium">
              {audienceLabel ?? "Who is it for?"}
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {audiences.map((a, i) => (
                <label
                  key={a}
                  className="flex cursor-pointer items-center gap-2 border border-border px-3 py-2 text-sm"
                >
                  <input
                    type="radio"
                    name="audience"
                    value={a}
                    defaultChecked={i === 0}
                    className="accent-[var(--signal)]"
                  />
                  {a}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <label className="block text-sm font-medium">
          {messageLabel}{" "}
          {messageHint && (
            <span className="font-normal text-muted-foreground">
              {messageHint}
            </span>
          )}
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
          {state === "sending" ? sendingLabel : submitLabel}
        </button>

        <p className="text-xs text-muted-foreground">{footnote}</p>
      </form>
    </div>
  );
}
