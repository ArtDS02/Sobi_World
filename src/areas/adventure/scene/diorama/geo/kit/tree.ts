// The trees of the object kit (docs/agent-loop/forest-3d/design.md §B U2), each with its own silhouette:
// - oak: a flared trunk (8 sides, the lower 40 % of the height in view) with 3 roots, a "cauliflower" crown of 14–17 small dented
//   lumps each in its own tone with a lit fleck, the crown a little wider than tall, deeper one way than the other, leaning off the trunk;
// - pine: 3–4 stacked cones with a saw-toothed rim (10 teeth), much taller than wide, the tiers shifted off one axis;
// - canopy: a spreading tree, a thick trunk (10 sides) and 16–20 small lumps with flat bottoms making one wide, low roof;
// - grove: the area picture's landmark tree, a round cauliflower crown of 16–19 lumps held high on a tall flared trunk with roots,
//   its crown's underside round and half the height up, so the camera (pitch 52°) sees the trunk and its roots under it.
// Each lump shades from its own centre (radial normals), a round cel blob. The `lod` copy of an oak or a canopy (a tree inside the
// packed wood, its sides hidden by its neighbours; geo/placeRules.ts `inner`) keeps the crown's box but has 6–7 bigger, coarser
// lumps on a bare trunk stub, about a fifth of the triangles; `lod` 2 (the far margin woods) only 4–5 lumps.
// Colours come only from the measured palette (geo/palette.ts): darker lumps low, lighter on top, the trunk's bark.
import * as THREE from 'three';
import { PALETTE } from '../palette';
import { between, blob, fitTo, finish, lerp, limb, lin, meshOf, mix, part, type Part, type Rng } from './shape';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const bark = () => lin(PALETTE.trunk[1]);
const barkLight = () => lin(PALETTE.trunk[0]);

/** Bark: lighter on the side facing up and toward the sun's side, darker in the root folds. */
const barkPaint = (_p: THREE.Vector3, n: THREE.Vector3) => mix(bark(), barkLight(), 0.5 + 0.5 * n.y + 0.25 * -n.x);

/** A trunk from the ground to `top` (radius `rTop`), its foot flared to `rFoot`, with 3 roots reaching 1.3 × the foot's radius. */
export function trunkWithRoots(r: Rng, top: number, rFoot: number, rTop: number, sides: number): Part[] {
  const rMid = lerp(rFoot, rTop, 0.45);
  const g = new THREE.CylinderGeometry(1, 1, 1, sides, 3, true);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i += 1) {
    const s = pos.getY(i) + 0.5; // 0 foot … 1 top
    const rad = s < 1 / 3 ? lerp(rFoot, rMid, s * 3) : lerp(rMid, rTop, (s - 1 / 3) * 1.5);
    pos.setXYZ(i, pos.getX(i) * rad, s * top, pos.getZ(i) * rad);
  }
  const parts: Part[] = [part(g, barkPaint)];
  const turn = r() * Math.PI * 2;
  for (let k = 0; k < 3; k += 1) {
    const a = turn + (k * Math.PI * 2) / 3 + between(r, -0.3, 0.3);
    const dir = V(Math.cos(a), 0, Math.sin(a));
    const from = dir.clone().multiplyScalar(rFoot * 0.35).setY(rFoot * 1.6);
    const to = dir.clone().multiplyScalar(rFoot * 1.3 + rFoot * 0.35).setY(0);
    parts.push(part(limb(from, to, rFoot * 0.55, rFoot * 0.12, 5), barkPaint));
  }
  return parts;
}

type Lump = { at: THREE.Vector3; r: number };

/**
 * A lump's paint: its own tone from the height share of its centre (dark low, light on top) nudged a step either way by the seed, a
 * lit fleck on its upper face (the next lighter tone), its underside darker — so a crown reads as many lumps, not one ball.
 */
function crownPaint(r: Rng, share: number): (p: THREE.Vector3, n: THREE.Vector3) => THREE.Color {
  const tones = [lin(PALETTE.crownDark[0]), lin(PALETTE.crownMid[0]), lin(PALETTE.crownLight[0]), lin(PALETTE.crownLight[1])];
  const step = Math.min(2, Math.max(0, Math.floor(share * 3 + (r() - 0.5) * 1.2)));
  const base = tones[step]!;
  const fleck = tones[step + 1]!;
  return (_p, n) => (n.y > 0.6 ? mix(base, fleck, 0.55) : base.clone().multiplyScalar(n.y < -0.35 ? 0.7 : n.y < 0 ? 0.86 : 1));
}

