import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import { Layers3, Maximize2, Minimize2, RotateCcw } from "lucide-react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { BandModel } from "./BandModel";
import { BAND_PARTS, type PartKey } from "./band-spec";
import { useReducedMotion } from "../useOnScreen";

const VIEWS = {
  hero: { direction: [7, 6, 11], label: "Overview" },
  front: { direction: [0, 0.8, 11], label: "Front" },
  top: { direction: [0, 11, 0.7], label: "Top" },
  side: { direction: [11, 1.8, 0.7], label: "Side" },
  under: { direction: [1, -7.5, 9], label: "Underside" },
} satisfies Record<
  string,
  { direction: [number, number, number]; label: string }
>;
type ViewKey = keyof typeof VIEWS;

/** Fit all eight corners, including their depth, rather than guessing a mobile zoom. */
function fittedCamera(
  direction: THREE.Vector3,
  explosion: number,
  aspect: number,
  fov: number,
) {
  const t = explosion * explosion * (3 - 2 * explosion);
  const target = new THREE.Vector3(
    0,
    THREE.MathUtils.lerp(-1.3, -0.2, t),
    THREE.MathUtils.lerp(0, 0.35, t),
  );
  const lower = new THREE.Vector3(-2.6, -4.4, -1.55).lerp(
    new THREE.Vector3(-4, -4.85, -2),
    t,
  );
  const upper = new THREE.Vector3(2.6, 0.8, 1.55).lerp(
    new THREE.Vector3(4, 4, 3.4),
    t,
  );
  const right = new THREE.Vector3(0, 1, 0).cross(direction).normalize();
  const up = direction.clone().cross(right).normalize();
  const tangentV = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const tangentH = tangentV * aspect;
  let distance = 5;
  const padding = explosion > 0.05 ? 1.13 : 1.12;
  for (const x of [lower.x, upper.x])
    for (const y of [lower.y, upper.y])
      for (const z of [lower.z, upper.z]) {
        const corner = new THREE.Vector3(x, y, z).sub(target);
        const depth = corner.dot(direction);
        distance = Math.max(
          distance,
          depth + (Math.abs(corner.dot(right)) * padding) / tangentH,
          depth + (Math.abs(corner.dot(up)) * padding) / tangentV,
        );
      }
  return {
    position: target.clone().addScaledVector(direction, distance),
    target,
  };
}

function CameraRig({
  view,
  explosion,
  reduced,
  controls,
  reset,
}: {
  view: ViewKey | null;
  explosion: number;
  reduced: boolean;
  controls: React.RefObject<OrbitControlsImpl | null>;
  reset: number;
}) {
  const { camera, size, invalidate } = useThree();
  const destination = useRef(new THREE.Vector3());
  const aim = useRef(new THREE.Vector3());
  const moving = useRef(false);
  const previous = useRef({
    explosion,
    aspect: size.width / size.height,
    reset,
  });
  useEffect(() => {
    const aspect = size.width / size.height;
    const structuralChange =
      previous.current.explosion !== explosion ||
      previous.current.aspect !== aspect ||
      previous.current.reset !== reset;
    previous.current = { explosion, aspect, reset };
    if (!view && !structuralChange) {
      moving.current = false;
      return;
    }
    const direction = view
      ? new THREE.Vector3(...VIEWS[view].direction).normalize()
      : camera.position
          .clone()
          .sub(controls.current?.target ?? new THREE.Vector3())
          .normalize();
    const fitted = fittedCamera(
      direction,
      explosion,
      aspect,
      (camera as THREE.PerspectiveCamera).fov,
    );
    destination.current.copy(fitted.position);
    aim.current.copy(fitted.target);
    if (reduced) {
      camera.position.copy(destination.current);
      controls.current?.target.copy(aim.current);
      controls.current?.update();
    } else moving.current = true;
    invalidate();
  }, [
    view,
    explosion,
    reduced,
    controls,
    camera,
    size.width,
    size.height,
    invalidate,
    reset,
  ]);
  useFrame((_, delta) => {
    if (!moving.current) return;
    const amount = 1 - Math.exp(-5.5 * Math.min(delta, 0.05));
    camera.position.lerp(destination.current, amount);
    controls.current?.target.lerp(aim.current, amount);
    controls.current?.update();
    if (
      camera.position.distanceTo(destination.current) < 0.005 &&
      (!controls.current ||
        controls.current.target.distanceTo(aim.current) < 0.005)
    ) {
      camera.position.copy(destination.current);
      controls.current?.target.copy(aim.current);
      controls.current?.update();
      moving.current = false;
    } else invalidate();
  });
  return null;
}

