import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { trackSiteEvent } from "@/lib/site-analytics";

let lastPage = "";
export function SiteAnalytics() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  useEffect(() => {
    if (pathname.startsWith("/admin")) {
      lastPage = "";
      return;
    }
    const record = () => {
      if (document.visibilityState !== "visible" || lastPage === pathname)
        return;
      lastPage = pathname;
      trackSiteEvent("page_view");
    };
    record();
    document.addEventListener("visibilitychange", record);
    return () => document.removeEventListener("visibilitychange", record);
  }, [pathname]);
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor =
        event.target instanceof Element
          ? event.target.closest("a[href]")
          : null;
      if (!(anchor instanceof HTMLAnchorElement)) return;
      let action = "";
      const target = new URL(anchor.href);
      if (target.protocol === "mailto:") action = "email";
      else if (target.protocol === "tel:") action = "phone";
      else if (!["http:", "https:"].includes(target.protocol)) return;
      else if (target.origin !== location.origin) action = "external_link";
      else
        action =
          (
            {
              "/minutes": "open_minutes",
              "/products/ai-wearable": "open_wearable",
              "/contact": "open_contact",
              "/products": "open_products",
              "/trust": "open_trust",
            } as Record<string, string>
          )[target.pathname.replace(/\/$/, "")] || "";
      if (action) trackSiteEvent("cta_click", action);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
