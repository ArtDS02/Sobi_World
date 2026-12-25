// Rocks and dead wood of the object kit (docs/agent-loop/forest-3d/design.md §B U2):
// - rock: a dented, flattened icosahedron (detail 1), longer one way than the other, sometimes with a pebble at its side;
// - stump: a 10-sided stump cut at a slant, its cut face showing the growth rings in vertex colour, 3 roots into the ground;
// - log: a 10-sided log lying on its side, both cut ends ringed, a broken branch stub on one flank.
import * as THREE from 'three';
import { PALETTE } from '../palette';
import { between, fitTo, finish, lerp, limb, lin, meshOf, mix, part, type Part, type Rng } from './shape';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** A dented stone: each corner of an icosahedron (detail 1) pushed in or out by the seed, the bottom pressed flat. */
function stone(r: Rng, floor: number): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, 1);
  const pos = g.getAttribute('position');
  // The same corner appears in several faces: dent it by a value keyed on where it is, so the faces stay joined.
  const dents = new Map<string, number>();
  for (let i = 0; i < pos.count; i += 1) {
    const key = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
    let d = dents.get(key);
    if (d === undefined) {
      d = between(r, 0.84, 1.12);
      dents.set(key, d);
    }
    pos.setXYZ(i, pos.getX(i) * d, Math.max(floor, pos.getY(i) * d), pos.getZ(i) * d);
  }
  return g;
}

// The palette's mid grey (a third of the way to its light grey, U3a: the light one read as white in the scene) leads on the lit top and the sides, with a breath of moss (the palette's grass, 20 %) so the warm
// day sun keeps the stone's grey-green hue instead of turning it tan (U2 v2: day hue within 20° of the palette's rock).
const stonePaint = (_p: THREE.Vector3, n: THREE.Vector3) => {
  const top = mix(mix(lin(PALETTE.rock[0]), lin(PALETTE.rock[2]), 0.35), lin(PALETTE.grass[1]), 0.2);
  const side = top.clone().multiplyScalar(0.86);
  return n.y > 0.55 ? mix(side, top, (n.y - 0.55) * 2.2) : mix(lin(PALETTE.rock[1]), side, 0.55 + n.y * 0.45);
};

/** Rock: `t` picks the height (0.3–0.6), `aspect` = width / height at yaw 0. */
export function rock(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const h = lerp(0.3, 0.6, t);
  const parts: Part[] = [part(stone(r, -0.4), stonePaint)];
  if (r() < 0.5) {
    const side = r() < 0.5 ? -1 : 1;
    parts.push(part(stone(r, -0.4).scale(0.38, 0.38, 0.38).translate(side * 1.05, -0.4 * 0.62, between(r, 0.2, 0.45)), stonePaint));
  }
  fitTo(parts, V(aspect * h, h, aspect * h * between(r, 0.62, 0.7)), V(0, 0, 0));
  return finish(parts, { foot: 0.72 });
}

const bark = () => lin(PALETTE.trunk[1]);
const barkPaint = (_p: THREE.Vector3, n: THREE.Vector3) => mix(bark(), lin(PALETTE.trunk[0]), 0.45 + 0.45 * n.y - 0.2 * n.x);

/** Rings of a cut face by the distance from its centre (0 centre … 1 bark): pale wood, a dark ring, pale, then the bark's edge. */
function ringTone(d: number): THREE.Color {
  const pale = lin(PALETTE.path[1]);
  const dark = lin(PALETTE.trunk[0]);
  return d > 0.92 ? bark() : mix(pale, dark, 0.5 + 0.5 * Math.cos(d * Math.PI * 3.2));
}

/** A ringed disc in the x-z plane facing +y: centre, two inner rings and the rim, all `sides` round (5 × sides triangles). */
function cutFace(rad: number, sides: number, lift: (x: number, z: number) => number): THREE.BufferGeometry {
  const pos: number[] = [0, lift(0, 0), 0];
  const rings = [0.38, 0.72, 1];
  for (const k of rings)
    for (let i = 0; i < sides; i += 1) {
      const a = (i / sides) * Math.PI * 2;
      const x = Math.cos(a) * rad * k;
      const z = Math.sin(a) * rad * k;
      pos.push(x, lift(x, z), z);
    }
  const idx: number[] = [];
  for (let i = 0; i < sides; i += 1) idx.push(0, 1 + ((i + 1) % sides), 1 + i);
  for (let ring = 0; ring < 2; ring += 1)
    for (let i = 0; i < sides; i += 1) {
      const a = 1 + ring * sides + i;
      const b = 1 + ring * sides + ((i + 1) % sides);
      idx.push(a, b, b + sides, a, b + sides, a + sides);
    }
  return meshOf(pos, idx);
}

/** Stump: `t` picks the height (0.35–0.5), `aspect` = width (roots included) / height. */
export function stump(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const h = lerp(0.35, 0.5, t);
  const rad = 0.5;
  const top = 1;
  const slant = between(r, 0.12, 0.2);
  const lift = (x: number) => top + slant * x;
  const side = new THREE.CylinderGeometry(rad, rad * 1.15, 1, 10, 2, true);
  const pos = side.getAttribute('position');
  for (let i = 0; i < pos.count; i += 1) {
    const s = pos.getY(i) + 0.5;
    pos.setY(i, s * lift(pos.getX(i)));
  }
  const parts: Part[] = [part(side, barkPaint), part(cutFace(rad, 10, lift), (p) => ringTone(Math.hypot(p.x, p.z) / (aspect * h * 0.3125)), false)];
  const turn = r() * Math.PI * 2;
  for (let k = 0; k < 3; k += 1) {
    const a = turn + (k * Math.PI * 2) / 3 + between(r, -0.3, 0.3);
    const d = V(Math.cos(a), 0, Math.sin(a));
    parts.push(part(limb(d.clone().multiplyScalar(rad * 0.4).setY(0.5), d.clone().multiplyScalar(rad * 1.6).setY(0), rad * 0.42, rad * 0.1, 5), barkPaint));
  }
  fitTo(parts, V(aspect * h, h, aspect * h * 0.9), V(0, 0, 0));
  return finish(parts, { foot: 0.7 });
}

/** Log: `t` picks the length (1.2–1.8), lying along x; the radius 0.14–0.19 gives the length / height ratio. */
export function log(r: Rng, t: number): THREE.BufferGeometry {
  const len = lerp(1.2, 1.8, t);
  const rad = between(r, 0.14, 0.19);
  const body = new THREE.CylinderGeometry(rad * 0.92, rad, len, 10, 2, true).rotateZ(Math.PI / 2).translate(0, rad, 0);
  const end = (sign: number) => {
    const f = cutFace(rad * (sign > 0 ? 1 : 0.92), 10, () => 0).rotateZ((-sign * Math.PI) / 2);
    return f.translate((sign * len) / 2, rad, 0);
  };
  const ringOf = (p: THREE.Vector3) => ringTone(Math.hypot(p.y - rad, p.z) / rad);
  const stubAt = between(r, -0.25, 0.25) * len;
  const sz = r() < 0.5 ? -1 : 1;
  const parts: Part[] = [
    part(body, barkPaint),
    part(end(1), ringOf, false),
    part(end(-1), ringOf, false),
    part(limb(V(stubAt, rad * 1.1, sz * rad * 0.5), V(stubAt + rad * 0.5, rad * 1.25, sz * rad * 1.9), rad * 0.38, rad * 0.26, 6), barkPaint),
  ];
  return finish(parts, { foot: 0.75 });
}
