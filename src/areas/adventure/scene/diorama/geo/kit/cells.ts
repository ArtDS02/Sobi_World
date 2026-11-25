// The leaf cells of the object kit's crowns (docs/agent-loop/forest-3d/design4.md §A2.1): a 3D Worley field in the crown's own
// space, measured in cells (the crown builder divides its positions by the cell size s = 0.20–0.26 of the crown's width and adds a
// seeded offset). One integer hash drives the CPU (the rim's bumps, the baked gaps and flecks of the plain copies) and the shader
// (`CELLS_GLSL`, WebGL2 `uint`), so a leaf cluster sits on the same spot in both. Each cell holds one feature point, jittered 0.8 of
// the cell round its middle, and a weight (its puff's size, distances divided by it); a point's two nearest feature points are looked
// for in the 2 × 2 × 2 cells nearest to it (8 hashes).
// Pure: no Three, no DOM; the same input always gives the same output.

/** Hash constants (shared with CELLS_GLSL, the test reads them back out of the shader text). */
export const HASH = { kx: 0x8da6b343, ky: 0xd8163841, kz: 0xcb1ab31f, m1: 0x7feb352d, m2: 0x846ca68b, sy: 0x68e31da4, sz: 0xb5297a4d, pick: 0x1b56c4e9, w: 0x2c1b3c6d } as const;
/** Cell coordinates are moved by this before hashing, so they stay positive (the shader turns them into `uint`). */
export const CELL_OFFSET = 4096;
/** Jitter of a feature point inside its cell. */
export const JITTER = 0.8;
/** Each cell's weight (its puff's size): distances are divided by it, so the borders between two cells are circle arcs round the
 *  smaller one (a multiplicatively weighted Voronoi): round puffs overlapping, not polygon tiles (C1b sheet: plain Worley drew a
 *  cobbled surface). */
export const WEIGHT: readonly [number, number] = [0.75, 1.25];
/** 2⁻²⁴: a hash's top 24 bits as a share 0 … 1 (exact in float32). */
const UNIT = 1 / 16777216;

/** The integer mix of the hash (lowbias32). */
export function mix32(h: number): number {
  let x = h >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, HASH.m1) >>> 0;
  x ^= x >>> 15;
  x = Math.imul(x, HASH.m2) >>> 0;
  x ^= x >>> 16;
  return x >>> 0;
}

/** The hash of cell (ix, iy, iz) under a seed: the cell's id. */
export function cellHash(ix: number, iy: number, iz: number, seed: number): number {
  const a = Math.imul((ix + CELL_OFFSET) >>> 0, HASH.kx);
  const b = Math.imul((iy + CELL_OFFSET) >>> 0, HASH.ky);
  const c = Math.imul((iz + CELL_OFFSET) >>> 0, HASH.kz);
  return mix32((seed ^ a ^ b ^ c) >>> 0);
}

/** A hash as a share 0 … 1. */
export const shareOf = (h: number) => (h >>> 8) * UNIT;

/** A second, independent share of a cell id (which cells carry a fleck, let light through, …). */
export const pickOf = (id: number) => shareOf(mix32((id ^ HASH.pick) >>> 0));

/** A cell's weight. */
export const weightOf = (id: number) => WEIGHT[0] + (WEIGHT[1] - WEIGHT[0]) * shareOf(mix32((id ^ HASH.w) >>> 0));

/** The feature point of a cell (cell units). */
export function featureOf(ix: number, iy: number, iz: number, seed: number): [number, number, number] {
  const h = cellHash(ix, iy, iz, seed);
  const hy = mix32((h ^ HASH.sy) >>> 0);
  const hz = mix32((h ^ HASH.sz) >>> 0);
  return [ix + 0.5 + JITTER * (shareOf(h) - 0.5), iy + 0.5 + JITTER * (shareOf(hy) - 0.5), iz + 0.5 + JITTER * (shareOf(hz) - 0.5)];
}

export interface CellHit {
  /** Weighted distance (distance / the cell's weight, cell units) to the nearest and second-nearest feature point, f1 ≤ f2. */
  f1: number;
  f2: number;
  /** The nearest feature point (cell units) and its cell's id (hash). */
  centre: [number, number, number];
  id: number;
}

