// Pieces of v6_037 "Đảo Đón Bình Minh" (R4) that are not in the shared part kits: a terrace of the floating isle (a squat, faceted
// drum of stone with a flat, slightly uneven top), its rim (the corners of the top, for the gold lip-light along each ledge), the
// jagged roots hanging under it (crooked stone spikes turned point-down), and the contour lines of the charge (jagged loops of gold
// light on the ground round the team, each with a soft glow under its core, like the height lines of a map waking up).
import * as THREE from 'three';
import { chevron, plus } from '../../boonParts';
import { smooth } from '../../effectParts';
import { h, type Rgb } from '../../fxKit';
import type { Lines } from '../../lines';
import type { Quads } from '../../quads';
import { spike } from '../../stoneParts';

/**
 * A terrace of height 1 standing on the origin: `sides` faces round, the top `taper` × the base, every face's corner pushed in or
 * out by its own hash so the outline is a rough stone ledge, never a clean cylinder. Its groups are the side (0), top (1), bottom (2),
 * so each can take its own tone of stone.
 */
export function terrace(seed: number, sides = 9, taper = 0.82): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(taper, 1, 1, sides, 2);
  g.translate(0, 0.5, 0);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const step = (Math.PI * 2) / sides;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = pos.getY(i);
    const r = Math.hypot(x, z);
    if (r < 1e-4) continue;
    // Same corner, same push (the seam and the caps share their corners), so the drum stays closed.
    const k = Math.round(Math.atan2(z, x) / step);
    const out = 1 + 0.16 * (h(k, 0, seed) - 0.5) + (y < 0.6 && y > 0.4 ? 0.08 * (h(k, 1, seed) - 0.3) : 0);
    pos.setXYZ(i, x * out, y + (y > 0.99 ? 0.06 * (h(k, 2, seed) - 0.5) : 0), z * out);
  }
  g.computeVertexNormals();
  return g;
}

/** The corners of a terrace's top, in order round it (local x, y, z), for the lip-light along its edge. */
export function rimOf(g: THREE.BufferGeometry, sides = 9): THREE.Vector3[] {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const step = (Math.PI * 2) / sides;
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    if (pos.getY(i) < 0.9 || Math.hypot(x, z) < 1e-4) continue;
    const k = (((Math.round(Math.atan2(z, x) / step)) % sides) + sides) % sides;
    out[k] = new THREE.Vector3(x, pos.getY(i), z);
  }
  return out.filter(Boolean);
}

/**
 * Lip-light on one ledge: gold segments along the front of a rim (`rim` local corners, placed by `at` + `sx` / `sz` / `y`). Writes
 * into `out` from segment `n`; returns the next free segment.
 */
export function lip(out: Lines, n: number, rim: THREE.Vector3[], at: THREE.Vector3, sx: number, y: number, sz: number, w: number, color: readonly [number, number, number], gain: number): number {
  if (gain <= 0.01) return n;
  for (let k = 0; k < rim.length && n < out.max; k++) {
    const p = rim[k]!;
    const q = rim[(k + 1) % rim.length]!;
    // Only the front and the shoulders, where the camera sees the edge against the face below.
    if (p.z + q.z < -0.5) continue;
    A.set(at.x + p.x * sx, y + (p.y - 1) * 0.3, at.z + p.z * sz);
    B.set(at.x + q.x * sx, y + (q.y - 1) * 0.3, at.z + q.z * sz);
    const face = Math.min(1, 0.45 + 0.55 * ((p.z + q.z) / 2 + 0.25));
    out.put(n++, A, B, w, w, color[0], color[1], color[2], gain * face);
  }
  return n;
}

/**
 * The roots under the isle: one broad crooked spike and six lesser ones, all point-down, hanging from the group's origin; scale
 * the group's y to their length. `rx` / `rz` the base's half width / depth.
 */
export function roots(mat: THREE.Material, rx: number, rz: number): THREE.Group {
  const g = new THREE.Group();
  const add = (seed: number, x: number, z: number, wide: number, len: number) => {
    const m = new THREE.Mesh(spike(seed, 7), mat);
    m.rotation.set(Math.PI, h(seed, 1, 3) * 3, 0);
    m.position.set(x, 0.02, z);
    m.scale.set(wide / 0.34, len, wide / 0.34 * (rz / rx));
    g.add(m);
  };
  add(61, 0, 0, rx * 0.5, 1);
  [-0.7, -0.42, -0.15, 0.2, 0.46, 0.72].forEach((u, j) => add(62 + j, u * rx, (h(j, 4, 9) - 0.2) * rz * 0.7, rx * (0.16 + 0.1 * h(j, 5, 9)), (0.5 + 0.4 * h(j, 6, 9)) * (1 - 0.4 * Math.abs(u))));
  return g;
}

