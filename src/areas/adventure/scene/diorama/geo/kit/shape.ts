// Building blocks of the object kit (docs/agent-loop/forest-3d/design.md §B U2): a seeded random, palette colours in linear space,
// and the finish every kind goes through — raw parts (positions only) get their normals (smooth per part or flat), a colour per
// vertex, the contact shade over the lowest 15 % of the height, and are merged into one non-indexed geometry standing at y = 0.
// Pure geometry (no material, no picture), the same numbers for the same seed.
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type Rng = () => number;

/** A small seeded random (mulberry32), 0 ≤ r < 1. */
export function rngOf(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const between = (r: Rng, a: number, b: number) => lerp(a, b, r());

/** A palette colour (sRGB hex) as the linear colour vertex colours are read in. */
export const lin = (hex: number) => new THREE.Color(hex);

/** How a part is coloured: one colour, or one per vertex from its place and normal (shape space, after fitting). */
export type Paint = THREE.Color | ((p: THREE.Vector3, n: THREE.Vector3) => THREE.Color);

export interface Part {
  geo: THREE.BufferGeometry;
  paint: Paint;
  /** Smooth normals over the part (a blob, a trunk) or one per face (a leaf fold, a box). */
  smooth: boolean;
  /** Number of a crown lump (1, 2, …), 0 for the rest: written as the `lump` attribute (the turntable counts the lumps seen). */
  id?: number;
  /** Normals straight out of the part's own centre (an ellipsoid's), not from its faces: a low-poly lump then shades as a round
   *  cel blob, its facets hidden. */
  radial?: boolean;
  /** The geometry already carries its normals and colours (a one-mass crown, kit/crown.ts): kept as they are, `paint` unused. */
  keep?: boolean;
}

export const part = (geo: THREE.BufferGeometry, paint: Paint, smooth = true, id = 0, radial = false): Part => ({ geo, paint, smooth, id, radial });

/** Bounds of the parts' positions. */
export function boundsOf(parts: readonly Part[] | readonly THREE.BufferGeometry[]): THREE.Box3 {
  const box = new THREE.Box3();
  for (const p of parts) {
    const g = 'paint' in p ? p.geo : p;
    g.computeBoundingBox();
    if (g.boundingBox) box.union(g.boundingBox);
  }
  return box;
}

/** Moves and scales the parts' positions so their bounds become `size` (x, y, z), bottom centre at `at`. */
export function fitTo(parts: readonly Part[], size: THREE.Vector3, at: THREE.Vector3) {
  const b = boundsOf(parts);
  const s = b.getSize(new THREE.Vector3());
  const c = b.getCenter(new THREE.Vector3());
  const m = new THREE.Matrix4()
    .makeTranslation(at.x, at.y, at.z)
    .multiply(new THREE.Matrix4().makeScale(size.x / Math.max(1e-6, s.x), size.y / Math.max(1e-6, s.y), size.z / Math.max(1e-6, s.z)))
    .multiply(new THREE.Matrix4().makeTranslation(-c.x, -b.min.y, -c.z));
  for (const p of parts) p.geo.applyMatrix4(m);
}

/** A geometry from raw positions and triangle indices. */
export function meshOf(pos: readonly number[], idx: readonly number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex([...idx]);
  return g;
}

/** Only positions, so parts of any origin merge. */
function bare(g: THREE.BufferGeometry): THREE.BufferGeometry {
  for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  return g;
}

/** Normals of a part: smooth (shared corners welded first) or flat, then non-indexed. */
function normalsOf(p: Part): THREE.BufferGeometry {
  let g = bare(p.geo);
  if (p.radial) {
    g = g.index ? g.toNonIndexed() : g;
    radialNormals(g);
    return g;
  }
  if (p.smooth) {
    g = mergeVertices(g, 1e-4);
    g.computeVertexNormals();
    return g.index ? g.toNonIndexed() : g;
  }
  g = g.index ? g.toNonIndexed() : g;
  g.computeVertexNormals();
  return g;
}

/** Normals of an ellipsoid fitted to the part's bounds: (p − centre) / half-size², normalised. */
function radialNormals(g: THREE.BufferGeometry) {
  g.computeBoundingBox();
  const b = g.boundingBox!;
  const c = b.getCenter(new THREE.Vector3());
  const h = b.getSize(new THREE.Vector3()).multiplyScalar(0.5).max(new THREE.Vector3(1e-4, 1e-4, 1e-4));
  const pos = g.getAttribute('position');
  const nor = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i).sub(c).divide(h).divide(h);
    if (v.lengthSq() < 1e-12) v.set(0, 1, 0);
    v.normalize();
    nor.set([v.x, v.y, v.z], i * 3);
  }
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
}

export interface FinishOpts {
  /** Colour share left at the very foot (contact shade over the lowest 15 % of the height), 1 = none. */
  foot?: number;
  /** false: keep the parts where they are and skip the contact shade (a moving piece of a bigger object, e.g. a chest's lid). */
  ground?: boolean;
}

