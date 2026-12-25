// The stacked-puff crowns of the object kit (docs/agent-loop/forest-3d/design5-lookdev.md §A2): a crown is MANY small leaf puffs
// overlapping each other on two levels (lobes → puffs), as the lookdev pictures' clay view and shape map show. This file lays the
// puffs out (deterministic for a seed): each lobe (an ellipsoid of the fitted crown) carries 3–6 puffs on its upper / outer cap
// (Fibonacci points with a ±0.2 spacing jitter), their centres pulled 0.35 r into the lobe so neighbours overlap; a puff wholly
// buried in a bigger neighbour is dropped. Each puff gets its base tone (0 top … 2 low or buried) and, on a share of the sunlit top
// puffs, a sun spot. It also holds the world grid of sun spots the crowns' shadow lets through (O4, `sunSpotAt` + `SPOTS_GLSL`).
// Pure: numbers only (no Three, no DOM); the same input always gives the same output.

/** A random 0 ≤ r < 1 (kit/shape.ts `rngOf`). */
export type Rand = () => number;
/** An ellipsoid in the fitted crown's space: centre and radii. */
export interface Ell {
  c: readonly [number, number, number];
  r: readonly [number, number, number];
}
/** One leaf puff: centre and radius (fitted crown space), its lobe, base tone 0–2, spot radius share (0 none, else 0.15–0.3 of r),
 *  and how deep its centre lies inside its deepest neighbour (share of r). */
export interface Puff {
  c: [number, number, number];
  r: number;
  lobe: number;
  tone: number;
  spot: number;
  depth: number;
}
export interface PuffOpts {
  lobes: readonly Ell[];
  /** Puffs per lobe [lo, hi] and puff diameter as a share of the crown's width [lo, hi]. */
  perLobe: readonly [number, number];
  size: readonly [number, number];
  /** Crown width (world) and the crown's bottom / top (y) for the base tones. */
  width: number;
  bottom: number;
  top: number;
  /** Middle of the crown (for "outward"). */
  mid: readonly [number, number, number];
  /** Angular radius of a lobe's puff cap, radians (default 1.15: its upper / outer two thirds). */
  cap?: number;
  /** Cap axis: share of "outward" against "up" (default 0.6). */
  out?: number;
  /** Most puffs kept (a triangle budget): the most buried ones go first. */
  max?: number;
  /** Largest puff radius (a flat crown's height), world. */
  maxR?: number;
  /** Base tone height bands [top, mid] (default TOP_S, MID_S; a low bush lights from lower down). */
  bands?: readonly [number, number];
  /** The day sun's direction (toward the sun), for the spotted top puffs. */
  sun: readonly [number, number, number];
}

/** Puffs' centres are pulled this share of their radius into the lobe; a puff deeper than BURIED r inside a neighbour is dropped,
 *  deeper than INNER r it takes the darkest base tone (design5 §A2.1, §A2.4). */
export const PULL = 0.35;
export const BURIED = 0.6;
export const INNER = 0.3;
/** Base tone height bands (share of the crown's height): ≥ TOP_S tone 0, ≥ MID_S tone 1, below tone 2. */
export const TOP_S = 0.7;
export const MID_S = 0.35;
/** Spotted top puffs: facing the sun above SPOT_SUN, at most SPOT_SHARE of them, spot radius SPOT_R × r. */
export const SPOT_SUN = -0.2;
export const SPOT_SHARE = 1;
export const SPOT_R: readonly [number, number] = [0.15, 0.3];
/** A middle puff whose centre faces away from the sun (its direction from the crown's middle · sun) below FACE_DARK takes tone 2. */
export const FACE_DARK = -0.15;
/** Each puff's radius × U(SPREAD) (C1b-3a v3: uneven sizes; design5 §A2.1 asks 0.8–1.25). */
export const SPREAD: readonly [number, number] = [0.7, 1.35];

