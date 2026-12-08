import * as THREE from "three";
import { TessellateModifier } from "three/addons/modifiers/TessellateModifier.js";

export function roundedOutline(width: number, height: number, radius: number) {
  const s = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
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

/** Extruded XY profile; the finished board lies in XZ with its top at +Y. */
export function boardGeometry(
  w: number,
  d: number,
  thickness: number,
  holes: [number, number, number][] = [],
) {
  const shape = roundedOutline(w, d, 0.18);
  for (const [x, z, radius] of holes) {
    const hole = new THREE.Path();
    hole.absarc(x, z, radius, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 10,
  });
  g.rotateX(-Math.PI / 2);
  return g;
}

export function frameGeometry(
  w: number,
  d: number,
  height: number,
  wall = 0.14,
  radius = 0.65,
) {
  const shape = roundedOutline(w, d, radius);
  const inner = roundedOutline(w - wall * 2, d - wall * 2, radius - wall);
  shape.holes.push(new THREE.Path(inner.getPoints(16).reverse()));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: 12,
  });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** Walls have actual acoustic and USB openings rather than painted circles. */
export function upperWallGeometry() {
  const width = 5.4,
    depth = 3.2,
    r = 0.65,
    wall = 0.14,
    h = 0.63;
  const pieces: THREE.BufferGeometry[] = [];
  const front = roundedOutline(width - r * 2, h, 0.025);
  const bore = new THREE.Path();
  bore.absarc(1.05, -0.125, 0.064, 0, Math.PI * 2, true);
  front.holes.push(bore);
  const fg = new THREE.ExtrudeGeometry(front, {
    depth: wall,
    bevelEnabled: false,
    curveSegments: 16,
  });
  fg.translate(0, 0.315, depth / 2 - wall);
  pieces.push(fg);
  const back = new THREE.BoxGeometry(width - r * 2, h, wall);
  back.translate(0, 0.315, -depth / 2 + wall / 2);
  pieces.push(back);
  const left = roundedOutline(depth - r * 2, h, 0.025);
  const cutout = roundedOutline(1.04, 0.54, 0.09);
  left.holes.push(
    new THREE.Path(
      cutout
        .getPoints(14)
        .reverse()
        .map((p) => new THREE.Vector2(p.x - 0.22, p.y - 0.025)),
    ),
  );
  const lg = new THREE.ExtrudeGeometry(left, {
    depth: wall,
    bevelEnabled: false,
    curveSegments: 12,
  });
  lg.rotateY(-Math.PI / 2);
  lg.translate(-width / 2 + wall, 0.315, 0);
  pieces.push(lg);
  const right = new THREE.BoxGeometry(wall, h, depth - r * 2);
  right.translate(width / 2 - wall / 2, 0.315, 0);
  pieces.push(right);
  for (const [cx, cz, start] of [
    [width / 2 - r, depth / 2 - r, 0],
    [-width / 2 + r, depth / 2 - r, Math.PI / 2],
    [-width / 2 + r, -depth / 2 + r, Math.PI],
    [width / 2 - r, -depth / 2 + r, Math.PI * 1.5],
  ]) {
    const s = new THREE.Shape();
    s.absarc(cx!, cz!, r, start!, start! + Math.PI / 2, false);
    s.absarc(cx!, cz!, r - wall, start! + Math.PI / 2, start!, true);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 12,
    });
    g.rotateX(-Math.PI / 2);
    pieces.push(g);
  }
  return pieces;
}

export function enclosureGeometry(
  width: number,
  depth: number,
  height: number,
  bevel: number,
  corner = 0.42,
) {
  const g = new THREE.ExtrudeGeometry(roundedOutline(width, depth, corner), {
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
  const length = 12.6;
  const s = new THREE.Shape();
  const halfWidth = (t: number) => 1 - Math.sin(t * Math.PI) * 0.055;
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
    const a = 0.55 - (Math.PI + 1.1) * t;
    const nx = Math.cos(a) / 2.6;
    const ny = Math.sin(a) / 2.33;
    const n = Math.hypot(nx, ny);
    pos.setXYZ(
      i,
      2.6 * Math.cos(a) + (thickness * nx) / n,
      -1.8 + 2.33 * Math.sin(a) + (thickness * ny) / n,
      z,
    );
    const tx = 2.6 * Math.sin(a);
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
