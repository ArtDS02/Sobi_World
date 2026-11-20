// Where the lumps of a hidden nook's 3D canopy go (docs/agent-loop/forest-3d/design.md §A "Vùng ẩn (E)"), pure numbers (no three):
// a patch of tree crowns over a cover's rectangle, as the crown patches of the area's picture — each crown a round cluster of lumps
// (a core, a ring hanging lowest at the rim so its underside reads curved, a few on top), of its own size (0.7–1.4) and its own
// brightness, on a jittered grid, so the roof's rim is scalloped and its top is no regular quilt; low filler lumps then close every
// sight line the crowns leave open, so seen from the game's camera (pitch 52°, from the south) no ground of the rectangle shows.
// Two limits shape it:
// - the path to its north: a point h high at row z hides the ground COT·h rows north of it on screen, so every lump stays clear of
//   the leader standing two rows north of the rectangle (the first row the occlusion test measures, design §C.3: ≥ 85 % seen):
//   its whole outline on screen keeps south of that row's feet less a small allowance (`northLimit`); a crown over the limit is
//   pushed south (by a seeded extra too), never shrunk to it, so no row of lumps lines up along the limit;
// - the way in: where the rectangle's north row opens onto walkable ground AND its path runs on south into the nook (the path's
//   branch), the roof leaves a slot (`mouthOf`): over it every lump keeps south of MOUTH_IN rows into the nook on screen, so the
//   path's ground shows from STRIP_AT outside to past the first row inside; two trunks stand on the blocked tiles beside it (the
//   slot's posts), leaning to their crowns at its sides. The other open tiles of the north row stay under the roof.
// Spheres stand for the lumps here (their flattened underside only makes them smaller); the test casts the camera's rays at them.

/** 1 / tan(52°): rows of ground a point one tile high hides behind it on screen. */
export const COT = 1 / Math.tan((52 * Math.PI) / 180);
/** Lowest underside of the roof (the party's head is at 1.9). */
export const BOTTOM = 2.2;
/** Where the ground shown under the way in starts (rows from the rectangle's north edge) and how many rows it runs: past the
 *  first row inside, so the path's branch shows ≥ 1 row in. */
export const STRIP_AT = -0.7;
export const MOUTH_IN = 1.4;
export const STRIP = MOUTH_IN - STRIP_AT;
/** Height of the leader drawn (tiles) and the share of it the roof may cover in the row the occlusion test reads. */
export const LEADER_H = 1.3;
export const ALLOW = 0.12;
/** The underside of a lump below its centre, share of the radius (the flattened bottom, dented ±8 %). */
export const UNDER = 0.28;
/** Spacing of the crowns (tiles) and their base radius; each crown scales 0.7–1.4 of it. */
const STEP = 1.75;
const CROWN_R = 0.95;
/** How far west of the rectangle a lump may reach (the landmark's crowns stand west of it, with light between). */
const WEST = 0.35;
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
  /** 0 the body (core, ring, filler), 1 a crown's top lumps (light quality drops them). */
  layer: 0 | 1;
  /** Its crown's brightness (0.8–1.18; a filler 0.92) and its tone step in the crown (0 low … 2 top). */
  tone: number;
  step: 0 | 1 | 2;
}

/** A trunk of the roof: foot on the ground (a blocked tile) leaning up to its crown's underside. */
export interface Trunk {
  x: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
}

/** The slot of a way in: its columns, the x range where the ground shows, and its posts (trunk feet). */
export interface Mouth {
  cols: number[];
  x0: number;
  x1: number;
  posts: { x: number; z: number; side: -1 | 1 }[];
}

/** Walkable test of the area's tiles. */
export type Walk = (x: number, y: number) => boolean;

/** The columns of the rectangle's north row where the path comes in from the north and runs on south (the ways in). */
export function archColumns(c: Rect, walk: Walk): Set<number> {
  const out = new Set<number>();
  for (let x = c.x; x < c.x + c.w; x += 1) if (walk(x, c.y - 1) && walk(x, c.y) && walk(x, c.y + 1) && walk(x, c.y + 2)) out.add(x);
  return out;
}

