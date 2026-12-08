import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase is ~250 KB of client JavaScript and is used by exactly one thing:
 * the waitlist insert. It is imported dynamically so it never lands in a route
 * chunk — the module is fetched the first time someone actually submits a form.
 */

let supabaseInstance: SupabaseClient | null = null;
let pending: Promise<SupabaseClient> | null = null;

export const getSupabase = (): Promise<SupabaseClient> => {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error("Supabase client can only be used on the client-side"),
    );
  }

  if (supabaseInstance) return Promise.resolve(supabaseInstance);
  if (pending) return pending;

  const supabaseUrl = import.meta.env["VITE_SUPABASE_URL"];
  const supabaseAnonKey = import.meta.env["VITE_SUPABASE_ANON_KEY"];

  if (
    !supabaseUrl ||
    !supabaseAnonKey ||
    supabaseUrl === "your_supabase_project_url"
  ) {
    return Promise.reject(
      new Error("Supabase environment variables are not configured"),
    );
  }

  pending = import("@supabase/supabase-js").then(({ createClient }) => {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
    return supabaseInstance;
  });

  return pending;
};
