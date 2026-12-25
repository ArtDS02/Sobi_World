// Stacked-puff leaf crown of the object kit (docs/agent-loop/forest-3d/design5-lookdev.md §A2, replacing design4's Worley cells):
// as the lookdev pictures' clay view, a crown is MANY small leaf puffs overlapping each other on two levels — 3–6 seeded ellipsoid
// lobes (`seededLobes` / `styled`, so the four variants keep their own silhouettes), each carrying 3–6 puffs on its upper / outer
// cap (kit/puffs.ts `layPuffs`), plus a dark core ellipsoid inside so the gaps between puffs show dark leaves, never the ground.
// Each puff is a real 3D ball (decision 065) drawn on a plain icosahedron (20 triangles) that just holds it (its faces touch the
// ball): the shader (toon.ts `puff`) cuts the exact ball's cauliflower rim out of it by discard (kit/puffs.ts `puffRim`), shades
// the ball's exact normal and writes the ball's depth, so no facet shows at any Lod (C1b-3a v2: the 80-triangle rippled balls read
// as low-poly gems). Per vertex: `puffN` (the corner's radial direction), `puffC` (centre and radius; radius 0 on the core, which
// is drawn as its mesh), `puffInfo` (x base tone 0–2 — the core 4 —, y the sun spot flag, z / w the rim's arches and phase) and a
// normal mixed 0.75 / 0.25 from the ball's and its lobe's. Lod 1 keeps the same centres (at most `lodMax`); Lod 2 only the 5
// biggest top / rim puffs, no core. Pure geometry (no material, no picture); the same seed gives the same vertices.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GEO_SUN } from '../light';
import { OUTER_PHASE, TOP_S, layPuffs, mix32, rimOf, touches, type Ell, type Puff } from './puffs';
import { between, type Rng } from './shape';

export { crownTones, leafTint, lookdevTones, type CrownTones, type ToneSet } from './crownTones';

/** How plain a crown is drawn: 0 full, 1 plain (inside the packed wood, light quality), 2 plainest (the far margin woods). */
export type Lod = 0 | 1 | 2;

/** Triangles of a puff's holder (an icosahedron) at every Lod. */
export const PUFF_TRIS = 20;
/** A puff's normal's lean toward its lobe's (design5 §A2.5). */
export const LOBE_MIX = 0.25;
/** The core: this share of the lobes' extent, base tone 4 (T5). */
export const CORE = 0.55;
const CORE_TONE = 4;
/** The fraction a puff's base tone is moved by (its brightness, puffShader.ts BRIGHT_JIT per unit), never a whole tone. */
export const TONE_JIT = 0.3;
/** A puff is on the crown's silhouette (OUTER_PHASE) when it reaches OUTER_SIDE of the crown's widest reach from its axis, or
 *  within OUTER_TOP of the crown's height from its top or its bottom. */
export const OUTER_SIDE = 0.8;
export const OUTER_TOP = 0.25;
/** Puffs a Lod-2 crown keeps. */
export const FAR_PUFFS = 5;

/** One big lobe: centre and radii in unit crown space (the crown spans about −1 … 1). */
export interface Lobe { c: THREE.Vector3; r: THREE.Vector3; }

export interface PuffCrownOpts {
  lod: Lod;
  lobes: readonly Lobe[];
  /** Size of the fitted crown (x width, y height, z depth) and its bottom centre. */
  size: THREE.Vector3;
  at: THREE.Vector3;
  /** Puffs per lobe and puff diameter / crown width (design5 §A2.2). */
  perLobe: readonly [number, number];
  puff: readonly [number, number];
  /** Most puffs at Lod 0 (the triangle budget). */
  max: number;
  /** Cap of a lobe's puffs (radians) and its outward lean (kit/puffs.ts). */
  cap?: number;
  out?: number;
  /** Each lobe its own small core (a sapling's separate clumps) instead of one core for the crown. */
  clumps?: boolean;
  /** The core on the plainest ball (20 triangles) at every Lod: a bush's or a sapling's budget. */
  coreLow?: boolean;
  /** Base tone height bands (kit/puffs.ts). */
  bands?: readonly [number, number];
  /** Most puffs a Lod-1 copy keeps (its budget): the biggest top / rim ones, at the same centres. */
  lodMax?: number;
}

