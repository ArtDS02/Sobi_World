// One-mass leaf crown of the object kit (docs/agent-loop/forest-3d/design3-trees.md §A2): the picture's trees read as ONE
// cauliflower mass, a few big joined lobes with a rim of small round bumps, so a crown is one welded icosphere (1280 / 320 / 80
// triangles by Lod), never a heap of separate balls:
// - envelope: 3–6 seeded ellipsoid "lobes"; the radius toward a direction is the smooth maximum (k = 0.25 R) of the lobes' far
//   ray hits, so the lobes join with shallow grooves between them;
// - bumps: 60–90 centres spread over the sphere (Fibonacci, jittered ±0.2 of their spacing ρ) swell the radius by up to 7 % round
//   each centre (a knob 0.55 ρ in radius), a rim of round knobs with shallow gaps; the underside is pressed flat;
// - normals: the mesh's own normal mixed 0.35 / 0.65 with the envelope's (no bumps), so the toon light parts the big lobes and the
//   small bumps show only on the rim and in the colour;
// - colour: by height in the crown (dark → mid → light → lighter), round sunlit flecks (the lightest tone) on the bumps facing the
//   sun, the grooves between lobes softly darker (the picture's few short dark strokes inside a crown).
// Pure geometry (no material, no picture); the same seed gives the same vertices.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GEO_SUN } from '../light';
import { toneAt, type CrownTones } from './crownTones';
import { between, type Rng } from './shape';

export { crownTones, leafTint, type CrownTones, type ToneSet } from './crownTones';

/** How plain a crown is drawn: 0 full, 1 plain (inside the packed wood), 2 plainest (the far margin woods). */
export type Lod = 0 | 1 | 2;

/** Icosahedron detail (three's linear subdivision: 20·(d+1)² faces) giving 1280 / 320 / 80 triangles by Lod (a crown may ask its
 *  own, `CrownOpts.detail`: the near trees' toothed rim, U3c v2). */
const DETAIL = [7, 3, 1] as const;
/** Triangles of a crown by Lod (the default detail). */
export const CROWN_TRIS = [1280, 320, 80] as const;
/** Triangles of an icosphere of a detail. */
export const trisOf = (detail: number) => 20 * (detail + 1) ** 2;

/** Bump swell (share of the envelope's radius) and the normal mix toward the envelope's. */
const [SWELL, ENV_MIX] = [0.07, 0.65];
/** A knob's radius, share of the centres' spacing. */
const KNOB = 0.55;
/** How far a fleck's centre moves to the fleck tone (0.8 drew L* steps over 12 at a small fleck, U3c v2 check 3). */
const FLECK = 0.55;
/** Share of the sunlit lattice knobs that carry a fleck. */
const FLECK_SHARE = 0.22;
/** Darkening at the bottom of a groove between two lobes. */
const GROOVE = 0.14;
/** Smooth-maximum width, share of the crown's unit radius. */
const SMOOTH = 0.16;

/** One big lobe: centre and radii in unit crown space (the crown spans about −1 … 1). */
export interface Lobe {
  c: THREE.Vector3;
  r: THREE.Vector3;
}

export interface CrownOpts {
  lod: Lod;
  lobes: readonly Lobe[];
  /** Bump centres, 60–90. */
  bumps: number;
  /** Underside pressed flat below this (unit space, e.g. −0.7). */
  floor: number;
  /** Size of the fitted crown (x width, y height, z depth) and its bottom centre. */
  size: THREE.Vector3;
  at: THREE.Vector3;
  tones: CrownTones;
  /** Sunlit flecks (default: the full crown only). */
  flecks?: boolean;
  /** Icosphere detail of the mesh (default by Lod). */
  detail?: number;
  /**
   * Bump centres on a lattice instead of the Fibonacci spread: the vertices of an icosphere of this detail, whose subdivision
   * divides the mesh's (detail + 1 a multiple of lattice + 1), so every centre is a mesh vertex and the vertex halfway between two
   * centres the gap: the finest rim of round knobs a mesh can carry (U3c v2: the picture's 20–32 rim teeth). Each knob its own
   * swell (0.7–1.2 ×) so the rim is not regular.
   */
  lattice?: number;
  /** Bump swell (share of the envelope's radius) and knob radius (share of the spacing), defaults SWELL / KNOB. */
  swell?: number;
  knob?: number;
}

