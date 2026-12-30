// What a moved thing must respect on a painted area before it may go into the game, in plain Vietnamese: the game's own checks of an
// area, the rules the shipped maps are tested against (guards, spacing, which way things look) and, on the ground cut to the painting,
// that everything is still reached and nothing guarded is reached past its guard. The page and the dev API run the same list. Pure.
import { AB, ENEMIES, type AreaMap, type MapGroup } from '../../src/areas/adventure/logic/config/content';
import { atBody } from '../../src/areas/adventure/logic/foeBody';
import { exitAt, reachFrom, seamOf, walkableOf, type AreaGrid, type Reach } from '../../src/areas/adventure/logic/ground';
import { guardDistance } from '../../src/areas/adventure/logic/guards';
import { blockedTiles, distanceToThing, groupPosition, thingsOf, tileCenter } from '../../src/areas/adventure/logic/maps';
import { inTouch } from '../../src/areas/adventure/logic/touch';
import type { Vec } from '../../src/systems/character';
import { kindOf, movedKeys, splitKey, spotsOf } from './adventureSpots';
import type { ObjRef } from './mapEditModel';
import { objectName, problemLines } from './mapIssues';

type Tile = { x: number; y: number };
/** Tiles between two groups, and between a group and a way in. */
const APART = 4;

const artOf = (g: MapGroup) => ENEMIES[g.pool[0]!.enemies[0]!]!.art;
const middleLook = (map: AreaMap, p: Tile) => (p.x + 0.5 <= map.cols / 2 ? 'right' : 'left');

/** The display name of a thing of the area by its draft key. */
export const spotName = (map: AreaMap, key: string): string => {
  const [kind, id] = splitKey(key);
  return objectName(map, { kind, id } as ObjRef);
};

/** Where a party can appear: the spawns and every arrival from another area. */
const waysIn = (map: AreaMap, maps: readonly AreaMap[]): Tile[] => [
  map.spawn, ...(map.spawns ?? []), ...maps.flatMap((m) => m.exits.filter((e) => e.to === map.id).map((e) => ({ x: e.arriveX, y: e.arriveY }))),
];

/** Which way a chest looks: towards the path, four steps back from it to the spawn (its picture is painted that way round). */
function chestLook(map: AreaMap) {
  const blocked = blockedTiles(map, new Set(map.gates.map((g) => g.id)));
  const at = (x: number, y: number) => y * map.cols + x;
  const start = at(map.spawn.x, map.spawn.y);
  const from = new Map([[start, start]]);
  const order = new Map([[start, 0]]);
  for (const i of from.keys()) {
    const [x, y] = [i % map.cols, Math.floor(i / map.cols)];
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]] as const) {
      const [nx, ny] = [x + dx, y + dy];
      const j = at(nx, ny);
      if (nx < 0 || ny < 0 || nx >= map.cols || ny >= map.rows || blocked[j] || from.has(j)) continue;
      order.set(j, order.size);
      from.set(j, i);
    }
  }
  return (c: Tile): 'left' | 'right' => {
    const beside = [[0, -1], [-1, 0], [1, 0], [0, 1]].map(([dx, dy]) => at(c.x + dx!, c.y + dy!)).filter((j) => from.has(j));
    let i = beside.sort((a, b) => order.get(a)! - order.get(b)!)[0];
    for (let n = 0; n < 4 && i !== undefined; n += 1) i = from.get(i);
    const dx = i === undefined ? 0 : (i % map.cols) - c.x;
    return dx ? (dx > 0 ? 'right' : 'left') : middleLook(map, c);
  };
}

/** The checks that need no picture: run on every edit. `maps` = every area of the game. */
export function spotProblems(before: AreaMap, after: AreaMap, maps: readonly AreaMap[]): string[] {
  const out = problemLines(after, maps.map((m) => (m.id === after.id ? after : m))).map((l) => l.slice(after.nameVi.length + 2));
  const ways = waysIn(after, maps);
  const far = (a: Tile, b: Tile) => Math.hypot(a.x - b.x, a.y - b.y) >= APART;
  const holds = after.groups.flatMap((g) => (g.guard?.cells ?? []).map(([x, y]) => ({ x, y, by: g.id })));
  const moved = movedKeys(spotsOf(before), spotsOf(after));
  for (const key of moved) {
    const [list, id] = splitKey(key);
    const name = spotName(after, key);
    if (list !== 'groups') {
      const t = thingsOf(after).find((x) => x.kind === kindOf(list) && x.id === id)!;
      const held = holds.find((c) => c.x >= t.x && c.x < t.x + t.w && c.y >= t.y && c.y < t.y + t.h);
      if (held) out.push(`${name} đứng trên ô mà ${objectName(after, { kind: 'groups', id: held.by })} đang canh.`);
      continue;
    }
    const g = after.groups.find((x) => x.id === id)!;
    if (ways.some((p) => !far(p, g) || inTouch(after, g, artOf(g), tileCenter(after, p.x, p.y), false))) out.push(`${name} đứng quá gần chỗ người chơi bước vào map (cần cách ${APART} ô).`);
    const near = after.groups.find((o) => o.id !== id && !far(o, g));
    if (near) out.push(`${name} đứng quá gần ${objectName(after, { kind: 'groups', id: near.id })} (cần cách ${APART} ô).`);
    if ((g.face ?? 'right') !== middleLook(after, g)) out.push(`${name} được vẽ quay sang ${g.face === 'left' ? 'trái' : 'phải'}, nên phải ở nửa ${g.face === 'left' ? 'phải' : 'trái'} của map.`);
  }
  // A thing that moves can turn the path, so every chest is looked at again.
  if (moved.some((k) => splitKey(k)[0] !== 'groups')) {
    const look = chestLook(after);
    for (const c of after.chests) if ((c.face ?? 'right') !== look(c)) out.push(`${spotName(after, `chests:${c.id}`)} được vẽ quay sang ${c.face === 'left' ? 'trái' : 'phải'}, ở chỗ này sẽ quay lưng với lối đi.`);
  }
  return out;
}