const sub = (a: readonly number[], b: readonly number[]) => [a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!] as [number, number, number];
const len = (a: readonly number[]) => Math.hypot(a[0]!, a[1]!, a[2]!);
const norm = (a: readonly number[]) => {
  const l = len(a) || 1;
  return [a[0]! / l, a[1]! / l, a[2]! / l] as [number, number, number];
};
const dot = (a: readonly number[], b: readonly number[]) => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;

/** `n` points on a spherical cap of angular radius `cap` round +y (Fibonacci spiral), turned by `turn`, each moved by up to ±0.2 of
 *  the spacing. */
export function capPoints(n: number, cap: number, turn: number, r: Rand): [number, number, number][] {
  const out: [number, number, number][] = [];
  const area = 1 - Math.cos(cap);
  const step = Math.sqrt((2 * area) / Math.max(1, n));
  for (let i = 0; i < n; i += 1) {
    const y = 1 - (area * (i + 0.5)) / n;
    const a = turn + i * 2.399963;
    const s = Math.sqrt(Math.max(0, 1 - y * y));
    const j = () => (r() - 0.5) * 0.4 * step;
    out.push(norm([Math.cos(a) * s + j(), y + j(), Math.sin(a) * s + j()]));
  }
  return out;
}

/** The same point turned so +y becomes `axis` (unit). */
function toAxis(p: readonly number[], axis: readonly number[]): [number, number, number] {
  const up = [0, 1, 0];
  const c = dot(up, axis);
  if (c > 0.9999) return [p[0]!, p[1]!, p[2]!];
  if (c < -0.9999) return [p[0]!, -p[1]!, -p[2]!];
  // Rodrigues about k = up × axis.
  const k = norm([axis[2]!, 0, -axis[0]!]);
  const s = Math.sqrt(1 - c * c);
  const kxp = [k[1]! * p[2]! - k[2]! * p[1]!, k[2]! * p[0]! - k[0]! * p[2]!, k[0]! * p[1]! - k[1]! * p[0]!];
  const kd = dot(k, p) * (1 - c);
  return [p[0]! * c + kxp[0]! * s + k[0]! * kd, p[1]! * c + kxp[1]! * s + k[1]! * kd, p[2]! * c + kxp[2]! * s + k[2]! * kd];
}

/** Lays out a crown's puffs (see the header). */
export function layPuffs(r: Rand, o: PuffOpts): Puff[] {
  const all: Puff[] = [];
  const cap = o.cap ?? 1.15;
  const outW = o.out ?? 0.6;
  o.lobes.forEach((l, li) => {
    const n = o.perLobe[0] + Math.floor(r() * (o.perLobe[1] - o.perLobe[0] + 1));
    const off = sub(l.c, o.mid);
    const flat = Math.hypot(off[0], off[2]);
    const outward = flat > 1e-3 ? [off[0] / flat, 0, off[2] / flat] : [0, 0, 0];
    const axis = norm([outward[0]! * outW, 1 - outW * 0.5, outward[2]! * outW]);
    for (const p of capPoints(n, cap, r() * Math.PI * 2, r)) {
      const d = toAxis(p, axis);
      const rad = Math.min(o.maxR ?? Infinity, (o.size[0] + (o.size[1] - o.size[0]) * r()) * o.width * 0.5 * (SPREAD[0] + (SPREAD[1] - SPREAD[0]) * r()));
      // On the lobe's surface, then pulled in along the surface normal.
      const sp = [l.c[0] + l.r[0] * d[0], l.c[1] + l.r[1] * d[1], l.c[2] + l.r[2] * d[2]];
      const nn = norm([d[0] / l.r[0], d[1] / l.r[1], d[2] / l.r[2]]);
      all.push({ c: [sp[0]! - nn[0] * PULL * rad, sp[1]! - nn[1] * PULL * rad, sp[2]! - nn[2] * PULL * rad], r: rad, lobe: li, tone: 0, spot: 0, depth: 0 });
    }
  });
  // Biggest first: a puff whose centre lies deeper than BURIED r inside a kept one is dropped.
  const order = all.map((_, i) => i).sort((a, b) => all[b]!.r - all[a]!.r || a - b);
  const kept: Puff[] = [];
  for (const i of order) {
    const p = all[i]!;
    p.depth = Math.max(0, ...kept.map((q) => (q.r - len(sub(p.c, q.c))) / p.r));
    if (p.depth <= BURIED) kept.push(p);
  }
  for (const p of kept) p.depth = Math.max(0, ...kept.filter((q) => q !== p && q.r >= p.r).map((q) => (q.r - len(sub(p.c, q.c))) / p.r));
  let out = kept;
  if (o.max !== undefined && out.length > o.max) out = [...out].sort((a, b) => a.depth - b.depth || b.c[2] - a.c[2]).slice(0, o.max);
  const h = Math.max(1e-6, o.top - o.bottom);
  const sun = norm(o.sun);
  let spots = 0;
  const [topS, midS] = o.bands ?? [TOP_S, MID_S];
  const tops = out.filter((p) => (p.c[1] - o.bottom) / h >= topS).length;
  // Back to the layout order (the same seed, the same vertex order).
  out = all.filter((p) => out.includes(p));
  for (const p of out) {
    const s = (p.c[1] - o.bottom) / h;
    const face = dot(norm(sub(p.c, o.mid)), sun);
    // The cluster's depth too (C1b-3a v3): a middle puff on the side away from the sun sits in the crown's shade.
    p.tone = p.depth > INNER || s < midS ? 2 : s < topS ? (face < FACE_DARK ? 2 : 1) : 0;
    if (s >= topS && face > SPOT_SUN && spots < Math.floor(SPOT_SHARE * tops + 0.5) && r() < 1) {
      p.spot = SPOT_R[0] + (SPOT_R[1] - SPOT_R[0]) * r();
      spots += 1;
    }
  }
  return out;
}

