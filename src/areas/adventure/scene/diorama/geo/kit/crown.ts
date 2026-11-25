// One-mass leaf crown of the object kit (docs/agent-loop/forest-3d/design4.md §A2, after design3-trees.md §A2): the picture's
// trees read as ONE cauliflower mass whose surface is 12–22 middling leaf clusters, each with its own sunlit top and shaded side,
// parted by thin dark gaps, the silhouette rippling with those same clusters. A crown is one welded icosphere (by Lod), never a heap
// of separate balls:
// - envelope: 3–6 seeded ellipsoid "lobes"; the radius toward a direction is the smooth maximum (k = 0.35 R) of the lobes' far ray
//   hits, so the big lobes only set the outline's overall shape;
// - leaf cells (kit/cells.ts): a 3D Worley field in the fitted crown's space, cells `cell` × the crown's width, offset by the crown's
//   seed; each vertex keeps its cell-space point (`cellP`, xyz, w = 1 on a crown) for the shader (toon.ts `cells`), and the radius
//   swells r(u) = env(u)·(1 + a·dome(F1)) round each feature point, so the rim ripples with the clusters (the ink shell follows);
// - normals: the mesh's own mixed 0.35 / 0.65 with the envelope's; the shader then tips each cluster into its own dome;
// - colour: by height in the crown (dark → mid → light → lighter), the grooves between big lobes a little darker; the plain path
//   (Lod ≥ 1, light quality) reads the gaps and sunlit flecks baked from the same cells (`cellBake`: gap factor, fleck share).
// Pure geometry (no material, no picture); the same seed gives the same vertices.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GEO_SUN } from '../light';
import { FLECK_R, FLECK_SHARE, FLECK_SUN, GAP_DARK, GAP_W, cellsAt, dome, pickOf, shareOf } from './cells';
import { toneAt, type CrownTones } from './crownTones';
import { between, type Rng } from './shape';

export { crownTones, leafTint, type CrownTones, type ToneSet } from './crownTones';

/** How plain a crown is drawn: 0 full, 1 plain (inside the packed wood), 2 plainest (the far margin woods). */
export type Lod = 0 | 1 | 2;

/** Icosahedron detail (three's linear subdivision: 20·(d+1)² faces) by Lod: 1280 / 320 / 80 triangles (a crown may ask its own,
 *  `CrownOpts.detail`, so that a cluster's diameter spans ≥ 4 vertices). */
const DETAIL = [7, 3, 1] as const;
/** Triangles of a crown by Lod (the default detail). */
export const CROWN_TRIS = [1280, 320, 80] as const;
/** Triangles of an icosphere of a detail. */
export const trisOf = (detail: number) => 20 * (detail + 1) ** 2;

/** Normal mix toward the envelope's. */
const ENV_MIX = 0.65;
/** Darkening at the bottom of a groove between two big lobes (soft: the lobes are only the outline now). */
const GROOVE = 0.08;
/** Smooth-maximum width, share of the crown's unit radius (design4 §A2.2: k = 0.35 R). */
const SMOOTH = 0.35;
/** Default cell size (share of the crown's width) and rim swell (share of the radius), design4 §A2.1–2. */
export const CELL = 0.22;
export const SWELL = 0.08;
/** The fleck's spot sits this far (cells) from the cluster's middle toward the sun (its sunlit top). */
export const FLECK_SHIFT = 0.2;
/** The baked path's gap is wider than the shader's (a vertex rarely lands right on a border), by Lod. */
const BAKE_GAP = [1.6, 2.4, 2.4] as const;

/** One big lobe: centre and radii in unit crown space (the crown spans about −1 … 1). */
export interface Lobe {
  c: THREE.Vector3;
  r: THREE.Vector3;
}