/** The finished geometry of a kind: one non-indexed mesh with position, normal and colour, its lowest point at y = 0. */
export function finish(parts: readonly Part[], o: FinishOpts = {}): THREE.BufferGeometry {
  const done: THREE.BufferGeometry[] = [];
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (const it of parts) {
    if (it.keep) {
      const g = it.geo.index ? it.geo.toNonIndexed() : it.geo;
      g.setAttribute('lump', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(it.id ?? 0), 1));
      done.push(g);
      continue;
    }
    const g = normalsOf(it);
    const pos = g.getAttribute('position');
    const nor = g.getAttribute('normal');
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i += 1) {
      p.fromBufferAttribute(pos, i);
      n.fromBufferAttribute(nor, i);
      const c = typeof it.paint === 'function' ? it.paint(p, n) : it.paint;
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('lump', new THREE.BufferAttribute(new Float32Array(pos.count).fill(it.id ?? 0), 1));
    done.push(g);
  }
  padAttributes(done);
  const all = mergeGeometries(done, false);
  if (!all) throw new Error('geo kit: parts do not merge');
  all.computeBoundingBox();
  const box = all.boundingBox!;
  if (o.ground === false) {
    all.computeBoundingSphere();
    return all;
  }
  // Read before the move: `translate` recomputes the bounding box in place (C1b-3a v3: the puff centres were left behind by a sunk
  // root's depth, so every ball's holder showed its flat faces past the cut rim — the polygon puffs).
  const minY = box.min.y;
  const h = Math.max(1e-6, box.max.y - minY);
  all.translate(0, -minY, 0);
  // A puff crown's centres move with it (the shader cuts each ball round its centre, kit/crown.ts).
  const pc = all.getAttribute('puffC') as THREE.BufferAttribute | undefined;
  if (pc) for (let i = 0; i < pc.count; i += 1) pc.setY(i, pc.getY(i) - minY);
  const foot = o.foot ?? 0.62;
  const pos = all.getAttribute('position');
  const col = all.getAttribute('color') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const s = Math.min(1, Math.max(0, pos.getY(i) / h));
    const k = s < 0.15 ? foot + (1 - foot) * (s / 0.15) : 1;
    col.setXYZ(i, col.getX(i) * k, col.getY(i) * k, col.getZ(i) * k);
  }
  all.computeBoundingBox();
  all.computeBoundingSphere();
  return all;
}

/** The value a part without an extra attribute takes: a crown's puff data (kit/crown.ts) — not a puff (`puffInfo.x` = −1) on a
 *  trunk or a branch. */
const PAD: Readonly<Record<string, readonly number[]>> = { puffN: [0, 1, 0], puffC: [0, 0, 0, 0], puffInfo: [-1, 0, 0, 0] };

/** Gives every part the attributes some part carries (merging needs one set), filled with PAD's value. */
function padAttributes(gs: THREE.BufferGeometry[]) {
  const names = new Map<string, number>();
  for (const g of gs) for (const [k, a] of Object.entries(g.attributes)) names.set(k, a.itemSize);
  for (const g of gs) {
    const count = g.getAttribute('position').count;
    for (const [k, size] of names) {
      if (g.getAttribute(k)) continue;
      const fill = PAD[k] ?? new Array<number>(size).fill(0);
      const arr = new Float32Array(count * size);
      for (let i = 0; i < count; i += 1) arr.set(fill, i * size);
      g.setAttribute(k, new THREE.BufferAttribute(arr, size));
    }
  }
}

/** Triangles of a finished (non-indexed) or indexed geometry. */
export function trianglesOf(g: THREE.BufferGeometry): number {
  return (g.index ? g.index.count : g.getAttribute('position').count) / 3;
}

/**
 * Pushes every corner of `g` in or out by its own seeded share (1 ± `amp`), keyed on where the corner is, so the faces sharing it
 * stay joined; corners below `floor` (y, before the push) are pressed flat.
 */
export function dent(g: THREE.BufferGeometry, r: Rng, amp: number, floor = -Infinity): THREE.BufferGeometry {
  const pos = g.getAttribute('position');
  const by = new Map<string, number>();
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const key = `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`;
    let k = by.get(key);
    if (k === undefined) by.set(key, (k = 1 + (r() * 2 - 1) * amp));
    pos.setXYZ(i, x * k, Math.max(floor, y) * k, z * k);
  }
  return g;
}

/**
 * A lump of a crown: a low sphere (7 × 5, 56 triangles; `seg` [5, 4] 30) dented ±8 % by the seed, so the outline is knobbly and no
 * two lumps match, the part below `floor` (share of its radius) pressed flat.
 */
export function blob(r: Rng, rad: number, floor = -1, seg: readonly [number, number] = [7, 5]): THREE.BufferGeometry {
  return dent(new THREE.SphereGeometry(1, seg[0], seg[1]), r, 0.08, floor).scale(rad, rad, rad);
}

/** A tapering cylinder from `a` to `b` (radii ra at a, rb at b), open ended. */
export function limb(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, sides: number, rows = 1): THREE.BufferGeometry {
  const d = new THREE.Vector3().subVectors(b, a);
  const g = new THREE.CylinderGeometry(rb, ra, d.length(), sides, rows, true).translate(0, d.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  return g.translate(a.x, a.y, a.z);
}

/** Colour mixed toward `b` by `t`. */
export const mix = (a: THREE.Color, b: THREE.Color, t: number) => a.clone().lerp(b, Math.min(1, Math.max(0, t)));
