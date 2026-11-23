// Where the code-built geometry stands and how tall it may be (docs/agent-loop/forest-3d/design.md §A "Đường thường (F)"). The
// blocker plan's feet (blockers.ts) are the only places a blocking object stands; this picks the kit kind and size of each so that
// nothing hides the party on an ordinary path. The camera looks down 52°: a point h tall hides the ground 0.78·h tiles behind it, so
// an object on tile (x, y) whose nearest walkable tile to the north (y−1 … y−3, columns x−1 … x+1) is d rows away may reach only
// d=1: 0.7 · d=2: 1.9 · d=3: 3.2 (d ≥ 4: free); and no crown reaches more than 1.2 tiles from its foot unless the walkable ground is
// farther than that. A kind over its limit is first drawn a little smaller (down to MIN_SIZE), else swapped for the next lower kind
// of its list; the tile never changes. The deep wood (d ≥ 4, no height limit) is one mass of crowns as in the area's picture: every
// foot there is a tree, packed, crowns overlapping; only the trees of the rows near a path (d ≤ 3) are thinned to stand apart.
// Also the open ground's grass and flowers (≤ 0.3 tall, decoration on walkable tiles).
// Pure: no Three, no DOM; the same plan always gives the same items (tests/unit/geoPlacement.test.ts reads this).
import type { BlockerPlan, Foot } from '../blockers';
import { weightsAt, type Grid } from '../field';
import { hash2, noise2 } from '../noise';

/** The kit's kinds this places (the same names as geo/kit/variants.ts `KINDS`). */
export type GeoKind = 'oak' | 'pine' | 'canopy' | 'grove' | 'bush' | 'fern' | 'mushroom' | 'rock' | 'grass' | 'flower' | 'stump' | 'log';

/** Highest point and farthest reach from the foot (tiles) of each kind at size 1, over its variants (checked by the test); the
 *  grove's `half` is its crown's half width at yaw 0 (design3-trees.md: the trees of the area's picture, one-mass crowns). */
export const SHAPE: Readonly<Record<GeoKind, { top: number; reach: number; half?: number }>> = {
  oak: { top: 5.15, reach: 2.45 },
  pine: { top: 10.2, reach: 2.05 },
  canopy: { top: 2.7, reach: 3.4 },
  grove: { top: 6.45, reach: 2.72, half: 2.25 },
  bush: { top: 0.42, reach: 0.7 },
  fern: { top: 0.9, reach: 1.0 },
  mushroom: { top: 0.3, reach: 0.1 },
  rock: { top: 0.6, reach: 0.72 },
  grass: { top: 0.25, reach: 0.14 },
  flower: { top: 0.3, reach: 0.09 },
  stump: { top: 0.5, reach: 0.36 },
  log: { top: 0.38, reach: 0.86 },
};

/** The seeded lean (±4°) moves the top sideways by up to this share of the height. */
export const LEAN = 0.07;
/** Height limit by the rows d to the nearest walkable tile to the north (index d; 0 and ≥ 4 free). */
export const CEILING = [Infinity, 0.7, 1.9, 3.2] as const;
/** Farthest a crown may reach from its foot where walkable ground is nearer than that. */
export const REACH = 1.2;
/** The same in the deep wood (d ≥ 4, no height limit) and for the landmark's crowns: the picture's big crowns (design3-trees.md
 *  §A3, Chỉ đạo (a) 2026-11-23); the occlusion check of every walkable tile (≥ 85 %) still holds. */
export const DEEP_REACH = 2;
/** Smallest size a kind is shrunk to before it is swapped for a lower one (trees, low things). */
export const MIN_SIZE = { tree: 0.5, low: 0.55 } as const;
/** Decoration allowed on a walkable tile: at most this tall. */
export const DECOR_TOP = 0.3;