interface Access {
  /** With every gate open and every creature beaten. */
  open: Set<string>;
  /** Past no creature on guard. */
  unguarded: Set<string>;
  /** Through no element gate. */
  ungated: Set<string>;
}

/** What can be got to on the cut ground, from every way in, by draft key (exits by "exits:<id>"). */
function accessOf(map: AreaMap, maps: readonly AreaMap[], grid: AreaGrid): Access {
  const t = map.tile;
  const gates = new Set(map.gates.map((g) => g.id));
  const guards = map.groups.filter((g) => g.guard).flatMap((g) => [...g.guard!.cells.map(([x, y]) => ({ x: x * t, y: y * t, width: t, height: t })), ...seamOf(map, g.id, grid)]);
  const listOf = new Map(Object.keys(spotsOf(map)).map((k) => [`${kindOf(splitKey(k)[0])}:${splitKey(k)[1]}`, k]));
  const seen = (reaches: readonly Reach[]) => {
    const near = (at: Vec, far: number, ok: (p: Vec) => boolean) => reaches.some((r) => r.nearest(at, far, ok) !== null);
    const out = new Set<string>();
    for (const thing of thingsOf(map)) {
      const mid = { x: (thing.x + thing.w / 2) * t, y: (thing.y + thing.h / 2) * t };
      const far = (Math.max(thing.w, thing.h) + 2) * t;
      if (near(mid, far, (p) => (thing.kind === 'exit' ? exitAt(map, p)?.id === thing.id : distanceToThing(map, p, thing) < AB.explore.reach - 4)))
        out.add(listOf.get(`${thing.kind}:${thing.id}`) ?? `${thing.kind}s:${thing.id}`);
    }
    for (const g of map.groups) {
      const art = artOf(g);
      if (near(groupPosition(map, g), 5 * t, (p) => atBody(map, g, art, p, !!g.sleep, -3) || guardDistance(map, g, p) < 20)) out.add(`groups:${g.id}`);
    }
    return out;
  };
  const start = tileCenter(map, map.spawn.x, map.spawn.y);
  const all = waysIn(map, maps).map((p) => tileCenter(map, p.x, p.y));
  const from = (points: readonly Vec[], opened: ReadonlySet<string>, more: typeof guards) => {
    const walk = walkableOf(map, opened, [], more, grid);
    const reaches: Reach[] = [];
    for (const p of points) if (!reaches.some((r) => r.has(p))) reaches.push(reachFrom(p, walk));
    return seen(reaches);
  };
  return { open: from([start], gates, []), unguarded: from(all, gates, guards), ungated: from([start], new Set(), []) };
}

/** The checks on the ground cut to the painting: `was` = the grid the game has, `now` = the one cut again for the moved things. */
export function groundProblems(before: AreaMap, was: AreaGrid, after: AreaMap, now: AreaGrid, maps: readonly AreaMap[]): string[] {
  const a = accessOf(before, maps, was);
  const b = accessOf(after, maps, now);
  const name = (key: string) => (splitKey(key)[0] in after || key.startsWith('shrine:') ? spotName(after, key) : 'Cổng dịch chuyển');
  const out: string[] = [];
  for (const key of a.open) if (!b.open.has(key)) out.push(`${name(key)}: không còn đường tới trên nền đã vẽ.`);
  for (const key of b.unguarded) if (key.startsWith('chests:') && !a.unguarded.has(key)) out.push(`${name(key)} phải nằm sau quái canh, chỗ mới đi thẳng tới được.`);
  for (const key of b.ungated) if (key.startsWith('chests:') && !a.ungated.has(key)) out.push(`${name(key)} phải nằm sau cổng nguyên tố, chỗ mới đi thẳng tới được.`);
  for (const key of a.ungated) if (key.startsWith('puzzles:') && !b.ungated.has(key)) out.push(`${name(key)} nằm sau cổng mà nó mở, người chơi sẽ không tới được.`);
  return out;
}
