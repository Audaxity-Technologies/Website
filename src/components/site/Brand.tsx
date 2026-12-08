import { cn } from "@/lib/utils";

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("brand", className)}>
      <img
        className="brand-mark"
        src="/brand/audaxity-mark.svg"
        alt=""
        width="44"
        height="36"
      />
      <span>Audaxity</span>
    </span>
  );
}
