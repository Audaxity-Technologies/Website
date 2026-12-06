import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { useOnScreen } from "./useOnScreen";

const BandViewer = lazy(() => import("./band/BandViewer"));

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}
function Poster({ loading = false }: { loading?: boolean }) {
  return (
    <div className="band-viewport">
      <img
        src="/brand/band-poster.png"
        alt="The proposed Audaxity band: a graphite body, physical record button, visible indicator and curved adjustable wrist strap."
        width="900"
        height="650"
      />
      <span className="band-view-label">Industrial design study</span>
      {loading && (
        <span role="status" className="band-view-hint">
          Loading 3D…
        </span>
      )}
    </div>
  );
}
class ViewerBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export function BandStage({ className }: { className?: string }) {
  const { ref, onScreen, intersecting } = useOnScreen<HTMLDivElement>(0.05);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [gate, setGate] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const [shown, setShown] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setSupported(webglAvailable());
    setGate(
      window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)")
        .matches,
    );
  }, []);
  const ready = supported && intersecting && (!gate || accepted);
  useEffect(() => {
    if (ready) setShown(true);
  }, [ready]);
  const fallback = (
    <>
      <Poster />
      <p className="demo-caption">
        3D is unavailable in this browser. The image shows the same design
        study.
      </p>
    </>
  );
  return (
    <div ref={ref} className={cn("band-stage", className)}>
      {failed ? (
        fallback
      ) : shown || ready ? (
        <ViewerBoundary fallback={fallback}>
          <Suspense fallback={<Poster loading />}>
            <BandViewer active={onScreen} onFailure={() => setFailed(true)} />
          </Suspense>
        </ViewerBoundary>
      ) : (
        <>
          <Poster />
          <div className="border-t border-border px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {supported === false
                ? "Static view · 3D unavailable in this browser"
                : "Explore the body, controls and charging design."}
            </p>
            {supported !== false && (
              <button
                type="button"
                className="btn-base btn-ghost !px-4 !py-2"
                onClick={() => setAccepted(true)}
              >
                Explore in 3D
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
