export type SiteEvent =
  "page_view" | "cta_click" | "form_submit" | "form_error";

const paths = new Set([
  "/",
  "/minutes",
  "/products",
  "/products/ai-wearable",
  "/platform",
  "/about",
  "/vision",
  "/trust",
  "/contact",
  "/privacy",
  "/terms",
  "/changelog",
]);
let memorySession: string | undefined;
let memoryVisitor: string | undefined;

/** Minimal first-party counts: no query strings, message contents or personal identifiers. */
export function trackSiteEvent(event: SiteEvent, action = ""): void {
  if (typeof window === "undefined" || navigator.doNotTrack === "1") return;
  const path = location.pathname.replace(/\/$/, "") || "/";
  if (
    !paths.has(path) ||
    /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)
  )
    return;
  const url = import.meta.env["VITE_SUPABASE_URL"];
  const key = import.meta.env["VITE_SUPABASE_ANON_KEY"];
  if (!url || !key || !crypto.randomUUID) return;
  try {
    let session = memorySession;
    if (!session) {
      try {
        session =
          sessionStorage.getItem("audaxity_visit") || crypto.randomUUID();
        sessionStorage.setItem("audaxity_visit", session);
      } catch {
        session = crypto.randomUUID();
      }
      memorySession = session;
    }
    let referrer = "";
    let visitor = memoryVisitor;
    if (!visitor) {
      visitor = crypto.randomUUID();
      try {
        const saved = JSON.parse(
          localStorage.getItem("audaxity_visitor") || "null",
        ) as { id?: string; expires?: number } | null;
        if (
          saved?.id &&
          /^[0-9a-f-]{36}$/i.test(saved.id) &&
          (saved.expires || 0) > Date.now()
        )
          visitor = saved.id;
        else
          localStorage.setItem(
            "audaxity_visitor",
            JSON.stringify({
              id: visitor,
              expires: Date.now() + 90 * 86400000,
            }),
          );
      } catch {
        /* A temporary identifier is sufficient when storage is blocked. */
      }
      memoryVisitor = visitor;
    }
    if (document.referrer) {
      const host = new URL(document.referrer).hostname;
      if (host !== location.hostname) referrer = host;
    }
    const device = matchMedia("(pointer: coarse)").matches
      ? innerWidth < 768
        ? "mobile"
        : "tablet"
      : "desktop";
    void fetch(`${url}/rest/v1/rpc/record_site_visit_event`, {
      method: "POST",
      keepalive: true,
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_session_id: session,
        p_visitor_id: visitor,
        p_event_name: event,
        p_path: path,
        p_action: action,
        p_referrer: referrer,
        p_device: device,
      }),
    }).catch(() => undefined);
  } catch {
    /* Measurement must never interrupt the site. */
  }
}