const A = new THREE.Vector3();
const B = new THREE.Vector3();
/** A point of contour loop `k` at turn `u` 0..1, round `c`, radius `r` (depth squashed by `flat`), jagged by `seed`. */
function loopPoint(c: THREE.Vector3, r: number, flat: number, u: number, k: number, seed: number, out: THREE.Vector3) {
  const a = u * Math.PI * 2 + 0.6 * k;
  const j = Math.round(u * 34);
  const rr = r * (1 + 0.1 * Math.sin(3 * a + k * 1.7) + 0.05 * Math.sin(7 * a + seed) + 0.12 * (h(j, k, seed) - 0.5));
  return out.set(c.x + Math.cos(a) * rr, 0.03, c.z + Math.sin(a) * rr * flat);
}
/**
 * Contour loops on the ground round `c`: loop `k` (0 inside) has radius `radii[k]`, `draw[k]` 0..1 of it is drawn (it runs round from
 * the front), `gain[k]` its brightness; each segment is a bold core of half width `w` over a broad dim glow. Writes into `out` from
 * segment `n`; returns the next free segment.
 */
export function contours(out: Lines, n: number, c: THREE.Vector3, radii: number[], flat: number, draw: number[], gain: number[], seed: number, color: readonly [number, number, number], w = 0.05): number {
  const SEG = 34;
  radii.forEach((r, k) => {
    const g = gain[k]!;
    const shown = Math.floor(SEG * Math.min(1, draw[k]!));
    if (g <= 0.01 || shown <= 0) return;
    for (let s = 0; s < shown && n + 1 < out.max; s++) {
      // Run both ways from the front of the loop, so it opens toward the camera and closes behind the team.
      const half = s >> 1;
      // Broken here and there, like a fissure, never a clean ring.
      if (h(half * 2 + (s & 1), k, seed + 9) < 0.14) continue;
      const u0 = 0.25 + (s & 1 ? -1 : 1) * (half / SEG);
      const u1 = 0.25 + (s & 1 ? -1 : 1) * ((half + 1) / SEG);
      loopPoint(c, r, flat, u0, k, seed, A);
      loopPoint(c, r, flat, u1, k, seed, B);
      const ww = w * (0.8 + 0.5 * h(s, k, seed + 3));
      const b = g * (0.8 + 0.2 * h(s, k + 4, seed));
      out.put(n++, A, B, ww * 2, ww * 2, color[0] * 0.5, color[1] * 0.4, color[2] * 0.3, b * 0.35);
      out.put(n++, A, B, ww, ww, color[0], color[1], color[2], b);
    }
  });
  return n;
}
/** A point on contour loop `k` (for motes and dust rising off it). */
export const onContour = (c: THREE.Vector3, r: number, flat: number, u: number, k: number, seed: number, out: THREE.Vector3) => loopPoint(c, r, flat, u, k, seed, out);

/**
 * Defence chevrons round an ally standing at `feet`, kept outside its body (over the head and out at both sides), each climbing a
 * little and bobbing from `t0` until `until` (ms). Uses `2 × count` particles of `q` from `from`.
 */
export function guardArrows(q: Quads, from: number, count: number, seed: number, ms: number, t0: number, until: number, feet: THREE.Vector3, tall: number, color: Rgb, size: number) {
  for (let k = 0; k < count; k++) {
    const i = from + k * 2;
    const born = t0 + h(k, 0, seed) * 260;
    const a = smooth(born, born + 120, ms) * (1 - smooth(until - 200, until, ms));
    if (a <= 0.01) {
      q.hide(i);
      q.hide(i + 1);
      continue;
    }
    const col = k % 3;
    const climb = smooth(born, until, ms) * tall * 0.25 + 0.04 * tall * Math.sin(ms / 180 + k);
    const x = feet.x + (col === 2 ? (h(k, 1, seed) - 0.5) * tall * 0.6 : (col === 0 ? -1 : 1) * tall * (0.62 + 0.12 * h(k, 1, seed)));
    const y = (col === 2 ? tall * 1.3 : tall * (0.45 + 0.45 * h(k, 2, seed))) + climb;
    chevron(q, i, x, y, feet.z + 0.3, size * (0.85 + 0.3 * h(k, 3, seed)), color, a);
  }
}

/** A plus with a dark rim: the rim (particles `i`, `i + 1`) then the face (`i + 2`, `i + 3`) of the painted set `q`. */
export function rimmedPlus(q: Quads, i: number, x: number, y: number, z: number, s: number, rim: Rgb, face: Rgb, a: number) {
  plus(q, i, x, y, z, s * 1.3, rim, a);
  q.look(i, 15, 0, 0.5);
  q.look(i + 1, 15, Math.PI / 2, 0.5);
  plus(q, i + 2, x, y, z + 0.01, s, face, a);
}