/** Whether two puffs overlap. */
export const touches = (a: Puff, b: Puff) => len(sub(a.c, b.c)) < a.r + b.r;

/** The integer mix of the hashes (lowbias32). */
export function mix32(h: number): number {
  let x = h >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d) >>> 0;
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b) >>> 0;
  x ^= x >>> 16;
  return x >>> 0;
}

/** A puff's cauliflower rim (design5 §A2.3; C1b-3a v3: 14–20 arches about 0.05–0.06 r deep, a second frequency so no two arches
 *  match): the puff is drawn as an exact ball (toon.ts `puff`: its silhouette cut by discard, its depth the ball's), the rim's radius
 *  going round the eye's axis `1 − RIM_AMP · (1 − |sin(n·θ/2 + phase)|) · (1 + RIM_MOD · sin(n2·θ + 2.3·phase))` with
 *  n2 = round(n · RIM_N2): `n` round arches meeting in small notches, their depth swelling and shrinking round the ball (a second
 *  frequency of edges, as v2 had, drew a 7–10-sided rounded polygon). `n` and the phase per puff (its hash). */
export const RIM_AMP = 0.055;
export const RIM_MOD = 0.45;
export const RIM_N: readonly [number, number] = [14, 20];
export const RIM_N2 = 0.37;

/** A puff's rim arches and phase from its seed. */
export function rimOf(seed: number): { n: number; phase: number } {
  const h = mix32((seed ^ 0x2c1b3c6d) >>> 0);
  return { n: RIM_N[0] + (h % (RIM_N[1] - RIM_N[0] + 1)), phase: ((h >>> 8) / 16777216) * Math.PI };
}

/** The rim's radius (share of the puff's radius) at angle `theta` round the eye's axis. */
export function puffRim(theta: number, n: number, phase: number): number {
  const n2 = Math.round(n * RIM_N2);
  return 1 - RIM_AMP * (1 - Math.abs(Math.sin(0.5 * n * theta + phase))) * (1 + RIM_MOD * Math.sin(n2 * theta + 2.3 * phase));
}

/** `puffRim` in GLSL (the lit body, its ink shell and the shadow depth take the same edge). */
export const RIM_GLSL = /* glsl */ `
float puffRim( float th, float n, float ph ) {
  float n2 = floor( n * ${RIM_N2.toFixed(4)} + .5 );
  return 1. - ${RIM_AMP.toFixed(4)} * ( 1. - abs( sin( .5 * n * th + ph ) ) ) * ( 1. + ${RIM_MOD.toFixed(4)} * sin( n2 * th + 2.3 * ph ) );
}
`;

