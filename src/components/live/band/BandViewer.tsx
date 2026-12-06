import { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { BandModel, type PartKey } from "./BandModel";
import { useReducedMotion } from "../useOnScreen";

const VIEWS = {
  hero: { pos: [6, 3.2, 8.4], label: "Overview" },
  front: { pos: [0, 1.3, 10.6], label: "Front" },
  top: { pos: [0, 10.5, 3.2], label: "Top" },
  side: { pos: [10.5, 1.8, 0.8], label: "Side" },
  under: { pos: [2, -7.5, 7.2], label: "Underside" },
} satisfies Record<string, { pos: [number, number, number]; label: string }>;
type ViewKey = keyof typeof VIEWS;
const PARTS: { key: PartKey; label: string; note: string; view: ViewKey }[] = [
  {
    key: "enclosure",
    label: "Body",
    note: "A compact graphite enclosure, with a continuous seam and no screen to distract you.",
    view: "hero",
  },
  {
    key: "microphones",
    label: "Microphones",
    note: "A pair of acoustic ports is proposed for capturing conversation. Their performance is still to be validated.",
    view: "front",
  },
  {
    key: "button",
    label: "Record button",
    note: "A tactile control for starting and stopping capture, positioned on the side of the body.",
    view: "side",
  },
  {
    key: "led",
    label: "Indicator",
    note: "A visible recording light is part of the proposed design. Toggle it above to preview both states.",
    view: "front",
  },
  {
    key: "contacts",
    label: "Charging",
    note: "Recessed magnetic charging contacts are proposed on the underside.",
    view: "under",
  },
  {
    key: "strap",
    label: "Strap",
    note: "A curved silicone strap with real adjustment openings, shaped to meet the enclosure at both ends.",
    view: "hero",
  },
];

function CameraRig({
  view,
  exploded,
  reduced,
  controls,
}: {
  view: ViewKey | null;
  exploded: boolean;
  reduced: boolean;
  controls: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera, invalidate } = useThree();
  const target = useRef(new THREE.Vector3(...VIEWS.hero.pos));
  const moving = useRef(false);
  useEffect(() => {
    if (!view) {
      moving.current = false;
      return;
    }
    target.current.set(...VIEWS[view].pos).multiplyScalar(exploded ? 1.17 : 1);
    if (reduced) {
      camera.position.copy(target.current);
      controls.current?.update();
    } else moving.current = true;
    invalidate();
  }, [view, exploded, reduced, camera, controls, invalidate]);
  useFrame((_, delta) => {
    if (!view || !moving.current) return;
    camera.position.lerp(
      target.current,
      1 - Math.exp(-7 * Math.min(delta, 0.05)),
    );
    controls.current?.update();
    if (camera.position.distanceTo(target.current) < 0.005) {
      camera.position.copy(target.current);
      moving.current = false;
    } else invalidate();
  });
  return null;
}

export default function BandViewer({
  active = true,
  onFailure,
}: {
  active?: boolean;
  onFailure: () => void;
}) {
  const [view, setView] = useState<ViewKey | null>("hero");
  const [exploded, setExploded] = useState(false);
  const [recording, setRecording] = useState(true);
  const [part, setPart] = useState<PartKey>("enclosure");
  const [hovered, setHovered] = useState<PartKey | null>(null);
  const controls = useRef<OrbitControlsImpl>(null);
  const reduced = useReducedMotion();
  const current = PARTS.find((p) => p.key === (hovered ?? part))!;
  return (
    <>
      <div
        className="band-viewport"
        aria-label="Interactive 3D study of the proposed Audaxity wrist band"
      >
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: VIEWS.hero.pos, fov: 33 }}
          gl={{ antialias: true, powerPreference: "low-power" }}
          frameloop={active ? "demand" : "never"}
          onCreated={({ gl }) => {
            gl.domElement.setAttribute(
              "aria-label",
              "Audaxity band model. Use the view and feature buttons below to explore without dragging.",
            );
            gl.domElement.addEventListener("webglcontextlost", onFailure, {
              once: true,
            });
          }}
        >
          <Suspense fallback={null}>
            <ambientLight intensity={0.65} />
            <directionalLight
              position={[4, 7, 5]}
              intensity={2.7}
              castShadow
              shadow-mapSize={[1024, 1024]}
              shadow-bias={-0.0003}
            />
            <directionalLight
              position={[-4, 2, -4]}
              intensity={2.1}
              color="#a9c6ff"
            />
            <Environment resolution={128}>
              <Lightformer
                form="rect"
                intensity={2.5}
                position={[1, 5, 3]}
                scale={[7, 4, 1]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={1.7}
                position={[-4, 1, 2]}
                scale={[2, 6, 1]}
                target={[0, 0, 0]}
              />
              <Lightformer
                form="rect"
                intensity={3}
                position={[2, 2, -5]}
                scale={[6, 1.4, 1]}
                target={[0, 0, 0]}
              />
            </Environment>
            <BandModel
              exploded={exploded}
              recording={recording}
              reduced={reduced}
              hovered={hovered ?? part}
              onHover={setHovered}
            />
            <ContactShadows
              key={String(exploded)}
              position={[0, -2.65, 0]}
              opacity={0.3}
              scale={14}
              blur={2.4}
              far={6}
              resolution={256}
              frames={1}
              color="#31445f"
            />
            <CameraRig
              view={view}
              exploded={exploded}
              reduced={reduced}
              controls={controls}
            />
            <OrbitControls
              ref={controls}
              enablePan={false}
              enableZoom={false}
              enableDamping
              dampingFactor={0.12}
              target={[0, 0, 0]}
              minPolarAngle={0.15}
              maxPolarAngle={Math.PI - 0.15}
              onStart={() => setView(null)}
              makeDefault
            />
          </Suspense>
        </Canvas>
        <span className="band-view-label">Industrial design study</span>
        <span className="band-view-hint">Drag to rotate</span>
      </div>
      <div className="band-controls">
        <div role="group" aria-label="Model view">
          {Object.entries(VIEWS).map(([key, v]) => (
            <button
              type="button"
              key={key}
              onClick={() => setView(key as ViewKey)}
              aria-pressed={view === key}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Model options">
          <button
            type="button"
            aria-pressed={exploded}
            onClick={() => {
              setView("hero");
              setExploded((v) => !v);
            }}
          >
            {exploded ? "Assemble" : "Exploded view"}
          </button>
          <button
            type="button"
            aria-pressed={recording}
            onClick={() => setRecording((v) => !v)}
          >
            {recording ? "Light on" : "Light off"}
          </button>
        </div>
      </div>
      <div className="band-part-panel">
        <div
          className="band-part-tabs"
          role="group"
          aria-label="Explore band features"
        >
          {PARTS.map((p) => (
            <button
              type="button"
              key={p.key}
              onClick={() => {
                setPart(p.key);
                setView(p.view);
              }}
              aria-pressed={part === p.key}
            >
              {p.label}
            </button>
          ))}
        </div>
        <p className="band-part-note" aria-live="polite">
          {current.note}
          {exploded
            ? " Internal components are illustrative, not an engineered assembly."
            : ""}
        </p>
      </div>
    </>
  );
}