export interface PuffCrown {
  /** Non-indexed: position, normal, color (white), puffN, puffC (vec4: centre, radius), puffInfo (vec4). */
  geo: THREE.BufferGeometry;
  puffs: Puff[];
  /** The fitted lobes and cores. */
  lobes: Ell[];
  cores: Ell[];
}

/** The day sun (toward the sun): the spotted top puffs face it. */
export const PUFF_SUN = new THREE.Vector3(...GEO_SUN.day).normalize();

const balls = new Map<number, THREE.BufferGeometry>();
/** The welded unit icosahedron of a detail. */
function ball(detail: number): THREE.BufferGeometry {
  let g = balls.get(detail);
  if (!g) {
    const ico = new THREE.IcosahedronGeometry(1, detail);
    // A face up and one down: the holder of a puff then reaches no higher or lower than its ball (the kit's heights hold).
    const p = ico.getAttribute('position') as THREE.BufferAttribute;
    const n = new THREE.Vector3(0, 0, 0);
    for (let i = 0; i < 3; i += 1) n.add(new THREE.Vector3().fromBufferAttribute(p, i));
    ico.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(n.normalize(), new THREE.Vector3(0, 1, 0)));
    balls.set(detail, (g = mergeVertices(new THREE.BufferGeometry().setAttribute('position', ico.getAttribute('position')), 1e-5)));
  }
  return g;
}

/** The unit icosahedron's inradius (its faces' distance from the centre): a holder is scaled by 1 / HOLD so its faces touch the
 *  ball, and its outline on screen always covers the ball's disc. */
export const HOLD = (() => {
  const g = ball(0);
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  const idx = g.index!;
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  let m = 1;
  for (let t = 0; t < idx.count; t += 3) {
    a.fromBufferAttribute(p, idx.getX(t));
    b.fromBufferAttribute(p, idx.getX(t + 1)).sub(a);
    c.fromBufferAttribute(p, idx.getX(t + 2)).sub(a);
    m = Math.min(m, Math.abs(b.cross(c).normalize().dot(a)));
  }
  return m;
})();

/** How far a holder reaches sideways (x, z), share of its ball's radius (its height is the ball's: a face up and down). */
export const HOLD_SIDE = (() => { const p = ball(0).getAttribute('position') as THREE.BufferAttribute; let m = 0; for (let i = 0; i < p.count; i += 1) m = Math.max(m, Math.abs(p.getX(i)), Math.abs(p.getZ(i))); return m / HOLD; })();

type V3 = [number, number, number];

