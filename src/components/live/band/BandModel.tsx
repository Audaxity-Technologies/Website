import {
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { Html, Line, RoundedBox, useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { BAND_PARTS, type BandPart, type PartKey } from "./band-spec";
import {
  boardGeometry,
  enclosureGeometry,
  frameGeometry,
  strapGeometry,
  upperWallGeometry,
} from "./band-geometry";
import {
  BatteryReference,
  Cable,
  ControllerReference,
  ControlsReference,
  MicrophoneReference,
  PrintedLabel,
  ProtectionReference,
  StorageReference,
} from "./BandElectronics";
import "./band-model.css";

export type { PartKey } from "./band-spec";
const LABELS: Record<PartKey, [number, number, number]> = {
  lid: [-2.5, 1.2, -0.1],
  controller: [-2, 0.6, 0.3],
  microphone: [1.5, 0.8, 0],
  storage: [2, -0.4, -1],
  battery: [0, 0, 2.5],
  power: [-2.5, -0.5, 1],
  controls: [2, -0.4, 0.6],
  base: [-3.2, -1, -0.1],
  strap: [3.4, -3.8, -0.2],
};

function AssemblyPart({
  part,
  progress,
  showLabels,
  selected,
  onSelect,
  onHover,
  children,
}: {
  part: BandPart;
  progress: MutableRefObject<number>;
  showLabels: boolean;
  selected: boolean;
  onSelect: (p: PartKey) => void;
  onHover: (p: PartKey | null) => void;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const label = useRef<HTMLButtonElement>(null);
  const line = useRef<THREE.Group>(null);
  const offset = LABELS[part.key];
  useFrame(() => {
    const v = progress.current;
    const delay = part.key === "lid" ? 0 : part.key === "strap" ? 0.14 : 0.08;
    const t = THREE.MathUtils.smoothstep(v, delay, 1);
    ref.current?.position.set(
      part.position[0] + part.explode[0] * t,
      part.position[1] + part.explode[1] * t,
      part.position[2] + part.explode[2] * t,
    );
    const visible = showLabels && (v > 0.68 || selected);
    if (label.current) {
      label.current.style.opacity = visible ? "1" : "0";
      label.current.style.pointerEvents = visible ? "auto" : "none";
      label.current.style.visibility = visible ? "visible" : "hidden";
    }
    if (line.current) line.current.visible = visible;
  });
  return (
    <group
      ref={ref}
      position={part.position}
      name={`part-${part.key}`}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(part.key);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(part.key);
      }}
      onPointerOut={() => onHover(null)}
    >
      {children}
      <group ref={line} visible={false}>
        <Line
          points={[[0, part.key === "strap" ? -2.2 : 0.15, 0], offset]}
          color={selected ? "#497fff" : "#7c8fa6"}
          lineWidth={0.8}
          transparent
          opacity={0.65}
        />
        <mesh position={[0, part.key === "strap" ? -2.2 : 0.15, 0]}>
          <sphereGeometry args={[0.035, 10, 8]} />
          <meshBasicMaterial color={selected ? "#497fff" : "#71869b"} />
        </mesh>
      </group>
      <Html position={offset} center zIndexRange={[15, 0]}>
        <button
          ref={label}
          type="button"
          className={`band-callout${selected ? " is-selected" : ""}`}
          style={{ visibility: "hidden", opacity: 0 }}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(part.key);
          }}
          aria-label={`Inspect ${part.label}`}
        >
          <span>{part.shortLabel}</span>
          <small>
            {part.status === "design"
              ? "Enclosure design"
              : part.status === "integration"
                ? "Integration selection"
                : part.key === "storage"
                  ? "Optional component"
                  : "Brief-specified component"}
          </small>
        </button>
      </Html>
    </group>
  );
}