export interface Crown {
  /** Indexed, welded: position, normal (mixed), color. */
  geo: THREE.BufferGeometry;
  /** The envelope's normal per vertex (the test checks the mixed normal stays near it). */
  envNormal: Float32Array;
  /** Bump centres used. */
  bumps: number;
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

/** The vertices of an icosphere of `detail` (unit, welded): a lattice of bump centres. */
export function latticeCentres(detail: number): THREE.Vector3[] {
  const g = mergeVertices(new THREE.BufferGeometry().setAttribute('position', new THREE.IcosahedronGeometry(1, detail).getAttribute('position')), 1e-5);
  const pos = g.getAttribute('position');
  return Array.from({ length: pos.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(pos, i).normalize());
}

/** Fibonacci points on the unit sphere, each moved by up to ±0.2 of their spacing. */
export function bumpCentres(r: Rng, n: number): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  const spacing = Math.sqrt((4 * Math.PI) / n);
  for (let k = 0; k < n; k += 1) {
    const y = 1 - ((k + 0.5) * 2) / n;
    const ring = Math.sqrt(1 - y * y);
    const a = k * 2.39996323;
    const p = new THREE.Vector3(Math.cos(a) * ring, y, Math.sin(a) * ring);
    const j = new THREE.Vector3(between(r, -1, 1), between(r, -1, 1), between(r, -1, 1)).multiplyScalar(0.2 * spacing);
    out.push(p.add(j).normalize());
  }
  return out;
}

/** Builds a crown (see the header). */
export function crownMesh(r: Rng, o: CrownOpts): Crown {
  const centres = o.lattice !== undefined ? latticeCentres(o.lattice) : bumpCentres(r, o.bumps);
  const amp = centres.map(() => (o.lattice !== undefined ? between(r, 0.6, 1.25) : 1));
  const swell = o.swell ?? SWELL;
  // ρ = the centres' spacing; a knob's own radius is a little over half of it, so neighbouring knobs meet in a shallow gap and the
  // rim reads as round knobs (with ρ itself the knobs overlap and the swell evens out to a 2 % ripple).
  const rho = Math.sqrt((4 * Math.PI) / centres.length);
  const knob = rho * (o.knob ?? KNOB);
  const bare = new THREE.BufferGeometry().setAttribute('position', new THREE.IcosahedronGeometry(1, o.detail ?? DETAIL[o.lod]).getAttribute('position'));
  const geo = mergeVertices(bare, 1e-5);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const n = pos.count;
  // Unit space first: the bumped, flattened surface; then fitted exactly to the size (bumps included), its bottom at `at`.
  const flat = (p: THREE.Vector3) => p.setY(Math.max(o.floor, p.y));
  const raw = new Float32Array(n * 3);
  const seams = new Float32Array(n);
  const near = new Float32Array(n);
  const nearest = new Uint16Array(n);
  const lo = new THREE.Vector3(Infinity, Infinity, Infinity);
  const hi = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  const u = new THREE.Vector3();
  for (let i = 0; i < n; i += 1) {
    u.fromBufferAttribute(pos, i).normalize();
    const env = envelope(u, o.lobes);
    let d1 = Infinity;
    let at = 0;
    centres.forEach((c, k) => {
      const d = Math.acos(Math.min(1, Math.max(-1, c.dot(u))));
      if (d < d1) {
        d1 = d;
        at = k;
      }
    });
    const p = flat(u.clone().multiplyScalar(env.r * (1 + swell * amp[at]! * Math.max(0, 1 - (d1 / knob) ** 2))));
    raw.set([p.x, p.y, p.z], i * 3);
    lo.min(p);
    hi.max(p);
    seams[i] = env.seam;
    near[i] = d1 / rho;
    nearest[i] = at;
  }
  const c0 = lo.clone().add(hi).multiplyScalar(0.5);
  const sx = o.size.x / Math.max(1e-6, hi.x - lo.x);
  const sy = o.size.y / Math.max(1e-6, hi.y - lo.y);
  const sz = o.size.z / Math.max(1e-6, hi.z - lo.z);
  const fit = (p: THREE.Vector3) => p.set((p.x - c0.x) * sx + o.at.x, (p.y - lo.y) * sy + o.at.y, (p.z - c0.z) * sz + o.at.z);
  const sun = new THREE.Vector3(...GEO_SUN.day).add(new THREE.Vector3(0, 1, 0)).normalize();
  // A bump faces the sun when the envelope's normal at its centre does.
  // On a lattice every knob is one mesh corner: a fleck on a seeded share of the sunlit ones only, so they scatter (not a grid).
  const lit = centres.map((c) => envNormalAt(c, o.lobes, flat, fit).dot(sun) > 0.55 && (o.lattice === undefined || r() < FLECK_SHARE));
  const envN = new Float32Array(n * 3);
  const fleck = new Uint8Array(n);
  const p = new THREE.Vector3();
  for (let i = 0; i < n; i += 1) {
    const en = envNormalAt(u.fromBufferAttribute(pos, i).normalize(), o.lobes, flat, fit);
    fit(p.fromArray(raw, i * 3));
    pos.setXYZ(i, p.x, p.y, p.z);
    envN.set([en.x, en.y, en.z], i * 3);
    fleck[i] = lit[nearest[i]!] ? 1 : 0;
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
    const s = Math.min(1, Math.max(0, (pos.getY(i) - o.at.y) / h));
    const c = toneAt(o.tones, s);
    // A sunlit fleck: small, full within 0.2 ρ of its knob's centre, gone by 0.38 ρ (about one mesh corner per fleck).
    // The plain copies (Lod ≥ 1) keep no flecks: on their coarse mesh a fleck would spread into a blotch.
    if (fleck[i] && s > 0.35 && (o.flecks ?? o.lod === 0)) c.lerp(o.tones.fleck, FLECK * (1 - smoothstep(o.lattice !== undefined ? 0.3 : 0.2, o.lattice !== undefined ? 0.45 : 0.38, near[i]!)));
    // The groove between two lobes: darker by up to GROOVE, fading in smoothly over the lobes' hits within 20 % of each other
    // (U3c v2 check 3: no L* step over 12 across a groove; a hard × 0.8 drew a step).
    c.multiplyScalar(1 - GROOVE * smoothstep(0.8, 0.99, seams[i]!));
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return { geo, envNormal: envN, bumps: centres.length };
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