const TREES: readonly GeoKind[] = ['oak', 'pine', 'canopy', 'grove'];
/** The contract's tree shares in order (oak, fir, big canopy, blossom) as kit kinds. */
const BY_SHARE: readonly GeoKind[] = ['oak', 'pine', 'canopy', 'oak'];
/** What a foot kind may become, preferred first. */
const LOWER: Readonly<Record<Foot['kind'], readonly GeoKind[]>> = {
  // A tree that does not fit becomes undergrowth (not a pine: the picture's woods are round crowns; pines only where the contract picks them).
  tree: ['oak', 'fern', 'bush', 'rock'],
  bush: ['bush', 'fern', 'rock'],
  fern: ['fern', 'bush', 'rock'],
  rock: ['rock', 'stump'],
  stump: ['stump', 'rock'],
  mushroom: ['stump', 'rock'],
  log: ['log', 'rock'],
};

/** One placed object: kit kind, foot (tiles), size, fixed turn (radians) or seeded, and what the rules did. */
export interface GeoPlace {
  kind: GeoKind;
  x: number;
  z: number;
  size: number;
  /** Foot ring radius (blocking objects), 0 for decoration. */
  r: number;
  seed: number;
  yaw?: number;
  /** The area tile it stands in (-1 = the margin woods, -2 = decoration on open ground). */
  tile: number;
  /** Highest point and reach of this copy (size and lean in). */
  top: number;
  reach: number;
  /** The limits it was placed under. */
  ceiling: number;
  reachMax: number;
  /** Swapped for a lower kind than its foot asked for (the ceiling or the reach). */
  demoted: boolean;
  /** A stump with a ring of mushrooms (a `mushroom` foot). */
  mushrooms?: boolean;
  /** A tree too close to another, drawn as undergrowth instead (placeFeetGeo). */
  thinned?: boolean;
  /** One of the landmark's trees (PlaceOpts.landmark). */
  landmark?: boolean;
  /** Drawn without the seeded lean (a landmark: the gaps between its crowns are measured). */
  still?: boolean;
  /** Stands in the deep wood (no height limit): a tree of the packed mass. */
  deep?: boolean;
  /** A deep-wood tree whose eight neighbour tiles are deep-wood trees too: its crown's sides are hidden, drawn plainer (fewer
   *  lumps, no ink shell; geo/instances.ts). */
  inner?: boolean;
}

/** True where the party may stand (off the area: never). */
export type Open = (x: number, y: number) => boolean;

export function openOf(plan: BlockerPlan): Open {
  return (x, y) => x >= 0 && y >= 0 && x < plan.cols && y < plan.rows && plan.kind[y * plan.cols + x] === null;
}

/** The height limit of an object on tile (x, y): by the rows to the nearest walkable tile north of it (columns x−1 … x+1). */
export function ceilingAt(open: Open, x: number, y: number): number {
  for (let d = 1; d <= 3; d += 1) for (let dx = -1; dx <= 1; dx += 1) if (open(x + dx, y - d)) return CEILING[d]!;
  return Infinity;
}

/** Distance from (fx, fz) to the nearest walkable tile (its square), searched within `max` tiles. */
export function clearanceAt(open: Open, fx: number, fz: number, max = 4): number {
  let best = max;
  const x0 = Math.floor(fx);
  const z0 = Math.floor(fz);
  const m = Math.ceil(max);
  for (let y = z0 - m; y <= z0 + m; y += 1)
    for (let x = x0 - m; x <= x0 + m; x += 1) {
      if (!open(x, y)) continue;
      const dx = Math.max(x - fx, 0, fx - (x + 1));
      const dz = Math.max(y - fz, 0, fz - (y + 1));
      best = Math.min(best, Math.hypot(dx, dz));
    }
  return best;
}

/** Top and reach of `kind` at `size`, its lean included. */
export function extentOf(kind: GeoKind, size: number): { top: number; reach: number } {
  const s = SHAPE[kind];
  return { top: s.top * size, reach: (s.reach + s.top * LEAN) * size };
}

