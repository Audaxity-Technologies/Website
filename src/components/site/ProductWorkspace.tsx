import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

export type WorkspaceView = {
  label: string;
  title: string;
  description: string;
  content: ReactNode;
};

export function ProductWorkspace({
  label,
  views,
}: {
  label: string;
  views: WorkspaceView[];
}) {
  const [active, setActive] = useState(0);
  const id = useId();
  const view = views[active]!;
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next =
      event.key === "ArrowRight"
        ? (index + 1) % views.length
        : event.key === "ArrowLeft"
          ? (index + views.length - 1) % views.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? views.length - 1
              : undefined;
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }
  return (
    <div className="product-workspace">
      <div className="workspace-tabs" role="tablist" aria-label={label}>
        {views.map((item, i) => (
          <button
            key={item.label}
            id={`${id}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-${active}`}
        tabIndex={0}
      >
        <div className="workspace-intro">
          <h3>{view.title}</h3>
          <p>{view.description}</p>
        </div>
        <div key={active}>{view.content}</div>
      </div>
    </div>
  );
}