/** The Worley field at point p (cell units) under a seed. */
export function cellsAt(px: number, py: number, pz: number, seed: number): CellHit {
  const bx = Math.floor(px);
  const by = Math.floor(py);
  const bz = Math.floor(pz);
  // The 2 × 2 × 2 block of cells nearest to p: its own cell and the neighbour on the near side of each axis.
  const ox = px - bx < 0.5 ? -1 : 0;
  const oy = py - by < 0.5 ? -1 : 0;
  const oz = pz - bz < 0.5 ? -1 : 0;
  let f1 = Infinity;
  let f2 = Infinity;
  let centre: [number, number, number] = [0, 0, 0];
  let id = 0;
  for (let k = 0; k < 8; k += 1) {
    const ix = bx + ox + (k & 1);
    const iy = by + oy + ((k >> 1) & 1);
    const iz = bz + oz + ((k >> 2) & 1);
    const f = featureOf(ix, iy, iz, seed);
    const h = cellHash(ix, iy, iz, seed);
    const d = Math.hypot(f[0] - px, f[1] - py, f[2] - pz) / weightOf(h);
    if (d < f1) {
      f2 = f1;
      f1 = d;
      centre = f;
      id = h;
    } else if (d < f2) f2 = d;
  }
  return { f1, f2, centre, id };
}

/** The rim's dome of a cell: 1 at its feature point, 0 from half a cell away (design4 §A2.2). */
export const dome = (f1: number) => Math.max(0, 1 - (f1 / 0.5) ** 2);

/** The gap's darkening (design4 §A2.3 asks × 0.55; × 0.62 keeps the gaps at the picture's 12–15 % of the crown with the clusters'
 *  painted lips, C1b sheet) on a cell border, × 1 from F2 − F1 = GAP_W on. */
export const GAP_DARK = 0.62;
export const GAP_W = 0.08;
/** Share of the cells whose middle lets the sun through the crown's shadow (§A2.5, O4), as a round hole of radius HOLE_R[0–1]
 *  (cells, measured along the surface, by the cell's hash; 0.35 of the cells left O4 at 2 %, so 0.5): round sun spots 0.1–0.3 tile on the ground (C1b v2: holes along the gaps drew a net of lines). */
export const HOLE_SHARE = 0.5;
export const HOLE_R: readonly [number, number] = [0.14, 0.22];
/** Share of the sunlit cells carrying a fleck, the sun's cosine above which a cell counts as sunlit, the fleck's radius range. */
export const FLECK_SHARE = 0.35;
export const FLECK_SUN = 0.6;
export const FLECK_R: readonly [number, number] = [0.1, 0.2];

const f = (x: number) => x.toFixed(4);
const u = (x: number) => `0x${(x >>> 0).toString(16)}u`;

/**
 * The same field in GLSL ES 3.00: `cellsAt(p, seed)` → vec4(F1, F2, unused, unused) with the nearest feature point in `cellC` and the
 * cell's id in `cellId`; `cellPick(id)` the id's second share. Same constants, same 2 × 2 × 2 search, same order of comparisons.
 */
export const CELLS_GLSL = /* glsl */ `
uint cellMix( uint x ) { x ^= x >> 16u; x *= ${u(HASH.m1)}; x ^= x >> 15u; x *= ${u(HASH.m2)}; x ^= x >> 16u; return x; }
uint cellHash( ivec3 c, uint seed ) {
  uvec3 q = uvec3( c + ivec3( ${CELL_OFFSET} ) );
  return cellMix( seed ^ ( q.x * ${u(HASH.kx)} ) ^ ( q.y * ${u(HASH.ky)} ) ^ ( q.z * ${u(HASH.kz)} ) );
}
float cellShare( uint h ) { return float( h >> 8u ) / 16777216.; }
float cellPick( uint id ) { return cellShare( cellMix( id ^ ${u(HASH.pick)} ) ); }
float cellWeight( uint id ) { return ${f(WEIGHT[0])} + ${f(WEIGHT[1] - WEIGHT[0])} * cellShare( cellMix( id ^ ${u(HASH.w)} ) ); }
vec3 cellC; uint cellId;
vec2 cellsAt( vec3 p, uint seed ) {
  vec3 b = floor( p );
  vec3 o = vec3( lessThan( p - b, vec3( .5 ) ) ) * -1.;
  float f1 = 1e9; float f2 = 1e9;
  for ( int k = 0; k < 8; k ++ ) {
    ivec3 c = ivec3( b + o ) + ivec3( k & 1, ( k >> 1 ) & 1, ( k >> 2 ) & 1 );
    uint h = cellHash( c, seed );
    vec3 fp = vec3( c ) + .5 + ${f(JITTER)} * ( vec3( cellShare( h ), cellShare( cellMix( h ^ ${u(HASH.sy)} ) ), cellShare( cellMix( h ^ ${u(HASH.sz)} ) ) ) - .5 );
    float d = length( fp - p ) / cellWeight( h );
    if ( d < f1 ) { f2 = f1; f1 = d; cellC = fp; cellId = h; } else if ( d < f2 ) f2 = d;
  }
  return vec2( f1, f2 );
}
`;