/** The way in's slot: its posts on the nearest blocked tiles beside it (rows c.y … c.y + 1), the ground shown between them. */
export function mouthOf(c: Rect, walk: Walk): Mouth | null {
  const cols = [...archColumns(c, walk)].sort((a, b) => a - b);
  if (!cols.length) return null;
  const posts: Mouth['posts'] = [];
  for (const side of [-1, 1] as const) {
    let x = side < 0 ? cols[0]! - 1 : cols[cols.length - 1]! + 1;
    for (let n = 0; n < 4 && !posts.some((p) => p.side === side); n += 1, x += side)
      for (const y of [c.y, c.y + 1])
        if (!walk(x, y) && !posts.some((p) => p.side === side)) posts.push({ x: x + 0.5 - side * 0.12, z: y + 0.5, side });
  }
  const west = posts.find((p) => p.side < 0)?.x ?? cols[0]! - 0.4;
  const east = posts.find((p) => p.side > 0)?.x ?? cols[cols.length - 1]! + 1.4;
  return { cols, x0: west - 0.32, x1: east + 0.32, posts };
}

/** The farthest north (rows) the roof may reach on screen: the feet of the leader two rows north, less ALLOW of its height. */
export const northLimit = (c: Rect) => c.y - 1.5 - ALLOW * LEADER_H * COT;

/** Screen-north edge (ground rows) of a lump's outline, and its screen-south edge. */
export const screenNorth = (l: Pick<Lump, 'y' | 'z' | 'r'>) => l.z - COT * l.y - RIM * l.r;
export const screenSouth = (l: Pick<Lump, 'y' | 'z' | 'r'>) => l.z - COT * l.y + RIM * l.r;

/** True when the camera's ray up from ground point (x, 0, z) meets a lump (its sphere at `k` of the radius, its pressed underside). */
export function rayHits(lumps: readonly Lump[], x: number, z: number, k = 0.85): boolean {
  // The ray (x, t, z + COT·t), t ≥ 0, against each sphere: |P − C|² = (k r)².
  const a = 1 + COT * COT;
  for (const l of lumps) {
    const dx = x - l.x;
    const rr = k * l.r;
    if (Math.abs(dx) >= rr) continue;
    const dz = z - l.z;
    const b = 2 * (-l.y + COT * dz);
    const cc = dx * dx + l.y * l.y + dz * dz - rr * rr;
    const disc = b * b - 4 * a * cc;
    if (disc <= 0) continue;
    const s = Math.sqrt(disc);
    const t1 = (-b + s) / (2 * a);
    const t0 = Math.max(0, (-b - s) / (2 * a), l.y - UNDER * l.r);
    if (t1 - t0 > 0.05) return true;
  }
  return false;
}

/** One crown's lumps round (x, z): `s` its scale, `b` its underside, `tone` its brightness, `k(n)` a seeded 0–1. */
function crown(x: number, z: number, s: number, b: number, tone: number, k: (n: number) => number): Lump[] {
  const R = CROWN_R * s;
  const out: Lump[] = [];
  const ring = 5 + Math.floor(k(10) * 3);
  const turn = k(11) * Math.PI * 2;
  for (let i = 0; i < ring; i += 1) {
    const a = turn + (i / ring) * Math.PI * 2 + (k(20 + i) - 0.5) * 0.5;
    const r = R * (0.42 + 0.12 * k(30 + i));
    const d = R * (0.55 + 0.12 * k(40 + i));
    out.push({ x: x + Math.cos(a) * d, y: b + UNDER * r + 0.12 * R * k(50 + i), z: z + Math.sin(a) * d * 0.85, r, layer: 0, tone, step: 0 });
  }
  const rc = R * 0.62;
  out.push({ x, y: b + 0.3 * R + UNDER * rc, z, r: rc, layer: 0, tone, step: 1 });
  const tops = 2 + Math.floor(k(12) * 2);
  for (let i = 0; i < tops; i += 1) {
    const a = turn + 0.6 + (i / tops) * Math.PI * 2;
    const r = R * (0.36 + 0.1 * k(60 + i));
    out.push({ x: x + Math.cos(a) * R * 0.3, y: b + 0.3 * R + UNDER * rc + R * 0.42, z: z + Math.sin(a) * R * 0.26, r, layer: 1, tone, step: 2 });
  }
  return out;
}

