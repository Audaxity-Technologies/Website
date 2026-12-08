import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Line, RoundedBox, useGLTF } from "@react-three/drei";
import { boardGeometry, roundedOutline } from "./band-geometry";

export function PrintedLabel({
  text,
  width = 1,
  depth = 0.4,
  color = "#bfc8d1",
  background = "transparent",
}: {
  text: string;
  width?: number;
  depth?: number;
  color?: string;
  background?: string;
}) {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    if (background !== "transparent") {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, 512, 256);
    }
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "500 38px Arial";
    const lines = text.split("\n");
    lines.forEach((line, i) =>
      ctx.fillText(line, 256, 128 + (i - (lines.length - 1) / 2) * 52, 490),
    );
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, color, background]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[width, depth]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        polygonOffset
        polygonOffsetFactor={-2}
      />
    </mesh>
  );
}
export function Cable({
  points,
  color = "#20252d",
  radius = 0.018,
}: {
  points: [number, number, number][];
  color?: string;
  radius?: number;
}) {
  const g = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
        32,
        radius,
        7,
        false,
      ),
    [points, radius],
  );
  useEffect(() => () => g.dispose(), [g]);
  return (
    <mesh geometry={g}>
      <meshStandardMaterial color={color} roughness={0.65} />
    </mesh>
  );
}
export function Chip({
  w = 0.35,
  d = 0.28,
  h = 0.08,
  pins = 4,
}: {
  w?: number;
  d?: number;
  h?: number;
  pins?: number;
}) {
  return (
    <group>
      <RoundedBox args={[w, h, d]} radius={0.015} smoothness={2}>
        <meshStandardMaterial color="#202a32" roughness={0.6} />
      </RoundedBox>
      {[-1, 1].map((side) =>
        Array.from({ length: pins }, (_, i) => (
          <mesh
            key={`${side}-${i}`}
            position={[
              ((i - (pins - 1) / 2) * w) / (pins + 0.5),
              -0.018,
              side * (d / 2 + 0.025),
            ]}
          >
            <boxGeometry args={[w / (pins * 2), 0.025, 0.075]} />
            <meshStandardMaterial
              color="#a8b4b9"
              metalness={0.85}
              roughness={0.3}
            />
          </mesh>
        )),
      )}
      <mesh
        position={[-w * 0.3, h / 2 + 0.001, -d * 0.22]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.015, 10]} />
        <meshBasicMaterial color="#819099" />
      </mesh>
    </group>
  );
}
export function ControllerReference() {
  const { scene } = useGLTF("/brand/models/xiao-esp32s3.glb");
  return <primitive object={scene} />;
}
export function MicrophoneReference() {
  const pcb = useMemo(
    () => boardGeometry(0.92, 0.72, 0.055, [[0, 0, 0.045]]),
    [],
  );
  useEffect(() => () => pcb.dispose(), [pcb]);
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh geometry={pcb}>
        <meshStandardMaterial color="#1d685e" roughness={0.58} />
      </mesh>
      <RoundedBox
        args={[0.472, 0.1, 0.376]}
        radius={0.025}
        smoothness={3}
        position={[0, 0.112, 0]}
      >
        <meshStandardMaterial color="#98a4ad" metalness={0.7} roughness={0.3} />
      </RoundedBox>
      <group position={[0, 0.166, 0]}>
        <PrintedLabel text="INMP441" width={0.4} depth={0.2} color="#28313d" />
      </group>
      {/* Bottom port faces the acoustic opening through the carrier. */}
      <mesh position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.07, 0.022, 8, 20]} />
        <meshStandardMaterial color="#17202a" roughness={0.95} />
      </mesh>
      {[-0.3, 0, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.06, 0.28]}>
          <boxGeometry args={[0.12, 0.015, 0.11]} />
          <meshStandardMaterial
            color="#d4b56d"
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}
export function StorageReference() {
  const card = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.55, -0.75);
    s.lineTo(0.34, -0.75);
    s.lineTo(0.55, -0.54);
    s.lineTo(0.55, 0.75);
    s.lineTo(-0.55, 0.75);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  useEffect(() => () => card.dispose(), [card]);
  return (
    <group>
      <RoundedBox
        args={[1.38, 0.04, 1.62]}
        position={[0, 0, 0]}
        radius={0.018}
        smoothness={2}
      >
        <meshStandardMaterial color="#273540" roughness={0.7} />
      </RoundedBox>
      <mesh geometry={card} position={[0, 0.04, 0.1]}>
        <meshStandardMaterial color="#181e25" roughness={0.7} />
      </mesh>
      {/* Socket is a bent shield, retaining tabs and an open card mouth. */}
      <mesh position={[0, 0.18, -0.12]}>
        <boxGeometry args={[1.36, 0.025, 1.22]} />
        <meshStandardMaterial
          color="#aebbc5"
          metalness={0.85}
          roughness={0.3}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.68, 0.105, -0.12]}>
          <boxGeometry args={[0.025, 0.16, 1.22]} />
          <meshStandardMaterial
            color="#aebbc5"
            metalness={0.85}
            roughness={0.3}
          />
        </mesh>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[(i - 3.5) * 0.12, 0.055, -0.78]}>
          <boxGeometry args={[0.07, 0.025, 0.16]} />
          <meshStandardMaterial
            color="#d4b56d"
            metalness={0.8}
            roughness={0.28}
          />
        </mesh>
      ))}
      <group position={[0, 0.152, 0.62]}>
        <PrintedLabel text="microSD" width={0.8} depth={0.22} color="#b9c7d4" />
      </group>
    </group>
  );
}
export function BatteryReference() {
  return (
    <group>
      <RoundedBox
        args={[3.3, 0.5, 2.2]}
        radius={0.07}
        smoothness={4}
        castShadow
      >
        <meshPhysicalMaterial
          color="#bbc2cc"
          metalness={0.7}
          roughness={0.42}
          clearcoat={0.15}
        />
      </RoundedBox>
      {[-1, 1].map((side) => (
        <RoundedBox
          key={side}
          args={[0.09, 0.42, 2.15]}
          radius={0.02}
          smoothness={2}
          position={[side * 1.65, 0, 0]}
        >
          <meshStandardMaterial
            color="#969fae"
            metalness={0.6}
            roughness={0.5}
          />
        </RoundedBox>
      ))}
      <group position={[0, 0.256, 0]}>
        <PrintedLabel
          text={"LiPo  3.7 V\nFIT ENVELOPE · SKU TBD"}
          width={2.4}
          depth={1.2}
          color="#33424d"
        />
      </group>
      <RoundedBox
        args={[0.2, 0.055, 1.66]}
        position={[-1.56, 0.255, 0]}
        radius={0.015}
        smoothness={2}
      >
        <meshPhysicalMaterial
          color="#b89124"
          transparent
          opacity={0.82}
          roughness={0.4}
        />
      </RoundedBox>
      {[-0.3, 0.3].map((z, i) => (
        <mesh key={z} position={[-1.79, 0.1, z]}>
          <boxGeometry args={[0.35, 0.035, 0.22]} />
          <meshStandardMaterial
            color={i ? "#9eaaaf" : "#c1a370"}
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>
      ))}
      <Cable
        points={[
          [-1.9, 0.1, -0.3],
          [-2.1, 0.28, -0.3],
          [-2.2, 0.3, 0.0],
        ]}
        color="#c4473d"
        radius={0.023}
      />
      <Cable
        points={[
          [-1.9, 0.1, 0.3],
          [-2.16, 0.28, 0.3],
          [-2.2, 0.3, 0.15],
        ]}
        radius={0.023}
      />
    </group>
  );
}
export function ProtectionReference() {
  const pcb = useMemo(() => boardGeometry(0.82, 0.44, 0.045), []);
  useEffect(() => () => pcb.dispose(), [pcb]);
  return (
    <group>
      <mesh geometry={pcb}>
        <meshStandardMaterial color="#22645d" roughness={0.65} />
      </mesh>
      <group position={[-0.17, 0.09, 0]}>
        <Chip w={0.24} d={0.2} h={0.07} pins={3} />
      </group>
      <group position={[0.18, 0.09, 0]}>
        <Chip w={0.22} d={0.2} h={0.07} pins={3} />
      </group>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.36, 0.055, 0]}>
          <boxGeometry args={[0.1, 0.018, 0.25]} />
          <meshStandardMaterial
            color="#ccb370"
            metalness={0.8}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}
