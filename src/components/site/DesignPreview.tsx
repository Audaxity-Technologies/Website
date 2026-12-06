import { useEffect, useState } from "react";

/** Local review control. The chosen direction persists across product pages. */
export function DesignPreview() {
  const [design, setDesign] = useState("original");
  useEffect(() => {
    setDesign(document.documentElement.dataset["design"] ?? "original");
  }, []);
  if (!import.meta.env.DEV) return null;

  function choose(next: string) {
    document.documentElement.dataset["design"] = next;
    try {
      localStorage.setItem("audaxity-design", next);
    } catch {
      /* Storage is optional. */
    }
    const url = new URL(window.location.href);
    url.searchParams.set("design", next);
    window.history.replaceState(window.history.state, "", url);
    setDesign(next);
  }
  return (
    <aside className="design-preview" aria-label="Compare visual directions">
      <span>Design preview</span>
      <div role="group" aria-label="Visual direction">
        <button
          type="button"
          aria-pressed={design === "original"}
          onClick={() => choose("original")}
        >
          Current warmth
        </button>
        <button
          type="button"
          aria-pressed={design === "blue"}
          onClick={() => choose("blue")}
        >
          Logo blue
        </button>
      </div>
    </aside>
  );
}
