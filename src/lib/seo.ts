/**
 * Link-preview metadata.
 *
 * Open Graph images have to be absolute URLs — LinkedIn and WhatsApp fetch
 * them from their own servers, where a relative path means nothing. The
 * cards live in public/og and are 1200x630.
 */

export const SITE_URL = "https://www.audaxity.in";

export function ogImage(
  name: "default" | "minutes" | "ai-wearable" = "default",
) {
  return [
    { property: "og:image", content: `${SITE_URL}/og/${name}.png` },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:image", content: `${SITE_URL}/og/${name}.png` },
    { name: "twitter:card", content: "summary_large_image" },
  ];
}