/**
 * The roof over rectangle `c` (`rand(i, j, k)` a seeded 0–1 per grid point): its lumps, the trunks of the way in's posts, and the
 * way in's slot.
 */
export function canopyLayout(c: Rect, walk: Walk, rand: (i: number, j: number, k: number) => number): { lumps: Lump[]; trunks: Trunk[]; mouth: Mouth | null } {
  const limit = northLimit(c);
  const mouth = mouthOf(c, walk);
  const mouthEnd = c.y + MOUTH_IN;
  const inMouth = (l: Pick<Lump, 'x' | 'r'>) => !!mouth && l.x + l.r > mouth.x0 && l.x - l.r < mouth.x1;
  const need = (l: Lump) => (inMouth(l) ? mouthEnd : limit);
  const xWest = c.x - WEST;
  // South of the rectangle the roof runs on over blocked ground only: a low point hides the ground up to COT·BOTTOM + its radius
  // rows north of it, so the rectangle's south rows need crowns that far beyond its edge.
  const z1 = c.y + c.h + COT * BOTTOM + 0.9;
  const allowed = (x: number, z: number) => z < c.y + c.h || !walk(Math.floor(x), Math.floor(z));
  const lumps: Lump[] = [];
  const trunks: Trunk[] = [];
  /** Puts a crown down: pushed south until every lump keeps its limit (plus a seeded extra, so the rim is not one line). `slot`:
   *  'push' a crown standing over the slot keeps all of it south of the slot's end; 'drop' a crown beside it loses what hangs over
   *  it; 'post' a post's crown hangs over the slot's edge (only the north limit). Lumps west of the rectangle's margin are left out. */
  const put = (ls: Lump[], extra: number, slot: 'push' | 'drop' | 'post', west = xWest) => {
    const want = (l: Lump) => (slot === 'post' ? limit : need(l));
    let push = 0;
    for (const l of ls) if (slot !== 'drop' || !inMouth(l)) push = Math.max(push, want(l) - screenNorth(l));
    const shift = push > 0 ? push + extra : 0;
    const kept = ls.map((l) => ({ ...l, z: l.z + shift })).filter((l) => l.x - l.r >= west && screenNorth(l) >= want(l) - 1e-9);
    lumps.push(...kept);
    return shift;
  };
  // The crowns on a jittered grid (odd rows half a step over).
  for (let j = 0; c.y + 0.6 + j * STEP * 0.87 < z1; j += 1)
    for (let i = 0; c.x + 0.45 + i * STEP < c.x + c.w + 0.8; i += 1) {
      const k = (n: number) => rand(i, j, n);
      const x = Math.max(c.x + 0.35, c.x + 0.45 + i * STEP + (j % 2 ? STEP / 2 : 0) + (k(1) - 0.5) * STEP * 0.5);
      const z = c.y + 0.6 + j * STEP * 0.87 + (k(2) - 0.5) * STEP * 0.4;
      if (!allowed(x, z)) continue;
      const s = 0.7 + 0.7 * k(3);
      // The west rim: each crown its own margin (0–0.45 tile in from the farthest), so the rim is scalloped, not a straight cut.
      put(crown(x, z, s, BOTTOM + 0.3 * k(4), 0.8 + 0.38 * k(5), k), 0.45 * k(6), mouth && x > mouth.x0 && x < mouth.x1 ? 'push' : 'drop', xWest + 0.45 * k(7));
    }
  // The slot's posts: on each a crown hanging over the slot's edge, clear of the path's columns (the way in shows between them), its
  // trunk rising from the post's foot to the crown's underside (leaning back where the north limit pushed the crown south).
  for (const p of mouth?.posts ?? []) {
    const k = (n: number) => rand(900 + p.side, 7, n);
    const s = 0.9;
    const reach = CROWN_R * s * 1.21;
    const edge = p.side < 0 ? mouth!.cols[0]! + 0.25 - reach : mouth!.cols[mouth!.cols.length - 1]! + 0.75 + reach;
    const cx = p.side < 0 ? Math.min(p.x, edge) : Math.max(p.x, edge);
    const b = BOTTOM + 0.3;
    const shift = put(crown(cx, p.z + 0.3, s, b, 0.95, k), 0.05, 'post');
    trunks.push({ x: p.x, z: p.z, tx: cx, ty: b + 0.3, tz: p.z + 0.3 + shift });
  }
  fill(c, lumps, mouth, mouthEnd, limit, rand);
  return { lumps, trunks, mouth };
}

