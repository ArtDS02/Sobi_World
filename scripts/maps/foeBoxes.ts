// What hides what on an area's picture (decision 103): the outlines of the creatures, of the things one uses and of the landmark as they
// are drawn (foePictures.json, measured by foePictures.py), and the share of the one standing behind that the one in front of it hides.
// Read by placeFoes.ts and tests/unit/adventureCrowd.test.ts. Pure. Positions are quarter tiles.
import type { AreaMap, MapGroup } from '../../src/areas/adventure/logic/config/content';
import { WALK_TILES } from '../../src/areas/adventure/logic/maps';
import data from './foePictures.json';

const Q = 4;
/** The most of a picture another may hide. */
export const MOST_HIDDEN = 0.2;
export type Face = 'left' | 'right';

interface Mask {
  id: number;
  left: number;
  up: number;
  w: number;
  h: number;
  cells: Uint8Array;
  count: number;
}

/** A picture where it stands: its anchor (the feet) and its outline. */
export interface Pic {
  mask: Mask;
  x: number;
  y: number;
}

/** An outline of the files: its cells, as many to a row as it is wide. */
export const outline = ([left, up, w, rows]: [number, number, number, string], id: number): Mask => {
  const lines = rows.split('.').map((r) => [...r].map((c) => parseInt(c, 16).toString(2).padStart(4, '0')).join('').padStart(w, '0').slice(-w));
  const cells = Uint8Array.from(lines.join(''), Number);
  return { id, left, up, w, h: lines.length, cells, count: cells.reduce((a, b) => a + b, 0) };
};
const masks = (data.masks as [number, number, number, string][]).map(outline);
/** The same outlines looking the other way. */
const mirrored = masks.map((m): Mask => {
  const cells = new Uint8Array(m.cells.length);
  for (let y = 0; y < m.h; y += 1) for (let x = 0; x < m.w; x += 1) cells[y * m.w + x] = m.cells[y * m.w + m.w - 1 - x]!;
  return { ...m, id: m.id + masks.length, left: m.w - m.left, cells };
});

type Look = [mask: number, left: number, right: number, flies: number];
const creatures = data.creatures as unknown as Record<string, Record<string, Look>>;
interface Placed {
  kind: string;
  at: number[];
  mask: number | null;
}
const things = data.things as unknown as Record<string, Record<string, Placed>>;

export type Foe = Pick<MapGroup, 'kind' | 'pool' | 'disguise'>;

/** One group for each species that may lead it: every one of them has to be seen. */
const rows = new WeakMap<Foe, Foe[]>();
export function leaders(g: Foe): Foe[] {
  let of = rows.get(g);
  if (!of) {
    const first = new Map(g.pool.map((row) => [row.enemies[0]!, { kind: g.kind, pool: [row], disguise: g.disguise }]));
    rows.set(g, (of = g.disguise ? [g] : [...first.values()]));
  }
  return of;
}

/** The biggest picture a group may show (its leader changes with the row drawn from its pool). */
const looks = new WeakMap<Foe['pool'], Map<string, Look>>();
function lookOf(g: Foe): Look {
  let of = looks.get(g.pool);
  if (!of) looks.set(g.pool, (of = new Map()));
  let look = of.get(g.kind);
  if (!look) {
    const all = g.pool.map((p) => creatures[p.enemies[0]!.replace('enemy_', '')]?.[g.kind]).filter((l) => l !== undefined);
    if (!all.length) throw new Error(`no picture of ${g.pool[0]!.enemies[0]} (${g.kind}): run foePictures.py`);
    of.set(g.kind, (look = all.reduce((a, b) => (masks[b[0]]!.count > masks[a[0]]!.count ? b : a))));
  }
  return look;
}

/** A mimic still looks like the chest it plays. */
const CHEST = Object.values(things).flatMap((t) => Object.values(t)).find((t) => t.kind === 'chest')!.mask!;

export function foePic(g: Foe, p: { x: number; y: number }, face: Face): Pic {
  const n = g.disguise ? CHEST : lookOf(g)[0];
  return { mask: (face === 'left' ? mirrored : masks)[n]!, x: p.x * Q + Q / 2, y: p.y * Q + Q / 2 };
}

/** The tiles a creature's feet are on at `p`, left to right; a flyer's own tile. */
export function stance(g: Foe, p: { x: number; y: number }, face: Face): number[] {
  if (g.disguise) return [p.x];
  const [, left, right, flies] = lookOf(g);
  if (flies) return [p.x];
  const [a, b] = face === 'left' ? [-right, -left] : [left, right];
  const from = Math.floor(p.x + 0.5 + a + 0.1);
  const to = Math.floor(p.x + 0.5 + b - 0.1);
  return Array.from({ length: Math.max(1, to - from + 1) }, (_, i) => from + i);
}

/** How many of those tiles are not ground: wall, water, cliff, or painted so (`painted`). */
export const offGround = (map: AreaMap, g: Foe, p: { x: number; y: number }, face: Face, painted: (x: number, y: number) => boolean): number =>
  stance(g, p, face).filter((x) => !WALK_TILES.has(map.terrain[p.y]?.[x] ?? '#') || painted(x, p.y)).length;

export interface ThingPic extends Pic {
  id: string;
  kind: string;
}

