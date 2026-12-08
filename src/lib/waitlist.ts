import { getSupabase } from "./supabase";
import { EMAIL } from "./contact";

export type WaitlistEntry = {
  name: string;
  email: string;
  interest: string;
  message?: string | null;
};

export type SubmitResult = { ok: true } | { ok: false; error: string };

/**
 * Single write path for every form on the site.
 *
 * Minutes, wearable and contact submissions share the `waitlist` table.
 * `interest` distinguishes each request, so one email can sign up for both
 * products. Duplicate handling and error copy stay consistent across forms.
 */
export async function submitWaitlist(
  entry: WaitlistEntry,
): Promise<SubmitResult> {
  entry = {
    ...entry,
    name: entry.name.trim(),
    email: entry.email.trim().toLowerCase(),
    interest: entry.interest.trim(),
    message: entry.message?.trim() || null,
  };
  if (!entry.name || !entry.email || !entry.interest) {
    return { ok: false, error: "Please fill in all required fields." };
  }

  try {
    const supabase = await getSupabase();

    const { error } = await supabase.from("waitlist").insert({
      name: entry.name,
      email: entry.email,
      interest: entry.interest,
      message: entry.message || null,
    });

    if (error) {
      // The same email may sign up once for each interest.
      if (error.code === "23505") {
        return {
          ok: false,
          error: "We already have your request for this. Thank you!",
        };
      }

      console.error("Supabase error:", error);

      return {
        ok: false,
        error: `We couldn’t save your message. Try again or email ${EMAIL.general}.`,
      };
    }

    return { ok: true };
  } catch (err) {
    console.error("Form submission error:", err);

    return {
      ok: false,
      error: `We couldn’t connect. Try again or email ${EMAIL.general}.`,
    };
  }
}