/** Builds a crown (see the header). */
export function puffCrown(r: Rng, o: PuffCrownOpts): PuffCrown {
  const W = o.size.x;
  const meanR = ((o.puff[0] + o.puff[1]) / 2) * W * 0.5;
  // The lobes fitted into the crown's box less the puffs' reach out of them.
  const lo = new THREE.Vector3(Infinity, Infinity, Infinity);
  const hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  for (const l of o.lobes) { lo.min(l.c.clone().sub(l.r)); hi.max(l.c.clone().add(l.r)); }
  const reach = 1.3 * Math.min(meanR, 0.45 * o.size.y);
  const inner = [o.size.x, o.size.y, o.size.z].map((s) => Math.max(s * 0.45, s - reach));
  const k = [inner[0]! / (hi.x - lo.x), inner[1]! / (hi.y - lo.y), inner[2]! / (hi.z - lo.z)];
  const c0 = lo.clone().add(hi).multiplyScalar(0.5);
  let lobes: Ell[] = o.lobes.map((l) => ({ c: [(l.c.x - c0.x) * k[0]! + o.at.x, (l.c.y - lo.y) * k[1]! + o.at.y + reach / 2, (l.c.z - c0.z) * k[2]! + o.at.z], r: [l.r.x * k[0]!, l.r.y * k[1]!, l.r.z * k[2]!] }));
  const mid: V3 = [o.at.x, o.at.y + o.size.y / 2, o.at.z];
  const seed = Math.floor(r() * 0xffffffff) >>> 0;
  let puffs = layPuffs(r, {
    lobes,
    perLobe: o.perLobe,
    size: o.puff,
    width: W,
    bottom: o.at.y,
    top: o.at.y + o.size.y,
    mid,
    cap: o.cap,
    out: o.out,
    max: o.max,
    maxR: 0.45 * o.size.y,
    bands: o.bands,
    sun: [PUFF_SUN.x, PUFF_SUN.y, PUFF_SUN.z],
  });
  // A puff touching no other is dropped (design5 A6 (10')).
  puffs = puffs.filter((p) => puffs.some((q) => q !== p && touches(p, q)));
  // Refit so the balls' bounds are the crown's size (centres scaled about their middle, radii kept), its bottom centre at `at`.
  // Each puff's own rim seed (kit/puffs.ts `rimOf`); the drawn rim never passes the ball's radius.
  const seedOf = new Map(puffs.map((p, i) => [p, (seed + Math.imul(i + 1, 0x9e3779b1)) >>> 0]));
  const sideOf = (a: number) => (a === 1 ? 1 : 0.5 + 0.5 * HOLD_SIDE);
  const ext = (a: number) => [Math.min(...puffs.map((p) => p.c[a]! - p.r * sideOf(a))), Math.max(...puffs.map((p) => p.c[a]! + p.r * sideOf(a))), Math.min(...puffs.map((p) => p.c[a]!)), Math.max(...puffs.map((p) => p.c[a]!))] as const;
  const want = [o.size.x, o.size.y, o.size.z];
  // Twice: balls too big for an axis (a low bush) are shrunk first, then the centres spread or drawn in to the size. The whole
  // twice more after the parted puffs are drawn back (C1b-3a v3: with fewer puffs a lobe's lone puff pulled in left a narrow crown).
  for (let round = 0; round < 2; round += 1) {
    for (let pass = 0; pass < 2; pass += 1) {
      const q = Math.min(1, ...[0, 1, 2].map((a) => { const [mn, mx] = ext(a); return (want[a]! * 0.98) / Math.max(1e-6, mx - mn); }));
      if (q < 1) for (const p of puffs) p.r *= q;
      const axes = [0, 1, 2].map((a) => { const [mn, mx, cmn, cmx] = ext(a); const f = cmx - cmn > 1e-6 ? Math.max(0.3, (want[a]! - (mx - mn - (cmx - cmn))) / (cmx - cmn)) : 1; return { f, mid: (cmn + cmx) / 2 }; });
      const move = (c: readonly number[]) => c.map((v, a) => (v - axes[a]!.mid) * axes[a]!.f + axes[a]!.mid) as V3;
      for (const p of puffs) p.c = move(p.c);
      lobes = lobes.map((l) => ({ c: move(l.c), r: l.r.map((v, a) => v * axes[a]!.f) as V3 }));
    }
    // The spread can part a puff from all others: it moves toward its nearest one until they overlap (design5 A6 (10')).
    for (const p of puffs) {
      if (puffs.some((q) => q !== p && touches(p, q))) continue;
      const near = puffs.filter((q) => q !== p).sort((a, b) => Math.hypot(a.c[0] - p.c[0], a.c[1] - p.c[1], a.c[2] - p.c[2]) - Math.hypot(b.c[0] - p.c[0], b.c[1] - p.c[1], b.c[2] - p.c[2]))[0];
      if (!near) continue;
      const d = Math.hypot(near.c[0] - p.c[0], near.c[1] - p.c[1], near.c[2] - p.c[2]);
      const t = 1 - (0.9 * (p.r + near.r)) / Math.max(1e-6, d);
      p.c = p.c.map((v, a) => v + (near.c[a]! - v) * t) as V3;
    }
  }
  const ex = [ext(0), ext(1), ext(2)];
  const shift = [o.at.x - (ex[0]![0] + ex[0]![1]) / 2, o.at.y - ex[1]![0], o.at.z - (ex[2]![0] + ex[2]![1]) / 2];
  const add = (c: readonly number[]) => [c[0]! + shift[0]!, c[1]! + shift[1]!, c[2]! + shift[2]!] as V3;
  for (const p of puffs) p.c = add(p.c);
  lobes = lobes.map((l) => ({ c: add(l.c), r: l.r }));
  // After the refit: the sun spot kept only on the final top puffs.
  const topS = (o.bands ?? [TOP_S])[0]!;
  for (const p of puffs) if ((p.c[1] - o.at.y) / o.size.y < topS) p.spot = 0;
  // The core inside the balls' bounds (CORE of their half size less a ball's reach), so it never shows past the crown.
  const bx = [0, 1, 2].map((a) => ext(a));
  const lo2 = bx.map((e) => e[0] + (e[1] - e[0]) * (1 - CORE) * 0.5);
  const hi2 = bx.map((e) => e[1] - (e[1] - e[0]) * (1 - CORE) * 0.5);
  const cores: Ell[] = o.clumps
    ? lobes.map((l) => ({ c: l.c, r: [0, 1, 2].map(() => Math.min(...l.r) * CORE) as V3 }))
    : [
        { c: lo2.map((v, a) => (v + hi2[a]!) / 2) as V3, r: lo2.map((v, a) => ((hi2[a]! - v) / 2) * CORE) as V3 },
      ];
  const most = o.lod === 2 ? FAR_PUFFS : o.lod === 1 ? (o.lodMax ?? Infinity) : Infinity;
  if (puffs.length > most) {
    const yTop = o.at.y + o.size.y;
    const score = (p: Puff) => p.r * (1 + (p.c[1] + p.r > yTop - 0.25 * o.size.y ? 0.5 : 0) + (Math.abs(p.c[0] - o.at.x) + p.r > W * 0.4 ? 0.5 : 0) - 0.5 * p.depth);
    const keep = new Set([...puffs].sort((a, b) => score(b) - score(a)).slice(0, most));
    puffs = puffs.filter((p) => keep.has(p));
  }
  const pos: number[] = [];
  const nor: number[] = [];
  const pn: number[] = [];
  const pc: number[] = [];
  const info: number[] = [];
  const v = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const ln = new THREE.Vector3();
  // `rad` > 0: a puff of that radius on its holder (scaled 1 / HOLD) with its rim; 0: the core, drawn as its mesh.
  const hd = (p: Puff) => Math.hypot(p.c[0] - o.at.x, p.c[2] - o.at.z) + p.r;
  const reachMax = Math.max(...puffs.map(hd));
  const topMax = Math.max(...puffs.map((p) => p.c[1] + p.r));
  const lowMin = Math.min(...puffs.map((p) => p.c[1] - p.r));
  const outer = (p: Puff) => hd(p) >= OUTER_SIDE * reachMax || p.c[1] + p.r >= topMax - OUTER_TOP * o.size.y || p.c[1] - p.r <= lowMin + OUTER_TOP * o.size.y;
  const emit = (unit: THREE.BufferGeometry, centre: readonly number[], radii: readonly number[], lobe: Ell, tone: number, spot: number, rad: number, s: number, edge = false) => {
    const up = unit.getAttribute('position') as THREE.BufferAttribute;
    const idx = unit.index!;
    const kk = rad > 0 ? 1 / HOLD : 1;
    const rim = rimOf(s);
    // Each puff a little lighter or darker than its tone (the fraction round the tone, toon.ts `puff`: ± BRIGHT_JIT), so no two match.
    const jit = rad > 0 ? ((mix32((s ^ 0x51ed2705) >>> 0) >>> 8) / 16777216 - 0.5) * 2 * TONE_JIT : 0;
    for (let t = 0; t < idx.count; t += 1) {
      v.fromBufferAttribute(up, idx.getX(t)).normalize();
      const p = [centre[0]! + v.x * radii[0]! * kk, centre[1]! + v.y * radii[1]! * kk, centre[2]! + v.z * radii[2]! * kk];
      dir.set(v.x / radii[0]!, v.y / radii[1]!, v.z / radii[2]!).normalize();
      ln.set((p[0]! - lobe.c[0]) / lobe.r[0] ** 2, (p[1]! - lobe.c[1]) / lobe.r[1] ** 2, (p[2]! - lobe.c[2]) / lobe.r[2] ** 2).normalize();
      const n = dir
        .clone()
        .multiplyScalar(1 - LOBE_MIX)
        .addScaledVector(ln, LOBE_MIX)
        .normalize();
      pos.push(p[0]!, p[1]!, p[2]!);
      nor.push(n.x, n.y, n.z);
      pn.push(v.x, v.y, v.z);
      pc.push(centre[0]!, centre[1]!, centre[2]!, rad);
      info.push(tone + jit, spot, rim.n, rim.phase + (edge ? OUTER_PHASE : 0));
    }
  };
  // Lod 2 (the far margin, light quality's deep wood) draws no core: within light quality's 270k frame (C1b-3a v2).
  if (o.lod < 2) for (const c of cores) emit(ball(o.lod === 0 && !o.coreLow && !o.clumps ? 1 : 0), c.c, c.r, c, CORE_TONE, 0, 0, seed);
  for (const p of puffs) emit(ball(0), p.c, [p.r, p.r, p.r], lobes[p.lobe]!, p.tone, p.spot, p.r, seedOf.get(p)!, outer(p));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(pos.length).fill(1), 3));
  geo.setAttribute('puffN', new THREE.Float32BufferAttribute(pn, 3));
  geo.setAttribute('puffC', new THREE.Float32BufferAttribute(pc, 4));
  geo.setAttribute('puffInfo', new THREE.Float32BufferAttribute(info, 4));
  return { geo, puffs, lobes, cores };
}

