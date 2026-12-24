// One area as placeFoes.ts reads it: the review world and, for a released area, the released one (decision 101: a few tiles and
// exits differ), judged together so a guard holds in both. The ground rules are the game's own (logic/maps.ts).
import { mapsForGame, selectTrial } from '../../src/areas/adventure/logic/config/reviewScope';
import type { AreaMap } from '../../src/areas/adventure/logic/config/content';
import { MOST_OUT, offGround, outside, type Face, type Foe } from './foeBoxes';
import { around, flood, xy } from './placeFoesGrid';
import paintedTiles from './placeFoesPainted.json';

export interface Spot {
  x: number;
  y: number;
}

type Rules = typeof import('../../src/areas/adventure/logic/maps');

export interface View {
  map: AreaMap;
  modes: AreaMap[];
  cols: number;
  rows: number;
  /** Walkable with every gate open, in either world. */
  free: (i: number) => boolean;
  /** Walkable and reached from the spawn with every gate open, in every world. */
  ground: (i: number) => boolean;
  /** Reached from the spawn with every gate shut, in every world. */
  shut: (i: number) => boolean;
  /** Walkable, but the area's picture shows water, a fall, a cliff or cloud there: no creature or moved chest stands on it. */
  painted: (i: number) => boolean;
  /** Where the party can appear: the spawn, the named spawns, every arrival (with the area it comes from). */
  arrivals: (Spot & { from?: string })[];
}

export const at = (v: { cols: number }, p: Spot) => p.y * v.cols + p.x;
export const dist = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
export const cheb = (p: Spot, r: Spot & { w?: number; h?: number }) => Math.max(r.x - p.x, 0, p.x - (r.x + (r.w ?? 1) - 1), r.y - p.y, p.y - (r.y + (r.h ?? 1) - 1));

export function viewOf(rules: Rules, raw: AreaMap, all: readonly AreaMap[]): View {
  selectTrial('');
  const released = mapsForGame({ maps: all as AreaMap[] }).maps.find((m) => m.id === raw.id);
  selectTrial('map_forest_edge');
  const modes = released ? [raw, released] : [raw];
  const gates = new Set(raw.gates.map((g) => g.id));
  const open = modes.map((m) => rules.blockedTiles(m, gates));
  const reach = modes.map((m) => rules.reachableTiles(m, m.spawn, gates));
  const shut = modes.map((m) => rules.reachableTiles(m, m.spawn));
  const incoming = all.flatMap((o) => o.exits.filter((e) => e.to === raw.id).map((e) => ({ x: e.arriveX, y: e.arriveY, from: o.id })));
  // A named spawn is where an exit of another area lands: it carries that area too.
  const named = (raw.spawns ?? []).map((sp) => ({ x: sp.x, y: sp.y, from: incoming.find((a) => a.x === sp.x && a.y === sp.y)?.from }));
  const arrivals = [raw.spawn, ...named, ...incoming];
  const painted = new Set(((paintedTiles as Record<string, number[][]>)[raw.id] ?? []).map(([x, y]) => y! * raw.cols + x!));
  return {
    map: raw,
    modes,
    cols: raw.cols,
    rows: raw.rows,
    free: (i) => open.some((b) => !b[i]),
    ground: (i) => reach.every((r) => r.has(i)),
    shut: (i) => shut.every((r) => r.has(i)),
    painted: (i) => painted.has(i),
    arrivals,
  };
}

/** Is a tile's picture ground on both sides too, so a creature's feet are all on it. */
export const firm = (v: View, p: Spot): boolean => [p.x - 1, p.x, p.x + 1].every((x) => x < 0 || x >= v.cols || !v.painted(at(v, { x, y: p.y })));

/** How much of a creature's stance hangs over water, rock or a cliff, tiles; as the picture shows it. */
export const overEdge = (v: View, g: Foe, p: Spot, face: Face): number =>
  offGround(v.map, g, p, face, (x, y) => v.painted(at(v, { x, y }))) + (firm(v, p) ? 0 : 1);

/** A picture keeps this far from the frame of the map if it can, tiles. */
const RIM = 1.5;
/** Is a creature's picture inside the map's frame; and clear of its rim. */
export const framed = (v: View, g: Foe, p: Spot, face: Face): boolean => outside(v.map, g, p, face) <= MOST_OUT;
export const roomy = (v: View, g: Foe, p: Spot, face: Face): boolean => outside(v.map, g, p, face, RIM) <= MOST_OUT;

/** The way whatever is not on watch looks: into the area. */
export const centred = (map: AreaMap, p: Spot): Face => (p.x + 0.5 <= map.cols / 2 ? 'right' : 'left');

/** The way a guard looks: to where the party comes from, into the area where the way runs up or down (`side` = the ground on the spawn's side of the guards). */
export function watch(v: View, side: ReadonlySet<number>, cells: readonly number[], p: Spot): Face {
  const steps = cells.flatMap((i) => around(v, i).filter((j) => side.has(j)).map((j) => xy(v, j).x - xy(v, i).x));
  const lean = steps.length ? steps.reduce((a, b) => a + b, 0) / steps.length : 0;
  return Math.abs(lean) >= 0.5 ? (lean > 0 ? 'right' : 'left') : centred(v.map, p);
}

/** The tiles one walks up to a thing from (4-neighbours; an exit is also walked into). */
export function goals(v: View, t: Spot & { w?: number; h?: number }, inside = false): number[] {
  const out: number[] = [];
  for (let y = t.y - 1; y <= t.y + (t.h ?? 1); y += 1)
    for (let x = t.x - 1; x <= t.x + (t.w ?? 1); x += 1) {
      const outX = x < t.x || x >= t.x + (t.w ?? 1);
      const outY = y < t.y || y >= t.y + (t.h ?? 1);
      if ((outX && outY) || (!outX && !outY && !inside) || x < 0 || y < 0 || x >= v.cols || y >= v.rows) continue;
      out.push(at(v, { x, y }));
    }
  return out;
}

/** Does holding `more` on top of `held` leave the way from the spawn to every place of `keep` as it was? Judged in each world. */
export function keepsWays(rules: Rules, v: View, held: ReadonlySet<number>, more: readonly number[], keep: readonly number[][]): boolean {
  const all = new Set([...held, ...more]);
  const gates = new Set(v.map.gates.map((g) => g.id));
  return v.modes.every((m) => {
    const blocked = rules.blockedTiles(m, gates);
    const start = [at(v, m.spawn)];
    const before = flood(v, start, (i) => !blocked[i] && !held.has(i));
    const after = flood(v, start, (i) => !blocked[i] && !all.has(i));
    return keep.every((g) => !g.some((i) => before.has(i)) || g.some((i) => after.has(i)));
  });
}

export const walled = (v: View, i: number) => around(v, i, true).length < 8 || around(v, i, true).some((j) => !v.free(j) && !v.map.chests.some((c) => at(v, c) === j));
export const spotOf = (v: View, i: number): Spot => xy(v, i);
