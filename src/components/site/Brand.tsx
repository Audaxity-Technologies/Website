import { cn } from "@/lib/utils";

/**
 * The wordmark.
 *
 * The mark is a blue gradient, which sits oddly against a warm palette. A
 * recoloured copy keeps the original's lightness structure but swaps the hue
 * to the brand's burnt orange, so the logo belongs to the page rather than
 * floating on top of it.
 *
 * Both files ship and CSS picks between them, so there is no flash and no
 * client-side branch. The warm mark is currently used on the dark theme
 * only; switching the light theme over is one rule in experience.css.
 */
export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("brand", className)}>
      <img
        className="brand-mark brand-mark-cool"
        src="/brand/audaxity-mark.svg"
        alt=""
        width="44"
        height="36"
      />
      <img
        className="brand-mark brand-mark-warm"
        src="/brand/audaxity-mark-warm.svg"
        alt=""
        width="44"
        height="36"
      />
      <span>Audaxity</span>
    </span>
  );
}
