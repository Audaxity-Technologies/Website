import { getSupabase } from "./supabase";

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
 * Both the Minutes waitlist and the contact form land in the same `waitlist`
 * table; `interest` is what distinguishes them. Keeping one function means the
 * duplicate-email handling and the error copy stay identical everywhere.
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
      // 23505 is Postgres' unique-violation code — this email is already in.
      if (error.code === "23505") {
        return { ok: false, error: "You're already on the list." };
      }

      console.error("Supabase error:", error);

      return {
        ok: false,
        error:
          "We couldn’t save your message. Try again or email audaxitytechnologies@gmail.com.",
      };
    }

    return { ok: true };
  } catch (err) {
    console.error("Form submission error:", err);

    return {
      ok: false,
      error:
        "We couldn’t connect. Try again or email audaxitytechnologies@gmail.com.",
    };
  }
}