function ContextWatch({ onFailure }: { onFailure: () => void }) {
  const { gl } = useThree();
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.setAttribute(
      "aria-label",
      "Audaxity band assembly. Use the view, component and assembly controls to inspect it without dragging.",
    );
    canvas.setAttribute("role", "img");
    canvas.addEventListener("webglcontextlost", onFailure);
    return () => canvas.removeEventListener("webglcontextlost", onFailure);
  }, [gl, onFailure]);
  return null;
}
function SceneReady({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}

const STATUS = {
  specified: "Specified component",
  integration: "Integration choice",
  design: "Proposed mechanical design",
};

export default function BandViewer({
  active = true,
  onFailure,
}: {
  active?: boolean;
  onFailure: () => void;
}) {
  const [view, setView] = useState<ViewKey | null>("hero");
  const [explosion, setExplosion] = useState(0);
  const [recording, setRecording] = useState(true);
  const [selected, setSelected] = useState<PartKey | null>(null);
  const [hovered, setHovered] = useState<PartKey | null>(null);
  const [labels, setLabels] = useState(true);
  const [ready, setReady] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState("");
  const [reset, setReset] = useState(0);
  const markReady = useCallback(() => setReady(true), []);
  const controls = useRef<OrbitControlsImpl>(null);
  const studio = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const current = BAND_PARTS.find((p) => p.key === (hovered ?? selected));
  useEffect(() => {
    const update = () =>
      setFullscreen(document.fullscreenElement === studio.current);
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  function selectPart(key: PartKey) {
    setSelected(key);
    if (key !== "lid" && key !== "strap" && explosion < 0.85) setExplosion(1);
  }
  async function toggleFullscreen() {
    setFullscreenError("");
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await studio.current?.requestFullscreen();
    } catch {
      setFullscreenError("Fullscreen is unavailable in this browser.");
    }
  }
  const changeExplosion = (next: number) => {
    setExplosion(next);
    if (next > 0.05 && !selected) setSelected("controller");
  };
  return (
    <div ref={studio} className="band-engineering-studio">
      <div className="band-studio-topline">
        <div>
          <span className="band-studio-eyebrow">Audaxity band</span>
          <span className="band-studio-subtitle">
            Explore the proposed assembly
          </span>
        </div>
        <button
          type="button"
          className="band-icon-button"
          onClick={toggleFullscreen}
          aria-label={fullscreen ? "Exit fullscreen" : "Open viewer fullscreen"}
        >
          {fullscreen ? (
            <Minimize2 size={18} aria-hidden />
          ) : (
            <Maximize2 size={18} aria-hidden />
          )}
        </button>
      </div>
      <div
        className="band-viewport band-engineering-viewport"
        aria-label="Interactive engineering study of the proposed Audaxity wrist band"
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [11, 5, 15], fov: 34, near: 0.1, far: 150 }}
          gl={{ antialias: true, powerPreference: "low-power", alpha: true }}
          frameloop={active || fullscreen ? "demand" : "never"}
          onPointerMissed={() => setSelected(null)}
        >
          <ContextWatch onFailure={onFailure} />
          <Suspense fallback={null}>
            <ambientLight intensity={0.7} />
            <directionalLight position={[4, 8, 6]} intensity={2.8} />
            <directionalLight
              position={[-5, 3, -4]}
              intensity={1.6}
              color="#bed2f2"
            />
            <Environment resolution={128}>
              <Lightformer
                form="rect"
                intensity={2.5}
                position={[1, 6, 4]}
                scale={[8, 4, 1]}
                target={[0, -1, 0]}
              />
              <Lightformer
                form="rect"
                intensity={1.7}
                position={[-5, 2, 2]}
                scale={[2, 7, 1]}
                target={[0, -1, 0]}
              />
              <Lightformer
                form="rect"
                intensity={2.5}
                position={[2, 3, -6]}
                scale={[7, 2, 1]}
                target={[0, -1, 0]}
              />
            </Environment>
            <BandModel
              explosion={explosion}
              recording={recording}
              reduced={reduced}
              selected={selected}
              showLabels={labels && explosion > 0.12}
              onSelect={selectPart}
              onHover={setHovered}
            />
            <ContactShadows
              position={[0, -5.05, 0]}
              opacity={0.22}
              scale={20}
              blur={2.8}
              far={10}
              resolution={256}
              color="#3d4657"
            />
            <CameraRig
              view={view}
              explosion={explosion}
              reduced={reduced}
              controls={controls}
              reset={reset}
            />
            <OrbitControls
              ref={controls}
              enablePan={false}
              enableZoom
              zoomSpeed={0.65}
              enableDamping={view === null}
              dampingFactor={0.12}
              minDistance={6}
              maxDistance={90}
              minPolarAngle={0.08}
              maxPolarAngle={Math.PI - 0.08}
              onStart={() => setView(null)}
              makeDefault
            />
            <SceneReady onReady={markReady} />
          </Suspense>
        </Canvas>
        {!ready && (
          <div className="band-studio-loading">
            <img src="/brand/band-poster.png" alt="" />
            <span role="status">Preparing the assembly…</span>
          </div>
        )}
        <span className="band-studio-gesture">
          Drag to rotate <span aria-hidden> / </span> Pinch or scroll to zoom
        </span>
      </div>
      <div className="band-studio-dock">
        <div className="band-assembly-control">
          <button
            type="button"
            className="band-explode-button"
            aria-pressed={explosion > 0.5}
            onClick={() => changeExplosion(explosion > 0.5 ? 0 : 1)}
          >
            <Layers3 size={17} aria-hidden />
            {explosion > 0.5 ? "Assemble band" : "Explode assembly"}
          </button>
          <label className="band-assembly-slider">
            <span>Assembled</span>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={Math.round(explosion * 100)}
              onChange={(e) => changeExplosion(Number(e.target.value) / 100)}
              aria-label="Assembly separation"
              aria-valuetext={`${Math.round(explosion * 100)} percent exploded`}
            />
            <span>Exploded</span>
          </label>
        </div>
        <div className="band-view-options">
          <div
            role="group"
            aria-label="Model view"
            className="band-view-presets"
          >
            {Object.entries(VIEWS).map(([key, v]) => (
              <button
                type="button"
                key={key}
                onClick={() => {
                  setView(key as ViewKey);
                  setReset((n) => n + 1);
                }}
                aria-pressed={view === key}
              >
                {v.label}
              </button>
            ))}
          </div>
          <div className="band-secondary-options">
            <button
              type="button"
              aria-pressed={labels}
              onClick={() => setLabels((v) => !v)}
            >
              Part labels
            </button>
            <button
              type="button"
              aria-pressed={recording}
              onClick={() => setRecording((v) => !v)}
            >
              {recording ? "Indicator on" : "Indicator off"}
            </button>
            <button
              type="button"
              className="band-icon-button"
              onClick={() => {
                setView("hero");
                setReset((n) => n + 1);
              }}
              aria-label="Reset model view"
            >
              <RotateCcw size={16} aria-hidden />
            </button>
          </div>
        </div>
      </div>
      <div className="band-studio-components">
        <p className="band-components-label">Inside the band</p>
        <div
          className="band-component-list"
          role="group"
          aria-label="Explore assembly components"
        >
          {BAND_PARTS.map((p) => (
            <button
              type="button"
              key={p.key}
              onClick={() => selectPart(p.key)}
              aria-pressed={selected === p.key}
            >
              {p.shortLabel}
            </button>
          ))}
        </div>
      </div>
      <div className="band-component-detail" aria-live="polite">
        <div>
          <span className="band-component-status">
            {current
              ? STATUS[current.status]
              : "Source-informed packaging study"}
          </span>
          <h3>{current?.label ?? "A closer look at what makes it work."}</h3>
          <p>
            {current?.role ??
              "Select a component in the model or the list above to inspect its job in the assembly."}
          </p>
        </div>
        <div>
          {current ? (
            <>
              <p>{current.detail}</p>
              <a
                href={current.source}
                target="_blank"
                rel="noreferrer noopener"
              >
                View component reference
              </a>
            </>
          ) : (
            <p>
              The components come from the project brief. Board selection,
              enclosure geometry and their physical integration are proposed
              here and still need engineering validation.
            </p>
          )}
        </div>
      </div>
      {fullscreenError && (
        <p role="status" className="band-fullscreen-error">
          {fullscreenError}
        </p>
      )}
    </div>
  );
}