/** The fit from unit space to the crown's size, its bottom centre at `at`. */
export function fitter(lo: THREE.Vector3, hi: THREE.Vector3, size: THREE.Vector3, at: THREE.Vector3) {
  const c0 = lo.clone().add(hi).multiplyScalar(0.5);
  const sx = size.x / Math.max(1e-6, hi.x - lo.x);
  const sy = size.y / Math.max(1e-6, hi.y - lo.y);
  const sz = size.z / Math.max(1e-6, hi.z - lo.z);
  return (p: THREE.Vector3) => p.set((p.x - c0.x) * sx + at.x, (p.y - lo.y) * sy + at.y, (p.z - c0.z) * sz + at.z);
}

/**
 * Seeded lobes of a crown: `n` lobes, each its diameter 40–65 % of the crown's width, spread round the axis (one high on top when
 * `top`), their centres so the union stays round and joined. `wide` lays them out flatter (a canopy's roof, a bush's mound).
 */
export function seededLobes(r: Rng, n: number, o: { top?: boolean; wide?: boolean; spread?: number; style?: number } = {}): Lobe[] {
  const out: Lobe[] = [];
  const turn = r() * Math.PI * 2;
  const spread = o.spread ?? 0.42;
  const ring = o.top ? n - 1 : n;
  if (o.top) { const rad = between(r, 0.5, 0.62); out.push({ c: new THREE.Vector3(between(r, -0.1, 0.1), between(r, 0.3, 0.42), between(r, -0.1, 0.1)), r: new THREE.Vector3(rad, rad * between(r, 0.85, 1), rad) }); }
  for (let k = 0; k < ring; k += 1) {
    const a = turn + (k / ring) * Math.PI * 2 + between(r, -0.35, 0.35);
    const d = spread * between(r, 0.8, 1.15);
    const rad = between(r, 0.42, 0.62);
    const y = o.wide ? between(r, -0.08, 0.1) : between(r, -0.22, 0.12);
    out.push({ c: new THREE.Vector3(Math.cos(a) * d, y, Math.sin(a) * d), r: new THREE.Vector3(rad, rad * (o.wide ? between(r, 0.6, 0.75) : between(r, 0.85, 1.05)), rad) });
  }
  return styled(out, o.style ?? 0, !!o.wide);
}

