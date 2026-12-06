import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBox, useTexture } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { enclosureGeometry, strapGeometry } from "./band-geometry";

export type PartKey =
  "enclosure" | "microphones" | "button" | "led" | "contacts" | "strap";

/** Industrial design study. Internal shapes describe the concept, not a board layout. */
export function BandModel({
  exploded,
  recording,
  reduced,
  hovered,
  onHover,
}: {
  exploded: boolean;
  recording: boolean;
  reduced: boolean;
  hovered: PartKey | null;
  onHover: (part: PartKey | null) => void;
}) {
  const upper = useRef<THREE.Group>(null);
  const lower = useRef<THREE.Group>(null);
  const internals = useRef<THREE.Group>(null);
  const { invalidate } = useThree();
  const logo = useTexture("/brand/audaxity-mark-mono.svg");
  const geometries = useMemo(
    () => ({
      top: enclosureGeometry(3.65, 1.95, 0.42, 0.07),
      base: enclosureGeometry(3.65, 1.95, 0.12, 0.055),
      seam: enclosureGeometry(3.63, 1.93, 0.1, 0),
      strap: strapGeometry(),
    }),
    [],
  );
  useEffect(
    () => () => Object.values(geometries).forEach((g) => g.dispose()),
    [geometries],
  );
  useEffect(() => {
    invalidate();
  }, [exploded, recording, hovered, invalidate]);
  useFrame((_, delta) => {
    let moving = false;
    for (const [ref, target] of [
      [upper, exploded ? 1.15 : 0],
      [lower, exploded ? -0.55 : 0],
      [internals, exploded ? 0.3 : 0],
    ] as const) {
      const g = ref.current;
      if (!g) continue;
      if (Math.abs(g.position.y - target) > 0.002) {
        g.position.y = reduced
          ? target
          : THREE.MathUtils.damp(
              g.position.y,
              target,
              7,
              Math.min(delta, 0.05),
            );
        moving = true;
      } else g.position.y = target;
    }
    if (moving) invalidate();
  });
  const events = (key: PartKey) => ({
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      onHover(key);
    },
    onPointerOut: () => onHover(null),
  });
  const glow = (key: PartKey) => (hovered === key ? "#3d69ab" : "#000000");
  return (
    <group position={[0, 1.89, 0]}>
      <mesh
        geometry={geometries.strap}
        castShadow
        receiveShadow
        {...events("strap")}
      >
        <meshStandardMaterial
          color="#293240"
          roughness={0.83}
          metalness={0.02}
          emissive={glow("strap")}
          emissiveIntensity={0.15}
        />
      </mesh>
      {/* Low-profile strap keepers follow the wrist instead of crossing its opening. */}
      {[-1, 1].map((side) => (
        <RoundedBox
          key={side}
          args={[0.25, 0.3, 1.48]}
          radius={0.055}
          smoothness={3}
          position={[side * 1.72, -0.46, 0]}
          rotation={[0, 0, side * 0.15]}
          castShadow
        >
          <meshStandardMaterial color="#242d3b" roughness={0.7} />
        </RoundedBox>
      ))}
      <group ref={upper}>
        <mesh
          geometry={geometries.top}
          position={[0, -0.14, 0]}
          castShadow
          receiveShadow
          {...events("enclosure")}
        >
          <meshPhysicalMaterial
            color="#344053"
            metalness={0.45}
            roughness={0.31}
            clearcoat={0.35}
            clearcoatRoughness={0.35}
            emissive={glow("enclosure")}
            emissiveIntensity={0.15}
          />
        </mesh>
        {/* Actual brand silhouette, printed flat on the enclosure. */}
        <mesh position={[0.1, 0.365, -0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.66, 0.5]} />
          <meshBasicMaterial
            map={logo}
            transparent
            opacity={0.85}
            depthWrite={false}
            toneMapped={false}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
        {/* Paired acoustic inlays with visible perforations, flush with the front face. */}
        <group {...events("microphones")}>
          {[-1.08, -0.66].map((x) => (
            <group key={x} position={[x, 0.035, 1.034]}>
              <RoundedBox
                args={[0.29, 0.125, 0.018]}
                radius={0.05}
                smoothness={3}
              >
                <meshStandardMaterial color="#121b28" roughness={0.9} />
              </RoundedBox>
              {[-0.075, 0, 0.075].map((dx) => (
                <mesh
                  key={dx}
                  position={[dx, 0, 0.012]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <cylinderGeometry args={[0.022, 0.022, 0.012, 12]} />
                  <meshStandardMaterial color="#050b13" roughness={1} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
        {/* A small warm indicator distinguishes a recording state from brand colour. */}
        <group {...events("led")}>
          <RoundedBox
            args={[0.34, 0.065, 0.025]}
            position={[1.03, 0.035, 1.037]}
            radius={0.025}
            smoothness={3}
          >
            <meshStandardMaterial
              color={recording ? "#ffad62" : "#263142"}
              emissive={recording ? "#f79a4c" : "#000000"}
              emissiveIntensity={recording ? 1.3 : 0}
              roughness={0.4}
            />
          </RoundedBox>
        </group>
        <group position={[1.856, 0.015, 0.03]} {...events("button")}>
          <RoundedBox
            args={[0.12, 0.23, 0.62]}
            radius={0.055}
            smoothness={4}
            castShadow
          >
            <meshStandardMaterial
              color="#71829a"
              metalness={0.75}
              roughness={0.28}
              emissive={glow("button")}
              emissiveIntensity={0.2}
            />
          </RoundedBox>
          <mesh position={[0.066, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <circleGeometry args={[0.045, 20]} />
            <meshStandardMaterial color="#25344a" roughness={0.4} />
          </mesh>
        </group>
      </group>
      <group ref={lower}>
        <mesh geometry={geometries.seam} position={[0, -0.29, 0]}>
          <meshStandardMaterial color="#0e1724" roughness={0.9} />
        </mesh>
        <mesh
          geometry={geometries.base}
          position={[0, -0.42, 0]}
          castShadow
          {...events("enclosure")}
        >
          <meshStandardMaterial
            color="#222d3d"
            roughness={0.5}
            metalness={0.2}
          />
        </mesh>
        <RoundedBox
          args={[1.05, 0.055, 0.58]}
          radius={0.14}
          smoothness={4}
          position={[0, -0.48, 0]}
          {...events("contacts")}
        >
          <meshStandardMaterial color="#131e2c" roughness={0.5} />
        </RoundedBox>
        {[-0.24, 0.24].map((x) => (
          <mesh key={x} position={[x, -0.518, 0]} {...events("contacts")}>
            <cylinderGeometry args={[0.095, 0.095, 0.025, 24]} />
            <meshStandardMaterial
              color="#ccaf70"
              roughness={0.25}
              metalness={0.85}
            />
          </mesh>
        ))}
      </group>
      <group ref={internals} visible={exploded}>
        <RoundedBox
          args={[3.06, 0.085, 1.5]}
          radius={0.1}
          smoothness={3}
          position={[0, -0.19, 0]}
          castShadow
        >
          <meshStandardMaterial
            color="#1e4d48"
            roughness={0.66}
            metalness={0.18}
          />
        </RoundedBox>
        <RoundedBox
          args={[1.6, 0.18, 1.03]}
          radius={0.07}
          smoothness={3}
          position={[0.54, -0.045, 0]}
          castShadow
        >
          <meshStandardMaterial
            color="#94a0ae"
            roughness={0.44}
            metalness={0.65}
          />
        </RoundedBox>
        <RoundedBox
          args={[0.6, 0.1, 0.68]}
          radius={0.03}
          smoothness={2}
          position={[-0.82, -0.07, 0]}
        >
          <meshStandardMaterial color="#18222c" roughness={0.7} />
        </RoundedBox>
        {[-0.47, -0.2, 0.07].map((x) => (
          <mesh key={x} position={[x, -0.138, 0.58]}>
            <boxGeometry args={[0.12, 0.035, 0.14]} />
            <meshStandardMaterial
              color="#b3a16e"
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
