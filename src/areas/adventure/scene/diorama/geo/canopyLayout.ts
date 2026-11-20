// Where the lumps of a hidden nook's 3D canopy go (docs/agent-loop/forest-3d/design.md §A "Vùng ẩn (E)"), pure numbers (no three):
// a roof of round leaf lumps over a cover's rectangle, two layers (a base whose underside is at BOTTOM or higher, a lumpy top), so
// that seen from the game's camera (pitch 52°, from the south) no ground of the rectangle shows through it. Two limits shape it:
// - the path to its north: a point h high at row z hides the ground COT·h rows north of it on screen, so every lump stays clear of
//   the leader standing two rows north of the rectangle (the first row the occlusion test measures, design §C.3: ≥ 85 % seen):
//   its whole outline on screen keeps south of that row's feet less a small allowance (`northLimit`);
// - the way in: where a walkable tile of the rectangle's north row opens onto walkable ground outside, the roof lifts to ARCH_BOTTOM
//   over the first rows and starts low only farther in, so a strip of the path's ground (≥ STRIP rows) shows under it on screen.
// Spheres stand for the lumps here (their flattened underside only makes them smaller); the test casts the camera's rays at them.

/** 1 / tan(52°): rows of ground a point one tile high hides behind it on screen. */
export const COT = 1 / Math.tan((52 * Math.PI) / 180);
/** Lowest underside of the roof (the party's head is at 1.9). */
export const BOTTOM = 2.2;
/** Underside of the roof over a way in. */
export const ARCH_BOTTOM = 3;
/** Rows of the path's ground the way in shows on screen, and where that strip starts (rows from the rectangle's north edge: a
 *  little north of it, so a foe standing in the nook's first walkable row, hopping, stays under the roof even with the steeper
 *  rays of the lower part of the frame; 0.7 wide so at least 0.6 shows there too). */
export const STRIP = 0.7;
export const STRIP_AT = -0.7;
/** Height of the leader drawn (tiles) and the share of it the roof may cover in the row the occlusion test reads. */
export const LEADER_H = 1.3;
export const ALLOW = 0.12;
/** Spacing of the lumps (tiles) and their radii. */
const STEP = 0.72;
const R = [0.5, 0.72] as const;
/** The underside of a lump below its centre, share of the radius (the flattened bottom, dented ±8 %). */
export const UNDER = 0.28;
/** Share of the top layer's places left empty. */
const TOP_GAP = 0.35;
/** Radius of the lumps of an arch's lintel. */
const LINTEL_R = 0.34;
/** Smallest lump kept. */
const MIN_R = 0.3;
/** How far round a sphere's outline reaches on screen along the view (the sphere's radius times this): √(1 + COT²). */
const RIM = Math.sqrt(1 + COT * COT);

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Lump {
  x: number;
  /** Centre height. */
  y: number;
  z: number;
  r: number;
  /** Part of the lifted roof over a way in. */
  arch: boolean;
  /** 0 base layer, 1 top layer. */
  layer: 0 | 1;
}

/** Walkable test of the area's tiles. */
export type Walk = (x: number, y: number) => boolean;

/** The columns of the rectangle's north row where a walkable tile opens onto walkable ground just north of it (the ways in). */
export function archColumns(c: Rect, walk: Walk): Set<number> {
  const out = new Set<number>();
  for (let x = c.x; x < c.x + c.w; x += 1) if (walk(x, c.y) && walk(x, c.y - 1)) out.add(x);
  return out;
}

/** The farthest north (rows) the roof may reach on screen: the feet of the leader two rows north, less ALLOW of its height. */
export const northLimit = (c: Rect) => c.y - 1.5 - ALLOW * LEADER_H * COT;

/** Screen-north edge (ground rows) of a lump's outline, and its screen-south edge. */
export const screenNorth = (l: Pick<Lump, 'y' | 'z' | 'r'>) => l.z - COT * l.y - RIM * l.r;
export const screenSouth = (l: Pick<Lump, 'y' | 'z' | 'r'>) => l.z - COT * l.y + RIM * l.r;

/**
 * The roof's lumps over rectangle `c` (`rand(i, j, k)` a seeded 0–1 per grid point). Over a way in the base lumps of the first rows
 * are lifted and kept north of the strip's start on screen; the low ones behind them start south of the strip's end.
 */
