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
/** The stage with nothing on it yet: the same backdrop, and one line or button. */
function Waiting({ children }: { children?: ReactNode }) {
  return (
    <div className="band-viewport band-engineering-viewport band-engineering-waiting">
      {children}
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
    <Waiting>
      <p className="band-fallback-note">3D is unavailable in this browser.</p>
    </Waiting>
  );
  return (
    <div
      ref={ref}
      className={cn("band-stage band-engineering-stage", className)}
    >
      {failed || supported === false ? (
        fallback
      ) : shown || ready ? (
        <ViewerBoundary fallback={fallback}>
          <Suspense
            fallback={
              <Waiting>
                <span className="band-poster-caption" role="status">
                  Preparing the 3D band…
                </span>
              </Waiting>
            }
          >
            <BandViewer active={onScreen} onFailure={fail} />
          </Suspense>
        </ViewerBoundary>
      ) : (
        <Waiting>
          {supported === true && gate && (
            <button
              type="button"
              className="btn-base btn-solid"
              onClick={() => setAccepted(true)}
            >
              Explore the band in 3D
            </button>
          )}
        </Waiting>
      )}
    </div>
  );
}