export interface PlaceOpts {
  /** Rectangles where trees are drawn low (the contract's keepLow): ferns, as the wall of fronds of the picture's east rim. */
  keepLow?: readonly { x: number; y: number; w: number; h: number }[];
  /** The landmark of the area's picture: one grove tree standing exactly on each point (tiles, on a blocked tile; `size` its
   *  scale, default LANDMARK_SIZE), the contract's geoLandmark. */
  landmark?: readonly { x: number; y: number; size?: number }[];
  /** Where the landmark stands alone (tiles): every other tree whose foot is in it is drawn as undergrowth, so the landmark's
   *  crowns stand apart with light between them and their trunks show, as in the picture (the contract's geoGrove). */
  grove?: { x: number; y: number; w: number; h: number };
}

/** Size of a landmark tree by default. */
export const LANDMARK_SIZE = 0.9;
/** How far a landmark's crown may hang past the nearest walkable ground (tiles): the one exception to REACH (STATE U3b
 *  "vật mốc"), so the group reads over the wood; the occlusion test still holds every walkable tile ≥ 85 %. */
export const LANDMARK_OVERHANG = 2.2;
/** Foot ring of a landmark's trunk (tiles). */
export const LANDMARK_FOOT = 0.3;
export const LANDMARK_SLACK = 0.4; // the landmark's height allowance past its north clearance (landmarkTop), tiles

/** The kind and size of one foot under its limits (`under`: undergrowth asked for, even in the deep wood). */
export function placeFoot(f: Foot, open: Open, o: PlaceOpts = {}, under = false): GeoPlace {
  const tx = Math.floor(f.x);
  const ty = Math.floor(f.z);
  const ceiling = ceilingAt(open, tx, ty);
  const reachMax = Math.max(ceiling === Infinity ? DEEP_REACH : REACH, clearanceAt(open, f.x, f.z));
  const low = (o.keepLow ?? []).some((r) => f.x >= r.x && f.x < r.x + r.w && f.z >= r.y && f.z < r.y + r.h);
  // The deep wood: whatever the foot (a bush, a fern, a stump, a log, not a stone) is a tree there.
  const deep = !under && ceiling === Infinity && !low && f.kind !== 'rock';
  const asked: Foot['kind'] = deep ? 'tree' : f.kind;
  const preferred = asked === 'tree' ? (low ? 'fern' : BY_SHARE[f.variant] ?? 'oak') : LOWER[asked][0]!;
  const list = [preferred, ...LOWER[asked].filter((k) => k !== preferred)];
  const want = 0.85 + hash2(Math.round(f.x * 31), Math.round(f.z * 37), 71) * 0.3;
  const seed = Math.floor(hash2(Math.round(f.x * 53), Math.round(f.z * 59), 72) * 2 ** 31);
  for (let i = 0; i < list.length; i += 1) {
    const kind = list[i]!;
    const unit = extentOf(kind, 1);
    // A log lies along x between two blocked tiles: its length is its reach, kept at size ≤ 1.
    const cap = kind === 'log' ? 1 : Infinity;
    const size = Math.min(want, cap, ceiling / unit.top, reachMax / unit.reach);
    const last = i === list.length - 1;
    if (size < (TREES.includes(kind) ? MIN_SIZE.tree : MIN_SIZE.low) && !last) continue;
    const e = extentOf(kind, size);
    return { kind, x: f.x, z: f.z, size, r: f.r, seed, yaw: kind === 'log' ? 0 : undefined, tile: f.tile, top: e.top, reach: e.reach, ceiling, reachMax, demoted: kind !== preferred && !(low && f.kind === 'tree'), mushrooms: asked === 'mushroom' || undefined, deep: deep || undefined };
  }
  throw new Error('placeRules: no kind fits');
}

/** Trees stand apart: two crowns overlap by at most 40 % of their reaches (each tree its own silhouette, as in the picture). */
export const SPACING = 0.6;
/** What a tree too close to a kept one becomes (the undergrowth between the trunks), by a roll. */
const UNDER: readonly Foot['kind'][] = ['fern', 'fern', 'fern', 'fern', 'bush', 'stump', 'rock'];