/** Lumps of a round crown (unit space): a hidden core and the rest spread over its shell by the golden angle, top down. */
function roundLumps(r: Rng, n: number, grow = 1): Lump[] {
  const out: Lump[] = [{ at: V(0, 0, 0), r: 0.55 }];
  const turn = r() * Math.PI * 2;
  for (let k = 1; k < n; k += 1) {
    const y = 1 - ((k - 0.5) / (n - 1)) * 1.55;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const a = turn + k * 2.39996 + between(r, -0.2, 0.2);
    out.push({ at: V(Math.cos(a) * ring * 0.62, y * 0.5, Math.sin(a) * ring * 0.62), r: between(r, 0.28, 0.36) * grow });
  }
  return out;
}

/** Lumps of a wide, low roof (unit space): a sunflower spread over a disc, higher and bigger in the middle. */
function flatLumps(r: Rng, n: number, grow = 1): Lump[] {
  const out: Lump[] = [];
  const turn = r() * Math.PI * 2;
  for (let k = 0; k < n; k += 1) {
    const d = Math.sqrt((k + 0.5) / n) * 0.95;
    const a = turn + k * 2.39996 + between(r, -0.15, 0.15);
    out.push({ at: V(Math.cos(a) * d, 0.28 * (1 - d * d) + between(r, -0.04, 0.04), Math.sin(a) * d), r: between(r, 0.26, 0.34) * (1.15 - d * 0.3) * grow });
  }
  return out;
}

/** How plain a tree is drawn: 0 full, 1 plain (inside the packed wood), 2 plainest (the far margin woods). */
export type Lod = 0 | 1 | 2;
/** Sphere segments of a lump by Lod (the radial normals round the facets off). */
const SEG = [[7, 4], [7, 3], [6, 3]] as const;

/** The crown parts from lumps (each its own number), fitted into `size` with its bottom centre at `at`. */
function crown(r: Rng, ls: readonly Lump[], floor: number, size: THREE.Vector3, at: THREE.Vector3, lod: Lod = 0): Part[] {
  const ys = ls.map((l) => l.at.y + l.r);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const parts = ls.map((l, k) => part(blob(r, l.r, floor, SEG[lod]).translate(l.at.x, l.at.y, l.at.z), crownPaint(r, (l.at.y + l.r - lo) / Math.max(1e-6, hi - lo)), true, k + 1, true));
  fitTo(parts, size, at);
  return parts;
}

/** A plain trunk stub (5 sides, no roots) for a tree whose foot is hidden by its neighbours. */
function stub(top: number, rad: number): Part[] {
  return [part(new THREE.CylinderGeometry(rad * 0.7, rad, top, 5, 1, true).translate(0, top / 2, 0), barkPaint)];
}

/** Oak: `t` 0–1 picks the size in the kind's range, `aspect` = overall width / height at yaw 0; `lod` the plain copy. */
export function oak(r: Rng, t: number, aspect: number, lod: Lod = 0): THREE.BufferGeometry {
  const h = lerp(3.6, 4.6, t);
  const ch = h * 0.6; // crown height (the flared trunk shows below it); crown width / height = aspect / 0.6 (1.17–1.28)
  const cw = aspect * h;
  const lean = between(r, 0.05, 0.1) * cw * (r() < 0.5 ? -1 : 1);
  const n = lod ? 8 - lod * 2 : 14 + Math.floor(r() * 4);
  const rFoot = 0.22 * (h / 4);
  const trunk = lod ? stub(h - ch * 0.55, rFoot) : trunkWithRoots(r, h - ch * 0.55, rFoot, rFoot * 0.55, 8);
  const parts = [...trunk, ...crown(r, roundLumps(r, n, [1, 1.45, 1.75][lod]), -1, V(cw, ch, cw * between(r, 0.7, 0.76)), V(lean, h - ch, 0), lod)];
  return finish(parts);
}