/** Explicitly scaled packaging reference: named parts, hollow shells and physical layers. */
export function BandModel({
  explosion,
  recording,
  reduced,
  selected,
  showLabels,
  onSelect,
  onHover,
}: {
  explosion: number;
  recording: boolean;
  reduced: boolean;
  selected: PartKey | null;
  showLabels: boolean;
  onSelect: (p: PartKey) => void;
  onHover: (p: PartKey | null) => void;
}) {
  const { invalidate, size } = useThree();
  const progress = useRef(0);
  const logo = useTexture("/brand/audaxity-mark-mono.svg");
  const geometry = useMemo(
    () => ({
      lid: enclosureGeometry(5.3, 3.1, 0.12, 0.05, 0.6),
      walls: upperWallGeometry(),
      base: enclosureGeometry(5.2, 3, 0.08, 0.05, 0.55),
      frame: frameGeometry(5.4, 3.2, 0.7),
      seal: frameGeometry(5.36, 3.16, 0.085, 0.105, 0.64),
      pcb: boardGeometry(4.7, 2.8, 0.065, [
        [-2.05, -1.13, 0.065],
        [2.05, -1.13, 0.065],
        [-2.05, 1.13, 0.065],
        [2.05, 1.13, 0.065],
      ]),
      strap: strapGeometry(),
      buckle: frameGeometry(0.68, 2.18, 0.085, 0.065, 0.12),
    }),
    [],
  );
  useEffect(
    () => () => {
      Object.values(geometry)
        .flat()
        .forEach((g) => g.dispose());
    },
    [geometry],
  );
  useEffect(() => {
    invalidate();
  }, [explosion, recording, reduced, selected, showLabels, invalidate]);
  useFrame((_, delta) => {
    const previous = progress.current;
    const target = THREE.MathUtils.clamp(explosion, 0, 1);
    const next = reduced
      ? target
      : THREE.MathUtils.damp(
          progress.current,
          target,
          5.8,
          Math.min(delta, 0.05),
        );
    progress.current = Math.abs(next - target) < 0.0005 ? target : next;
    // Child frame callbacks can run before this shared clock. Give them a
    // settling frame even when reduced motion reaches the target instantly.
    if (progress.current !== target || progress.current !== previous)
      invalidate();
  });
  const shellColor = "#354352";
  const glow = (key: PartKey) => (selected === key ? "#285ca1" : "#000000");
  const render = (part: BandPart) => {
    switch (part.key) {
      case "lid":
        return (
          <>
            <mesh geometry={geometry.lid} castShadow receiveShadow>
              <meshPhysicalMaterial
                color={shellColor}
                roughness={0.32}
                metalness={0.45}
                clearcoat={0.3}
                emissive={glow("lid")}
                emissiveIntensity={0.12}
              />
            </mesh>
            {geometry.walls.map((g, i) => (
              <mesh key={i} geometry={g} position={[0, -0.65, 0]} castShadow>
                <meshStandardMaterial
                  color={shellColor}
                  metalness={0.4}
                  roughness={0.38}
                />
              </mesh>
            ))}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.178, 0]}>
              <planeGeometry args={[0.8, 0.61]} />
              <meshBasicMaterial
                map={logo}
                transparent
                opacity={0.76}
                depthWrite={false}
                polygonOffset
                polygonOffsetFactor={-2}
              />
            </mesh>
            {/* A short elastic boot seals the microphone to the real bore in the front wall. */}
            <mesh position={[1.05, -0.29, 1.4]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.095, 0.032, 10, 24]} />
              <meshStandardMaterial color="#151d24" roughness={0.9} />
            </mesh>
            {[-1, 1].map((x) =>
              [-1, 1].map((z) => (
                <mesh key={`${x}-${z}`} position={[x * 2.05, -0.42, z * 1.13]}>
                  <cylinderGeometry args={[0.115, 0.13, 0.6, 20]} />
                  <meshStandardMaterial color="#293744" roughness={0.6} />
                </mesh>
              )),
            )}
          </>
        );
      case "controller":
        return (
          <>
            <ControllerReference />
            <Cable
              points={[
                [0.85, 0.19, 0.52],
                [1, 0.4, 0.65],
                [1.5, 0.43, -0.88],
                [2.8, 0.35, -1.08],
              ]}
              radius={0.022}
            />
            <group position={[2.85, 0.34, -1.08]}>
              <mesh>
                <boxGeometry args={[0.75, 0.035, 0.35]} />
                <meshPhysicalMaterial
                  color="#a17c26"
                  roughness={0.4}
                  transparent
                  opacity={0.8}
                />
              </mesh>
              <Line
                points={[
                  [-0.3, 0.025, -0.1],
                  [-0.15, 0.025, -0.1],
                  [-0.15, 0.025, 0.1],
                  [0, 0.025, 0.1],
                  [0, 0.025, -0.1],
                  [0.18, 0.025, -0.1],
                  [0.18, 0.025, 0.1],
                  [0.3, 0.025, 0.1],
                ]}
                lineWidth={1.8}
                color="#d0ad5b"
              />
            </group>
          </>
        );
      case "microphone":
        return <MicrophoneReference />;
      case "storage":
        return <StorageReference />;
      case "battery":
        return <BatteryReference />;
      case "power":
        return <ProtectionReference />;
      case "controls":
        return <ControlsReference recording={recording} />;
      case "base":
        return (
          <>
            <mesh geometry={geometry.base} position={[0, -0.75, 0]} castShadow>
              <meshPhysicalMaterial
                color="#253341"
                roughness={0.52}
                metalness={0.18}
              />
            </mesh>
            <mesh geometry={geometry.frame} position={[0, -0.75, 0]} castShadow>
              <meshStandardMaterial
                color="#2c3b49"
                roughness={0.48}
                metalness={0.2}
              />
            </mesh>
            <mesh geometry={geometry.seal} position={[0, 0, 0]}>
              <meshStandardMaterial color="#0e1920" roughness={0.95} />
            </mesh>
            <mesh geometry={geometry.pcb} castShadow>
              <meshStandardMaterial
                color="#205d57"
                roughness={0.55}
                metalness={0.18}
                emissive={glow("base")}
                emissiveIntensity={0.1}
              />
            </mesh>
            {[-1, 1].map((x) =>
              [-1, 1].map((z) => (
                <group key={`${x}-${z}`} position={[x * 2.05, 0, z * 1.13]}>
                  <mesh position={[0, -0.32, 0]}>
                    <cylinderGeometry args={[0.115, 0.16, 0.64, 20]} />
                    <meshStandardMaterial color="#3f4b55" roughness={0.5} />
                  </mesh>
                  <mesh position={[0, 0.078, 0]}>
                    <cylinderGeometry args={[0.09, 0.09, 0.045, 20]} />
                    <meshStandardMaterial
                      color="#9fa9b1"
                      metalness={0.85}
                      roughness={0.3}
                    />
                  </mesh>
                  <mesh position={[0, 0.103, 0]}>
                    <boxGeometry args={[0.1, 0.005, 0.018]} />
                    <meshBasicMaterial color="#28333d" />
                  </mesh>
                </group>
              )),
            )}
            {Array.from({ length: 8 }, (_, i) => (
              <Line
                key={i}
                points={[
                  [-0.8 + i * 0.12, 0.069, 0.75],
                  [-0.8 + i * 0.12, 0.069, 1.03],
                  [0.4 + i * 0.15, 0.069, 1.03],
                  [0.4 + i * 0.15, 0.069, 0.65],
                ]}
                color={i % 2 ? "#49887d" : "#8a9e6a"}
                lineWidth={0.55}
              />
            ))}
            <group position={[0.1, 0.075, -1.12]}>
              <PrintedLabel
                text="AUDAXITY · CARRIER STUDY"
                width={2.6}
                depth={0.22}
                color="#aec9b9"
              />
            </group>
            <RoundedBox
              args={[0.3, 0.15, 0.34]}
              radius={0.025}
              smoothness={3}
              position={[-1.72, 0.13, 0.86]}
            >
              <meshStandardMaterial color="#d9d1b5" roughness={0.65} />
            </RoundedBox>
          </>
        );
      case "strap":
        return (
          <>
            <mesh geometry={geometry.strap} castShadow receiveShadow>
              <meshStandardMaterial
                color="#283543"
                roughness={0.83}
                emissive={glow("strap")}
                emissiveIntensity={0.12}
              />
            </mesh>
            {[-1, 1].map((side) => (
              <RoundedBox
                key={side}
                args={[0.32, 0.24, 2.12]}
                radius={0.075}
                smoothness={3}
                position={[side * 2.2, -0.58, 0]}
                rotation={[0, 0, side * 0.12]}
              >
                <meshStandardMaterial color="#26323e" roughness={0.8} />
              </RoundedBox>
            ))}
            {/* Actual buckle frame and pin on the rear run of the curved strap. */}
            <group position={[-1.96, -3.35, 0]} rotation={[0, 0, -0.7]}>
              <mesh geometry={geometry.buckle}>
                <meshStandardMaterial
                  color="#70808a"
                  metalness={0.8}
                  roughness={0.35}
                />
              </mesh>
              <mesh>
                <boxGeometry args={[0.08, 0.06, 1.98]} />
                <meshStandardMaterial
                  color="#70808a"
                  metalness={0.8}
                  roughness={0.35}
                />
              </mesh>
            </group>
            <group position={[2.5, -2.2, 0]} rotation={[0, 0, 0.15]}>
              <mesh>
                <boxGeometry args={[0.17, 0.36, 2.1]} />
                <meshStandardMaterial color="#202e3b" roughness={0.85} />
              </mesh>
            </group>
          </>
        );
    }
  };
  return (
    <group name="Audaxity engineering assembly">
      {BAND_PARTS.map((part) => (
        <AssemblyPart
          key={part.key}
          part={part}
          progress={progress}
          showLabels={
            showLabels && (size.width >= 600 || selected === part.key)
          }
          selected={selected === part.key}
          onSelect={onSelect}
          onHover={onHover}
        >
          {render(part)}
        </AssemblyPart>
      ))}
    </group>
  );
}