/**
 * Every foot (the area's and the margin woods') placed under its limits. The deep wood's trees all stay (one mass of crowns); the
 * trees of the rows near a path are thinned, in a seeded order, so that none stands closer than SPACING × the reaches to a tree
 * already kept (deep-wood trees first) — the rest become undergrowth on the same foot. Last, a deep tree ringed by deep trees is
 * marked `inner`.
 */
export function placeFeetGeo(feet: readonly Foot[], plan: BlockerPlan, o: PlaceOpts = {}): GeoPlace[] {
  const open = openOf(plan);
  const placed = feet.map((f) => placeFoot(f, open, o));
  const undergrowth = (i: number) => {
    const f = feet[i]!;
    const kind = UNDER[Math.floor(hash2(Math.round(f.x * 71), Math.round(f.z * 73), 74) * UNDER.length)]!;
    placed[i] = { ...placeFoot({ ...f, kind }, open, o, true), thinned: true };
  };
  landmarks(placed, o, plan.cols, undergrowth, open);
  const rank = (i: number) => hash2(Math.round(feet[i]!.x * 61), Math.round(feet[i]!.z * 67), 73);
  const trees = placed.map((_, i) => i).filter((i) => TREES.includes(placed[i]!.kind));
  const kept: GeoPlace[] = trees.filter((i) => placed[i]!.deep).map((i) => placed[i]!);
  const order = trees.filter((i) => !placed[i]!.deep).sort((a, b) => rank(a) - rank(b));
  for (const i of order) {
    const p = placed[i]!;
    if (!kept.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < SPACING * (q.reach + p.reach))) {
      kept.push(p);
      continue;
    }
    undergrowth(i);
  }
  markInner(placed, plan.cols);
  return placed;
}

/** The landmark: every tree with its foot in the grove becomes undergrowth, then one grove tree is added on each point (its own
 *  foot, a blocked tile: the plan's foot there stays as undergrowth), turned square to the camera and drawn without lean. */
function landmarks(placed: GeoPlace[], o: PlaceOpts, cols: number, undergrowth: (i: number) => void, open: Open) {
  const g = o.grove;
  if (g)
    placed.forEach((p, i) => {
      if (TREES.includes(p.kind) && p.x >= g.x && p.x < g.x + g.w && p.z >= g.y && p.z < g.y + g.h) undergrowth(i);
    });
  for (const pt of o.landmark ?? []) {
    // The landmark's crown is at most DEEP_REACH in radius, whatever size the contract asks, and its top hides no walkable tile to
    // the north (the camera's 52°: a point h tall hides 0.78·h tiles behind it; U3c occlusion ≥ 85 %).
    const size = Math.min(pt.size ?? LANDMARK_SIZE, DEEP_REACH / SHAPE.grove.half!, landmarkTop(open, pt.x, pt.y) / SHAPE.grove.top);
    const e = extentOf('grove', size);
    // The deep wood's height limit does not apply (it is deep); its reach is the overhang's (LANDMARK_OVERHANG).
    const seed = Math.floor(hash2(Math.round(pt.x * 53), Math.round(pt.y * 59), 75) * 2 ** 31);
    placed.push({ kind: 'grove', x: pt.x, z: pt.y, size, r: LANDMARK_FOOT, seed, yaw: 0, tile: Math.floor(pt.y) * cols + Math.floor(pt.x), top: e.top, reach: e.reach, ceiling: Infinity, reachMax: e.reach, demoted: false, landmark: true, still: true, deep: true });
  }
}

/** Highest a landmark at (x, y) may reach: rows to the nearest walkable tile north (x±1, ≤ 10) / 0.78 + LANDMARK_SLACK (U3c occlusion). */
export function landmarkTop(open: Open, x: number, y: number): number {
  for (let d = 1; d <= 10; d += 1) for (let dx = -1; dx <= 1; dx += 1) if (open(Math.floor(x) + dx, Math.floor(y) - d)) return (y - (Math.floor(y) - d + 0.5)) / 0.78 + LANDMARK_SLACK;
  return Infinity;
}