export interface CrownOpts {
  lod: Lod;
  lobes: readonly Lobe[];
  /** Underside pressed flat below this (unit space, e.g. −0.7). */
  floor: number;
  /** Size of the fitted crown (x width, y height, z depth) and its bottom centre. */
  size: THREE.Vector3;
  at: THREE.Vector3;
  tones: CrownTones;
  /** Sunlit flecks baked for the plain path (default on). */
  flecks?: boolean;
  /** Icosphere detail of the mesh (default by Lod). */
  detail?: number;
  /** Cell size, share of the crown's width (default CELL), and the rim's swell (default SWELL). */
  cell?: number;
  swell?: number;
}

export interface Crown {
  /** Indexed, welded: position, normal (mixed), color, cellP (vec4), cellBake (vec2). */
  geo: THREE.BufferGeometry;
  /** The envelope's normal per vertex (the test checks the mixed normal stays near it). */
  envNormal: Float32Array;
  /** Cell size (world units of the fitted crown) and the cell-space offset (cellP = position before the swell / size + offset). */
  cellSize: number;
  offset: THREE.Vector3;
  /** Distinct cells whose rim dome shows on the surface (F1 < 0.5 at some vertex). */
  cells: number;
  /** The swell each vertex took (1 + a·dome), for the test. */
  swell: Float32Array;
}

/** Far hit of the ray from the origin along unit `u` with a lobe (a miss reads the ray's closest approach, so it stays continuous). */
function hit(u: THREE.Vector3, l: Lobe): number {
  const ux = u.x / l.r.x;
  const uy = u.y / l.r.y;
  const uz = u.z / l.r.z;
  const cx = l.c.x / l.r.x;
  const cy = l.c.y / l.r.y;
  const cz = l.c.z / l.r.z;
  const a = ux * ux + uy * uy + uz * uz;
  const b = ux * cx + uy * cy + uz * cz;
  const c = cx * cx + cy * cy + cz * cz - 1;
  return (b + Math.sqrt(Math.max(0, b * b - a * c))) / a;
}

const smoothstep = (a: number, b: number, x: number) => ((t) => t * t * (3 - 2 * t))(Math.min(1, Math.max(0, (x - a) / (b - a))));

/** Polynomial smooth maximum of width k. */
function smax(a: number, b: number, k: number): number {
  const h = Math.min(1, Math.max(0, 0.5 + (0.5 * (b - a)) / k));
  return a + (b - a) * h + k * h * (1 - h);
}

/** Envelope radius toward `u`, and the ratio of the two strongest lobe hits (≈ 1 on a groove between lobes). */
function envelope(u: THREE.Vector3, lobes: readonly Lobe[]): { r: number; seam: number } {
  let r = 0;
  let best = 0;
  let next = 0;
  lobes.forEach((l, i) => {
    const t = Math.max(0.05, hit(u, l));
    r = i === 0 ? t : smax(r, t, SMOOTH);
    if (t > best) {
      next = best;
      best = t;
    } else if (t > next) next = t;
  });
  return { r, seam: best > 0 ? next / best : 0 };
}

/** The sun's direction the baked flecks face (the day sun, as the crowns were always lit). */
export const CELL_SUN = new THREE.Vector3(...GEO_SUN.day).normalize();

