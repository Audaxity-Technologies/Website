import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Load the SDK only when a visitor submits a form or opens the admin area.
 * Public page analytics use a small, write-only HTTP endpoint instead.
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

  pending = import("@supabase/supabase-js")
    .then(({ createClient }) => {
      supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
      return supabaseInstance;
    })
    .catch((error: unknown) => {
      pending = null;
      throw error;
    });

  return pending;
};
