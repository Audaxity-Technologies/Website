import * as THREE from "three";
import { TessellateModifier } from "three/addons/modifiers/TessellateModifier.js";

export function roundedOutline(width: number, height: number, radius: number) {
  const s = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = radius;
  s.moveTo(x + r, y);
  s.lineTo(x + width - r, y);
  s.quadraticCurveTo(x + width, y, x + width, y + r);
  s.lineTo(x + width, y + height - r);
  s.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  s.lineTo(x + r, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  s.closePath();
  return s;
}

export function enclosureGeometry(
  width: number,
  depth: number,
  height: number,
  bevel: number,
) {
  const g = new THREE.ExtrudeGeometry(roundedOutline(width, depth, 0.42), {
    depth: height,
    steps: 1,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 12,
  });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** A perforated solid strip, tessellated before bending around an oval wrist. */
export function strapGeometry() {
  const length = 10.6;
  const s = new THREE.Shape();
  const halfWidth = (t: number) => 0.67 + Math.sin(t * Math.PI) * 0.1;
  s.moveTo(0, -halfWidth(0));
  for (let i = 1; i <= 64; i++) s.lineTo((length * i) / 64, -halfWidth(i / 64));
  for (let i = 64; i >= 0; i--) s.lineTo((length * i) / 64, halfWidth(i / 64));
  s.closePath();
  for (let i = 0; i < 5; i++) {
    const hole = new THREE.Path();
    hole.absellipse(
      length * (0.38 + i * 0.065),
      0,
      0.11,
      0.2,
      0,
      Math.PI * 2,
      true,
      0,
    );
    s.holes.push(hole);
  }
  const flat = new THREE.ExtrudeGeometry(s, {
    depth: 0.17,
    steps: 1,
    bevelEnabled: true,
    bevelSize: 0.025,
    bevelThickness: 0.025,
    bevelSegments: 2,
    curveSegments: 10,
  });
  flat.translate(0, 0, -0.085);
  const bent = new TessellateModifier(0.22, 11).modify(flat);
  flat.dispose();
  const pos = bent.getAttribute("position");
  const normals = bent.getAttribute("normal");
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getX(i) / length;
    const z = pos.getY(i);
    const thickness = pos.getZ(i);
    const a = 0.66 - (Math.PI + 1.32) * t;
    const nx = Math.cos(a) / 2.09;
    const ny = Math.sin(a) / 2.33;
    const n = Math.hypot(nx, ny);
    pos.setXYZ(
      i,
      2.09 * Math.cos(a) + (thickness * nx) / n,
      -1.8 + 2.33 * Math.sin(a) + (thickness * ny) / n,
      z,
    );
    const tx = 2.09 * Math.sin(a);
    const ty = -2.33 * Math.cos(a);
    const tangent = Math.hypot(tx, ty);
    const normal = new THREE.Vector3(
      (normals.getX(i) * tx) / tangent + (normals.getZ(i) * nx) / n,
      (normals.getX(i) * ty) / tangent + (normals.getZ(i) * ny) / n,
      normals.getY(i),
    ).normalize();
    normals.setXYZ(i, normal.x, normal.y, normal.z);
  }
  bent.computeBoundingSphere();
  return bent;
}