/**
 * A crown's overall build, one per variant so the variants differ in silhouette: 0 round as seeded; 1 tall (the ring drawn in and
 * down, a big lobe on top); 2 two shoulders (two big lobes left and right, seen side on at yaw 0); 3 lopsided (the mass leaning
 * one way, a low lobe on the other side).
 */
function styled(ls: Lobe[], style: number, wide: boolean): Lobe[] {
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  if (style === 1) { for (const l of ls) l.c.set(l.c.x * 0.7, l.c.y - 0.12, l.c.z * 0.7); return [...ls, { c: v(0, wide ? 0.15 : 0.5, 0), r: v(0.58, wide ? 0.4 : 0.6, 0.58) }]; }
  if (style === 2)
    return [...ls.map((l) => ({ c: l.c.clone().multiplyScalar(0.6), r: l.r.clone().multiplyScalar(0.85) })), { c: v(0.58, 0.08, 0), r: v(0.5, wide ? 0.38 : 0.55, 0.5) }, { c: v(-0.58, 0.08, 0), r: v(0.5, wide ? 0.38 : 0.55, 0.5) }];
  if (style === 3) return [...ls.map((l) => ({ c: l.c.clone().add(v(0.22, 0.08, 0)), r: l.r })), { c: v(-0.5, -0.22, 0.05), r: v(0.45, wide ? 0.3 : 0.45, 0.45) }];
  return ls;
}