export function ControlsReference({ recording }: { recording: boolean }) {
  return (
    <group>
      <RoundedBox args={[0.49, 0.08, 0.6]} radius={0.04} smoothness={3}>
        <meshStandardMaterial
          color="#adb4b8"
          metalness={0.8}
          roughness={0.28}
        />
      </RoundedBox>
      <mesh position={[0.04, 0.105, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.12, 0.12, 0.16, 20]} />
        <meshStandardMaterial color="#343e48" roughness={0.7} />
      </mesh>
      <RoundedBox
        args={[0.17, 0.22, 0.63]}
        radius={0.07}
        smoothness={4}
        position={[0.7, 0.04, 0]}
      >
        <meshStandardMaterial
          color="#697787"
          metalness={0.7}
          roughness={0.35}
        />
      </RoundedBox>
      <mesh position={[-0.36, 0.1, 0.1]}>
        <boxGeometry args={[0.12, 0.075, 0.12]} />
        <meshStandardMaterial
          color={recording ? "#f1b178" : "#50565e"}
          emissive={recording ? "#ff9f52" : "#000000"}
          emissiveIntensity={recording ? 0.8 : 0}
          roughness={0.3}
        />
      </mesh>
      <mesh position={[-0.36, 0.13, 0.47]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.065, 0.065, 0.72, 16]} />
        <meshPhysicalMaterial
          color="#e8e0d2"
          transmission={0.6}
          roughness={0.2}
          transparent
          opacity={0.75}
        />
      </mesh>
    </group>
  );
}