/** One saw-toothed cone tier: 10 teeth (20 rim points), a bulge ring, a slightly hollow underside. */
function tier(rad: number, h: number, sag: number): THREE.BufferGeometry {
  const pos: number[] = [0, h, 0];
  const idx: number[] = [];
  const N = 20;
  for (let i = 0; i < N; i += 1) {
    const a = (i / N) * Math.PI * 2;
    pos.push(Math.cos(a) * rad * 0.52, h * 0.5, Math.sin(a) * rad * 0.52);
  }
  for (let i = 0; i < N; i += 1) {
    const a = (i / N) * Math.PI * 2;
    const tooth = i % 2 === 0;
    pos.push(Math.cos(a) * rad * (tooth ? 1 : 0.8), tooth ? -sag : 0, Math.sin(a) * rad * (tooth ? 1 : 0.8));
  }
  pos.push(0, h * 0.18, 0);
  const bottom = 1 + N * 2;
  for (let i = 0; i < N; i += 1) {
    const j = (i + 1) % N;
    idx.push(0, 1 + j, 1 + i);
    idx.push(1 + i, 1 + j, 1 + N + j, 1 + i, 1 + N + j, 1 + N + i);
    idx.push(bottom, 1 + N + i, 1 + N + j);
  }
  return meshOf(pos, idx);
}

/** Pine: `aspect` = width / height (≤ 0.5: at least twice as tall as wide). */
export function pine(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const h = lerp(4, 5.5, t);
  const w = aspect * h;
  const n = 3 + Math.floor(r() * 2);
  const rFoot = 0.16 * (h / 4.5);
  const parts = trunkWithRoots(r, h * 0.55, rFoot, rFoot * 0.6, 8);
  const tiers: Part[] = [];
  const y0 = h * 0.18;
  const span = h - y0;
  const step = span / (n + 0.6);
  for (let k = 0; k < n; k += 1) {
    const rad = (w / 2) * (1 - (k / n) * 0.62);
    const th = step * 1.6;
    const g = tier(rad, th, th * 0.08).translate((k % 2 ? 1 : -1) * w * 0.05, y0 + k * step, 0);
    const tone = k === n - 1 ? lin(PALETTE.crownMid[1]) : k === 0 ? lin(PALETTE.crownDark[1]) : lin(PALETTE.crownDark[0]);
    tiers.push(part(g, (_p, nn) => tone.clone().multiplyScalar(nn.y < -0.2 ? 0.72 : 1)));
  }
  // Fit the tiers to the width (x), the rest of the pine's height and a narrower depth (z).
  fitTo(tiers, V(w, h - y0, w * between(r, 0.72, 0.78)), V(between(r, -0.04, 0.04) * w, y0, 0));
  return finish([...parts, ...tiers]);
}

/** Canopy: a wide low roof of 16–20 flat-bottomed lumps on a thick trunk; `aspect` = width / height (≥ 1.6); `lod` the plain copy. */
export function canopy(r: Rng, t: number, aspect: number, lod: Lod = 0): THREE.BufferGeometry {
  const h = lerp(2.7, 3.2, t);
  const w = aspect * h;
  const ch = h * 0.5;
  const n = lod ? 9 - lod * 2 : 16 + Math.floor(r() * 5);
  const rFoot = 0.3 * (h / 3);
  const trunk = lod ? stub(h - ch * 0.5, rFoot) : trunkWithRoots(r, h - ch * 0.5, rFoot, rFoot * 0.62, 10);
  const parts = [...trunk, ...crown(r, flatLumps(r, n, [1, 1.5, 1.8][lod]), -0.25, V(w, ch, w * between(r, 0.7, 0.76)), V(between(r, -0.05, 0.05) * w, h - ch, 0), lod)];
  return finish(parts);
}

/** Grove (the landmark): `aspect` = overall width / height; a round crown on the upper half, a bare flared trunk below, no lean. */
export function grove(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const h = lerp(4.3, 4.7, t);
  const ch = h * 0.5;
  const cw = aspect * h;
  const n = 16 + Math.floor(r() * 4);
  const rFoot = 0.27 * (h / 4);
  const trunk = trunkWithRoots(r, h - ch * 0.5, rFoot, rFoot * 0.5, 8);
  // Narrower front to back (the camera reads the trunk under it), its lumps a little bigger than an oak's (a bigger crown).
  const parts = [...trunk, ...crown(r, roundLumps(r, n, 1.1), -1, V(cw, ch, cw * between(r, 0.7, 0.74)), V(0, h - ch, 0))];
  return finish(parts);
}