export function canopyLumps(c: Rect, walk: Walk, rand: (i: number, j: number, k: number) => number): Lump[] {
  const arches = archColumns(c, walk);
  const limit = northLimit(c);
  const out: Lump[] = [];
  const x0 = c.x - 0.15;
  const x1 = c.x + c.w + 0.15;
  const z0 = c.y + 0.2;
  // South of the rectangle the roof runs on over blocked ground only: a low point hides the ground up to COT·BOTTOM + its radius
  // rows north of it, so the rectangle's south rows need lumps that far beyond its edge.
  const z1 = c.y + c.h + COT * BOTTOM + R[1] + 0.3;
  const allowed = (x: number, z: number) => z < c.y + c.h || !walk(Math.floor(x), Math.floor(z));
  for (let layer = 0 as 0 | 1; layer <= 1; layer = (layer + 1) as 0 | 1) {
    const off = layer ? STEP / 2 : 0;
    for (let j = 0; z0 + off + j * STEP * 0.86 < z1; j += 1)
      for (let i = 0; x0 + off + i * STEP < x1; i += 1) {
        const k = (n: number) => rand(i + layer * 1000, j, n);
        // The top layer is sparser (the lumpy top, not a second roof): a third of its places stay empty.
        if (layer === 1 && k(4) < TOP_GAP) continue;
        const x = Math.min(x1, x0 + off + i * STEP + (k(1) - 0.5) * STEP * 0.5);
        const z = z0 + off + j * STEP * 0.86 + (k(2) - 0.5) * STEP * 0.4;
        const r = R[0] + (R[1] - R[0]) * k(3) - layer * 0.08;
        const arch = arches.has(Math.floor(Math.min(c.x + c.w - 1, Math.max(c.x, x))));
        const lump = allowed(x, z) ? place(x, z, r, layer, arch, c.y, limit) : null;
        if (lump) out.push(lump);
      }
  }
  // Over a way in, a row of low lumps right on the strip's far edge on screen, so no seam of ground shows just behind the strip;
  // and the arch's lintel: a row of small lifted lumps whose outline on screen ends where the strip starts.
  const edge = c.y + STRIP_AT + STRIP;
  const lintel = (r: number) => ARCH_BOTTOM + UNDER * r;
  for (const col of arches)
    for (let x = col + 0.2; x < col + 1; x += 0.4) {
      for (const r of [0.5, 0.62]) {
        const y = BOTTOM + UNDER * r;
        out.push({ x, y, z: edge + COT * y + RIM * r + 0.01 + (r - 0.5) * 2, r, arch: false, layer: 0 });
      }
      const z = c.y + STRIP_AT + COT * lintel(LINTEL_R) - RIM * LINTEL_R - 0.01;
      if (screenNorth({ y: lintel(LINTEL_R), z, r: LINTEL_R }) >= limit) out.push({ x, y: lintel(LINTEL_R), z, r: LINTEL_R, arch: true, layer: 0 });
    }
  return out;
}

/** One lump at (x, z) of radius up to `r`, shrunk to its limits; null when it would be too small. */
function place(x: number, z: number, r0: number, layer: 0 | 1, archCol: boolean, north: number, limit: number): Lump | null {
  // The base sits on its underside; the top layer rides on the base, a little higher.
  const lift = layer ? 0.5 : 0;
  const centre = (bottom: number, r: number) => bottom + UNDER * r + lift;
  const fits = (bottom: number, r: number) => screenNorth({ y: centre(bottom, r), z, r }) >= limit;
  const shrink = (bottom: number) => {
    let r = r0;
    while (r >= MIN_R && !fits(bottom, r)) r -= 0.02;
    return r >= MIN_R ? r : 0;
  };
  if (archCol) {
    // A lifted lump of the way in: its screen-south edge stays north of the strip's start.
    const ra = shrink(ARCH_BOTTOM);
    if (ra && screenSouth({ y: centre(ARCH_BOTTOM, ra), z, r: ra }) <= north + STRIP_AT) return { x, y: centre(ARCH_BOTTOM, ra), z, r: ra, arch: true, layer };
    // A low lump behind the way in: its screen-north edge south of the strip's end.
    const rb = shrink(BOTTOM);
    if (rb && screenNorth({ y: centre(BOTTOM, rb), z, r: rb }) >= north + STRIP_AT + STRIP) return { x, y: centre(BOTTOM, rb), z, r: rb, arch: false, layer };
    return null;
  }
  const r = shrink(BOTTOM);
  return r ? { x, y: centre(BOTTOM, r), z, r, arch: false, layer } : null;
}