/** A silhouette puff's rim phase + OUTER_PHASE (any phase is a valid rim): the shader lights its outward rim, no ink (O6). */
export const OUTER_PHASE = 8;

/** The sun-spot grids (O4, design5 §A5; C1b-3a v2: two grids of different cells and offsets, so the spots never line up): a cell
 *  holds a round spot with chance P, its diameter SPOT_D tiles, its centre jittered inside the cell. Cover of a grid ≈ P · π/4 ·
 *  E[d²] / cell²; the two together ≈ 10 %. */
export const SPOT_GRIDS: readonly { cell: number; p: number; off: number; salt: number }[] = [
  { cell: 0.53, p: 0.5, off: 0, salt: 0 },
  { cell: 0.71, p: 0.8, off: 0.29, salt: 0x5bd1e995 },
];
export const SPOT_D: readonly [number, number] = [0.1, 0.3];
const share = (h: number) => (h >>> 8) / 16777216;
const cellHash = (ix: number, iz: number, salt: number) => mix32(((Math.imul((ix + 4096) >>> 0, 0x8da6b343) ^ Math.imul((iz + 4096) >>> 0, 0xcb1ab31f)) ^ salt) >>> 0);

/** Whether ground point (gx, gz) (tiles, world) lies in a sun spot. */
export function sunSpotAt(gx: number, gz: number): boolean {
  for (const g of SPOT_GRIDS) {
    const x = gx + g.off;
    const z = gz + g.off * 0.6;
    const ix = Math.floor(x / g.cell);
    const iz = Math.floor(z / g.cell);
    const h = cellHash(ix, iz, g.salt);
    if (share(h) >= g.p) continue;
    const d = SPOT_D[0] + (SPOT_D[1] - SPOT_D[0]) * share(mix32((h ^ 0x1b56c4e9) >>> 0));
    const room = g.cell - d;
    const cx = ix * g.cell + d / 2 + room * share(mix32((h ^ 0x68e31da4) >>> 0));
    const cz = iz * g.cell + d / 2 + room * share(mix32((h ^ 0xb5297a4d) >>> 0));
    if (Math.hypot(x - cx, z - cz) < d / 2) return true;
  }
  return false;
}

const f = (x: number) => x.toFixed(4);
const hexU = (x: number) => `0x${(x >>> 0).toString(16)}u`;
/** `sunSpotAt` in GLSL ES 3.00 (WebGL2 `uint`), the same constants and hashes. */
export const SPOTS_GLSL = /* glsl */ `
uint spotMix( uint x ) { x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; x ^= x >> 16u; return x; }
float spotShare( uint h ) { return float( h >> 8u ) / 16777216.; }
bool spotIn( vec2 g, float cell, float p, uint salt ) {
  ivec2 c = ivec2( floor( g / cell ) );
  uvec2 q = uvec2( c + ivec2( 4096 ) );
  uint h = spotMix( ( ( q.x * 0x8da6b343u ) ^ ( q.y * 0xcb1ab31fu ) ) ^ salt );
  if ( spotShare( h ) >= p ) return false;
  float d = ${f(SPOT_D[0])} + ${f(SPOT_D[1] - SPOT_D[0])} * spotShare( spotMix( h ^ 0x1b56c4e9u ) );
  float room = cell - d;
  vec2 ctr = vec2( c ) * cell + d * .5 + room * vec2( spotShare( spotMix( h ^ 0x68e31da4u ) ), spotShare( spotMix( h ^ 0xb5297a4du ) ) );
  return length( g - ctr ) < d * .5;
}
bool sunSpotAt( vec2 g ) {
  return ${SPOT_GRIDS.map((g) => `spotIn( g + vec2( ${f(g.off)}, ${f(g.off * 0.6)} ), ${f(g.cell)}, ${f(g.p)}, ${hexU(g.salt)} )`).join(' || ')};
}
`;
