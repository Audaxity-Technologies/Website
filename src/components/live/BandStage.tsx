import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";
import { useOnScreen } from "./useOnScreen";
import "./band/band-viewer.css";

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
    <div className="band-viewport band-engineering-viewport band-engineering-poster">
      <img
        src="/brand/band-poster.png"
        alt="Proposed Audaxity wrist band with a shaped graphite enclosure, physical record control and adjustable strap."
        width="1200"
        height="800"
      />
      <span className="band-poster-caption">
        {loading
          ? "Preparing the interactive assembly…"
          : "Audaxity band / Engineering design study"}
      </span>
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
  const { ref, onScreen, intersecting } = useOnScreen<HTMLDivElement>(0.03);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [gate, setGate] = useState(true);
  const [accepted, setAccepted] = useState(false);
  const [shown, setShown] = useState(false);
  const [failed, setFailed] = useState(false);
  const fail = useCallback(() => setFailed(true), []);
  useEffect(() => {
    setSupported(webglAvailable());
    setGate(
      window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)")
        .matches,
    );
  }, []);
  const ready = supported === true && intersecting && (!gate || accepted);
  useEffect(() => {
    if (ready) setShown(true);
  }, [ready]);
  const fallback = (
    <>
      <Poster />
      <p className="band-fallback-note">
        3D is unavailable in this browser. The image shows the same proposed
        design.
      </p>
    </>
  );
  return (
    <div
      ref={ref}
      className={cn("band-stage band-engineering-stage", className)}
    >
      {failed ? (
        fallback
      ) : shown || ready ? (
        <ViewerBoundary fallback={fallback}>
          <Suspense fallback={<Poster loading />}>
            <BandViewer active={onScreen} onFailure={fail} />
          </Suspense>
        </ViewerBoundary>
      ) : (
        <>
          <Poster />
          <div className="band-poster-entry">
            <p>
              {supported === false
                ? "Static view / 3D is unavailable in this browser."
                : "Open the enclosure and inspect the components."}
            </p>
            {supported === true && (
              <button
                type="button"
                className="btn-base btn-solid"
                onClick={() => setAccepted(true)}
              >
                Explore the assembly in 3D
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