/** The slot's soft edge: ground this close outside its x range may show too (the test reads the same). */
export const SLOT_EDGE = 0.15;

/** True for a ground point of the way in's slot (shown, not hidden). */
export const inSlot = (c: Rect, mouth: Mouth | null, x: number, z: number) => !!mouth && x > mouth.x0 - SLOT_EDGE && x < mouth.x1 + SLOT_EDGE && z < c.y + MOUTH_IN + 0.2;

/** Low filler lumps on the sight lines the crowns leave open, until no ground of the rectangle shows but the slot's. Beside the
 *  slot a filler keeps out of it sideways; behind it, it keeps south of the slot's end on screen. */
function fill(c: Rect, lumps: Lump[], mouth: Mouth | null, mouthEnd: number, limit: number, rand: (i: number, j: number, k: number) => number) {
  const open = (x: number, z: number) => !inSlot(c, mouth, x, z) && !rayHits(lumps, x, z);
  for (let pass = 0; pass < 4; pass += 1) {
    let added = 0;
    for (let z = c.y; z <= c.y + c.h + 1e-9; z += 0.125)
      for (let x = c.x + 0.075; x <= c.x + c.w - 0.075 + 1e-9; x += 0.125) {
        if (!open(x, z)) continue;
        const k = (n: number) => rand(Math.round(x * 8) + 500, Math.round(z * 8) + pass * 200, n);
        const r = 0.45 + 0.25 * k(1);
        const y = BOTTOM + UNDER * r + 0.25 * k(2);
        const l: Lump = { x: x + (k(3) - 0.5) * 0.2, y, z: z + COT * y + (k(4) - 0.5) * 0.2, r, layer: 0, tone: 0.92, step: 0 };
        if (mouth && l.x + l.r > mouth.x0 && l.x - l.r < mouth.x1) {
          if (x <= mouth.x0 - SLOT_EDGE) l.x = mouth.x0 - l.r - 0.005;
          else if (x >= mouth.x1 + SLOT_EDGE) l.x = mouth.x1 + l.r + 0.005;
        }
        const over = mouth && l.x + l.r > mouth.x0 && l.x - l.r < mouth.x1;
        const lift = (over ? mouthEnd : limit) - screenNorth(l);
        if (lift > 0) l.z += lift;
        lumps.push(l);
        added += 1;
      }
    if (!added) return;
  }
}

/** The roof's lumps over rectangle `c` (canopyLayout's). */
export function canopyLumps(c: Rect, walk: Walk, rand: (i: number, j: number, k: number) => number): Lump[] {
  return canopyLayout(c, walk, rand).lumps;
}

/**
 * The longest row of lumps of one size (radii within 5 %) standing in a straight line, each touching the next (centres within 0.9 ×
 * the two radii) and within 0.12 tile (+ a tenth of the step) of the line: a row like a hedge on a wire. The roof keeps it under 5.
 */
export function longestRow(lumps: readonly Lump[]): number {
  let best = lumps.length ? 1 : 0;
  const same = (a: Lump, b: Lump) => Math.abs(a.r - b.r) <= 0.05 * Math.max(a.r, b.r);
  for (let i = 0; i < lumps.length; i += 1)
    for (let j = 0; j < lumps.length; j += 1) {
      const [a, b] = [lumps[i]!, lumps[j]!];
      const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      if (i === j || d > 0.9 * (a.r + b.r) || d < 0.1 || !same(a, b)) continue;
      let n = 2;
      let at = b;
      for (;;) {
        const px = at.x + (b.x - a.x);
        const py = at.y + (b.y - a.y);
        const pz = at.z + (b.z - a.z);
        const next = lumps.find((l) => l !== at && same(l, a) && Math.hypot(l.x - px, l.y - py, l.z - pz) < 0.12 + 0.1 * d);
        if (!next) break;
        n += 1;
        at = next;
      }
      best = Math.max(best, n);
    }
  return best;
}