/** The things of an area as they are drawn, a moved chest at its new place; an area drawn without one leaves it out. */
export function thingPics(map: AreaMap): ThingPic[] {
  return Object.entries(things[map.id] ?? {}).flatMap(([id, t]) => {
    if (t.mask === null) return [];
    const chest = t.kind === 'chest' ? map.chests.find((c) => c.id === id) : undefined;
    // The released world has not every exit of the picture.
    if (t.kind === 'exit' && !map.exits.some((e) => e.id === id)) return [];
    const [x, y] = chest ? [chest.x * Q + Q / 2, (chest.y + 1) * Q] : t.at;
    return [{ id, kind: t.kind, mask: masks[t.mask]!, x: x!, y: y! }];
  });
}

const known = new Map<string, number>();
/** Cells two pictures share. */
function shared(a: Pic, b: Pic): number {
  const dx = b.x - b.mask.left - (a.x - a.mask.left);
  const dy = b.y - b.mask.up - (a.y - a.mask.up);
  if (dx >= a.mask.w || dy >= a.mask.h || -dx >= b.mask.w || -dy >= b.mask.h) return 0;
  const key = `${a.mask.id},${b.mask.id},${dx},${dy}`;
  let n = known.get(key);
  if (n === undefined) {
    n = 0;
    for (let y = Math.max(0, dy); y < Math.min(a.mask.h, dy + b.mask.h); y += 1)
      for (let x = Math.max(0, dx); x < Math.min(a.mask.w, dx + b.mask.w); x += 1) n += a.mask.cells[y * a.mask.w + x]! & b.mask.cells[(y - dy) * b.mask.w + x - dx]!;
    known.set(key, n);
  }
  return n;
}

/** How many cells of `a` lie under any of the pictures drawn over it, as a share of it. */
export function buried(a: Pic, over: readonly Pic[]): number {
  const near = over.filter((b) => shared(a, b));
  if (!near.length) return 0;
  let n = 0;
  for (let y = 0; y < a.mask.h; y += 1)
    for (let x = 0; x < a.mask.w; x += 1) {
      if (!a.mask.cells[y * a.mask.w + x]) continue;
      const [px, py] = [a.x - a.mask.left + x, a.y - a.mask.up + y];
      if (near.some((b) => {
        const [bx, by] = [px - b.x + b.mask.left, py - b.y + b.mask.up];
        return bx >= 0 && by >= 0 && bx < b.mask.w && by < b.mask.h && b.mask.cells[by * b.mask.w + bx];
      })) n += 1;
    }
  return n / a.mask.count;
}

/** The share of the picture standing behind (its feet higher up) that the other hides; of the smaller one when they stand level. */
export function hidden(a: Pic, b: Pic): number {
  const n = shared(a, b);
  return n ? n / (a.y === b.y ? Math.min(a.mask.count, b.mask.count) : (a.y < b.y ? a : b).mask.count) : 0;
}

/** The most of a creature's picture that may stick out of the map. */
export const MOST_OUT = 0.03;

/** The share of a creature's picture that sticks out of the map, or into its rim of `rim` tiles; the worst of the leaders its pool may
 * draw. None for a mimic, which is a chest to look at. */
export function outside(map: Pick<AreaMap, 'cols' | 'rows'>, g: Foe, p: { x: number; y: number }, face: Face, rim = 0): number {
  if (g.disguise) return 0;
  const r = rim * Q;
  const shares = g.pool.map((row) => {
    const look = creatures[row.enemies[0]!.replace('enemy_', '')]?.[g.kind];
    if (!look) return 0;
    const mask = (face === 'left' ? mirrored : masks)[look[0]]!;
    const left = p.x * Q + Q / 2 - mask.left;
    const top = p.y * Q + Q / 2 - mask.up;
    if (left >= r && top >= r && left + mask.w <= map.cols * Q - r && top + mask.h <= map.rows * Q - r) return 0;
    let n = 0;
    for (let y = 0; y < mask.h; y += 1)
      for (let x = 0; x < mask.w; x += 1) if (mask.cells[y * mask.w + x] && (left + x < r || top + y < r || left + x >= map.cols * Q - r || top + y >= map.rows * Q - r)) n += 1;
    return n / mask.count;
  });
  return Math.max(...shares);
}

/** What is over the limit counts, the more the worse. */
export const beyond = (a: Pic, b: Pic): number => {
  const share = hidden(a, b);
  return share > MOST_HIDDEN ? 1 + share : 0;
};

const GATES = ['gate', 'exit'];
/** Do two things count against each other: a chest with anything, and whatever stands before a gate. */
export function minded(a: ThingPic, b: ThingPic): boolean {
  if (a.kind === 'chest' || b.kind === 'chest') return a.kind !== b.kind;
  const [back, front] = a.y <= b.y ? [a, b] : [b, a];
  return GATES.includes(back.kind) && front.kind !== back.kind;
}

export interface Crowding {
  ids: [string, string];
  share: number;
}

/** Every pair of pictures of an area of which one hides more of the other than it may, the creatures of night and rain included. */
export function crowding(map: AreaMap): Crowding[] {
  const foes = map.groups.flatMap((g) => leaders(g).map((l) => ({ id: g.id, ...foePic(l, g, g.face ?? 'right') })));
  const all = thingPics(map);
  const out: Crowding[] = [];
  const test = (a: Pic & { id: string }, b: Pic & { id: string }) => {
    const share = a.id === b.id ? 0 : hidden(a, b);
    const known = out.find((c) => c.ids[0] === a.id && c.ids[1] === b.id);
    if (share > (known?.share ?? MOST_HIDDEN)) {
      if (known) known.share = share;
      else out.push({ ids: [a.id, b.id], share });
    }
  };
  foes.forEach((a, i) => {
    foes.slice(i + 1).forEach((b) => test(a, b));
    all.forEach((t) => test(a, t));
  });
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => minded(a, b) && test(a, b)));
  return out;
}