/** Marks the deep trees of the area whose eight neighbour tiles hold deep trees too. */
function markInner(placed: GeoPlace[], cols: number) {
  const deepAt = new Set(placed.filter((p) => p.deep && p.tile >= 0 && TREES.includes(p.kind)).map((p) => p.tile));
  for (let i = 0; i < placed.length; i += 1) {
    const p = placed[i]!;
    if (!p.deep || p.tile < 0 || !deepAt.has(p.tile)) continue;
    const x = p.tile % cols;
    let ring = true;
    for (let dy = -1; dy <= 1 && ring; dy += 1) for (let dx = -1; dx <= 1 && ring; dx += 1) if ((dx || dy) && (x + dx < 0 || x + dx >= cols || !deepAt.has(p.tile + dy * cols + dx))) ring = false;
    if (ring) placed[i] = { ...p, inner: true };
  }
}

/** The decoration of a place: one item, no foot ring, never above DECOR_TOP. */
function decor(kind: 'grass' | 'flower' | 'mushroom', x: number, z: number, size: number, seed: number, tile: number): GeoPlace {
  const s = Math.min(size, DECOR_TOP / SHAPE[kind].top);
  const e = extentOf(kind, s);
  return { kind, x, z, size: s, r: 0, seed, tile, top: e.top, reach: e.reach, ceiling: DECOR_TOP, reachMax: Infinity, demoted: false };
}

/**
 * Grass tufts and flowers on the open grass (in patches, sparse), a denser fringe of grass along the paths and on the banks, and a
 * ring of mushrooms round each `mushrooms` stump. `density` 1 full, 0.55 light.
 */
export function scatterOpen(g: Grid, placed: readonly GeoPlace[], density = 1): GeoPlace[] {
  const out: GeoPlace[] = [];
  const r = (x: number, z: number, k: number) => hash2(Math.round(x * 97), Math.round(z * 89), k);
  const walk = (x: number, z: number) => x >= 0 && z >= 0 && x < g.cols && z < g.rows && !g.blocked[Math.floor(z) * g.cols + Math.floor(x)];
  const step = 0.42 / Math.sqrt(density);
  for (let z = 0.2; z < g.rows; z += step)
    for (let x = 0.2; x < g.cols; x += step) {
      const jx = x + (r(x, z, 14) - 0.5) * step;
      const jz = z + (r(x, z, 15) - 0.5) * step;
      if (!walk(jx, jz)) continue;
      const [path, forest, water, rk] = weightsAt(g, jx, jz);
      const seed = Math.floor(r(x, z, 16) * 2 ** 31);
      const tile = -2;
      const fringe = (path > 0.28 && path < 0.55) || (water > 0.2 && water < 0.5);
      if (fringe && forest + rk < 0.2) {
        if (r(x, z, 17) < 0.55) out.push(decor('grass', jx, jz, 0.9 + r(x, z, 18) * 0.35, seed, tile));
        continue;
      }
      if (path + forest + water + rk > 0.25) continue;
      const patch = noise2(jx * 0.4, jz * 0.4, 8);
      if (patch > 0.62 && r(x, z, 19) < 0.22) out.push(decor('flower', jx, jz, 0.85 + r(x, z, 20) * 0.3, seed, tile));
      else if (r(x, z, 21) < 0.16 + patch * 0.22) out.push(decor('grass', jx, jz, 0.8 + r(x, z, 22) * 0.4, seed, tile));
    }
  for (const p of placed) {
    if (!p.mushrooms) continue;
    for (let k = 0; k < 3; k += 1) {
      const a = hash2(Math.round(p.x * 41), Math.round(p.z * 43), 80 + k) * Math.PI * 2;
      const d = p.reach * 0.9 + 0.08;
      out.push(decor('mushroom', p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, 0.8 + 0.4 * hash2(k, p.tile, 83), Math.floor(hash2(p.tile, k, 84) * 2 ** 31), p.tile));
    }
  }
  return out;
}