/** Builds a crown (see the header). */
export function crownMesh(r: Rng, o: CrownOpts): Crown {
  const cellShare = o.cell ?? CELL;
  const swell = o.swell ?? SWELL;
  const offset = new THREE.Vector3(between(r, 0, 64), between(r, 0, 64), between(r, 0, 64)).floor().addScalar(0.37);
  const bare = new THREE.BufferGeometry().setAttribute('position', new THREE.IcosahedronGeometry(1, o.detail ?? DETAIL[o.lod]).getAttribute('position'));
  const geo = mergeVertices(bare, 1e-5);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const n = pos.count;
  const flat = (p: THREE.Vector3) => p.setY(Math.max(o.floor, p.y));
  // Unit space: the flattened envelope; then fitted to the size, its bottom at `at` (the cells live in this fitted space).
  const raw = new Float32Array(n * 3);
  const seams = new Float32Array(n);
  const lo = new THREE.Vector3(Infinity, Infinity, Infinity);
  const hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  const u = new THREE.Vector3();
  for (let i = 0; i < n; i += 1) {
    u.fromBufferAttribute(pos, i).normalize();
    const env = envelope(u, o.lobes);
    const p = flat(u.clone().multiplyScalar(env.r));
    raw.set([p.x, p.y, p.z], i * 3);
    lo.min(p);
    hi.max(p);
    seams[i] = env.seam;
  }
  const fit = fitter(lo, hi, o.size, o.at);
  const s = Math.max(1e-6, cellShare * o.size.x);
  const mid = new THREE.Vector3(o.at.x, o.at.y + o.size.y / 2, o.at.z);
  const cellP = new Float32Array(n * 4);
  const bake = new Float32Array(n * 2);
  const envN = new Float32Array(n * 3);
  const shown = new Set<number>();
  const p = new THREE.Vector3();
  const q = new THREE.Vector3();
  const t = new THREE.Vector3();
  const sunT = new THREE.Vector3();
  const gapW = GAP_W * BAKE_GAP[o.lod];
  const swelled = new Float32Array(n);
  const lo2 = new THREE.Vector3(Infinity, Infinity, Infinity);
  const hi2 = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  for (let i = 0; i < n; i += 1) {
    const en = envNormalAt(u.fromBufferAttribute(pos, i).normalize(), o.lobes, flat, fit);
    envN.set([en.x, en.y, en.z], i * 3);
    fit(p.fromArray(raw, i * 3));
    q.copy(p).divideScalar(s).add(offset);
    const c = cellsAt(q.x, q.y, q.z, 0);
    cellP.set([q.x, q.y, q.z, 1], i * 4);
    const d = dome(c.f1);
    if (d > 0) shown.add(c.id);
    // The rim's swell: outward from the crown's middle, so the silhouette bulges with each cluster.
    swelled[i] = 1 + swell * d;
    p.sub(mid).multiplyScalar(swelled[i]!).add(mid);
    pos.setXYZ(i, p.x, p.y, p.z);
    lo2.min(p);
    hi2.max(p);
    // Baked gap and fleck (the plain path): the shader's rules (toon.ts), sampled on the vertices.
    const gap = GAP_DARK + (1 - GAP_DARK) * smoothstep(0, gapW, c.f2 - c.f1);
    let fl = 0;
    if ((o.flecks ?? true) && en.dot(CELL_SUN) > FLECK_SUN && pickOf(c.id) < FLECK_SHARE) {
      t.set(q.x - c.centre[0], q.y - c.centre[1], q.z - c.centre[2]);
      t.addScaledVector(en, -t.dot(en));
      sunT.copy(CELL_SUN).addScaledVector(en, -CELL_SUN.dot(en)).multiplyScalar(FLECK_SHIFT);
      const rad = FLECK_R[0] + (FLECK_R[1] - FLECK_R[0]) * shareOf(c.id);
      // A vertex samples the spot coarsely: the baked spot is read 1.6 × wider so it lands on a corner.
      fl = 0.85 * (1 - smoothstep(rad, rad * 1.6, t.sub(sunT).length()));
    }
    bake.set([gap, fl], i * 2);
  }
  // Fitted once more so the swollen crown keeps its exact size (the cell points stay with their vertices).
  const refit = fitter(lo2, hi2, o.size, o.at);
  for (let i = 0; i < n; i += 1) {
    refit(p.fromBufferAttribute(pos, i));
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  geo.computeVertexNormals();
  const nor = geo.getAttribute('normal') as THREE.BufferAttribute;
  const col = new Float32Array(n * 3);
  const m = new THREE.Vector3();
  const e = new THREE.Vector3();
  const h = Math.max(1e-6, o.size.y);
  for (let i = 0; i < n; i += 1) {
    e.fromArray(envN, i * 3);
    m.fromBufferAttribute(nor, i).lerp(e, ENV_MIX).normalize();
    nor.setXYZ(i, m.x, m.y, m.z);
    const sh = Math.min(1, Math.max(0, (pos.getY(i) - o.at.y) / h));
    const c = toneAt(o.tones, sh);
    // The groove between two big lobes: darker by up to GROOVE, fading in over the lobes' hits within 20 % of each other.
    c.multiplyScalar(1 - GROOVE * smoothstep(0.8, 0.99, seams[i]!));
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('cellP', new THREE.BufferAttribute(cellP, 4));
  geo.setAttribute('cellBake', new THREE.BufferAttribute(bake, 2));
  return { geo, envNormal: envN, cellSize: s, offset, cells: shown.size, swell: swelled };
}

/** The fit from unit space to the crown's size, its bottom centre at `at`. */
function fitter(lo: THREE.Vector3, hi: THREE.Vector3, size: THREE.Vector3, at: THREE.Vector3) {
  const c0 = lo.clone().add(hi).multiplyScalar(0.5);
  const sx = size.x / Math.max(1e-6, hi.x - lo.x);
  const sy = size.y / Math.max(1e-6, hi.y - lo.y);
  const sz = size.z / Math.max(1e-6, hi.z - lo.z);
  return (p: THREE.Vector3) => p.set((p.x - c0.x) * sx + at.x, (p.y - lo.y) * sy + at.y, (p.z - c0.z) * sz + at.z);
}

/** The fitted envelope's normal toward unit direction `u` (finite differences on the surface u ↦ fit(flat(env(u)·u))). */
function envNormalAt(u: THREE.Vector3, lobes: readonly Lobe[], flat: (p: THREE.Vector3) => THREE.Vector3, fit: (p: THREE.Vector3) => THREE.Vector3): THREE.Vector3 {
  const a = Math.abs(u.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const t1 = new THREE.Vector3().crossVectors(u, a).normalize();
  const t2 = new THREE.Vector3().crossVectors(u, t1).normalize();
  const eps = 0.02;
  const at = (d: THREE.Vector3) => {
    const w = d.clone().normalize();
    return fit(flat(w.multiplyScalar(envelope(w, lobes).r)));
  };
  const p1 = at(u.clone().addScaledVector(t1, eps)).sub(at(u.clone().addScaledVector(t1, -eps)));
  const p2 = at(u.clone().addScaledVector(t2, eps)).sub(at(u.clone().addScaledVector(t2, -eps)));
  const nn = new THREE.Vector3().crossVectors(p1, p2);
  if (nn.lengthSq() < 1e-14) return u.clone();
  nn.normalize();
  // Outward: the same side as the direction itself (the flat underside's normal points down).
  const out = at(u.clone());
  const c = fit(new THREE.Vector3(0, 0, 0));
  if (nn.dot(out.sub(c)) < 0) nn.negate();
  return nn;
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
  if (o.top) {
    const rad = between(r, 0.5, 0.62);
    out.push({ c: new THREE.Vector3(between(r, -0.1, 0.1), between(r, 0.3, 0.42), between(r, -0.1, 0.1)), r: new THREE.Vector3(rad, rad * between(r, 0.85, 1), rad) });
  }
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
  if (style === 1) {
    for (const l of ls) l.c.set(l.c.x * 0.7, l.c.y - 0.12, l.c.z * 0.7);
    return [...ls, { c: v(0, wide ? 0.15 : 0.5, 0), r: v(0.58, wide ? 0.4 : 0.6, 0.58) }];
  }
  if (style === 2) return [...ls.map((l) => ({ c: l.c.clone().multiplyScalar(0.6), r: l.r.clone().multiplyScalar(0.85) })), { c: v(0.58, 0.08, 0), r: v(0.5, wide ? 0.38 : 0.55, 0.5) }, { c: v(-0.58, 0.08, 0), r: v(0.5, wide ? 0.38 : 0.55, 0.5) }];
  if (style === 3) return [...ls.map((l) => ({ c: l.c.clone().add(v(0.22, 0.08, 0)), r: l.r })), { c: v(-0.5, -0.22, 0.05), r: v(0.45, wide ? 0.3 : 0.45, 0.45) }];
  return ls;
}
