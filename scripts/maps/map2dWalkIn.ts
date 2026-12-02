// How the edges step (map2dEdgeStep.ts, design map-2d U6a 3) gets the party to a spot and what it measures there. `walkIn` really
// walks: the party is put down on a way to the spot that its feet can walk, far enough off for the whole line of followers to trail
// on it, and goes there with the keys (`place` alone lays the followers out in a line of its own, on trees or past the picture).
// `bodiesOut` measures every member's whole body against the canvas, not the point between its feet. `topScan` goes over every
// spot that can be reached on the map and says how far a standing leader's head would rise past the picture's top if it were not held below it.
import type { Page } from '@playwright/test';
import { canStand } from '../../src/systems/character';
import { MAPS, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { FOLLOWER_TALL, LEADER_TALL } from '../../src/areas/adventure/logic/map2d/layers';
import { groupPosition, tileCenter, walkableOf } from '../../src/areas/adventure/logic/maps';
import type { Map2dState } from '../../src/areas/adventure/scene/map2d/map2dRenderer';
import { gameState, placeAt, type Point } from './map2dDeepKit';

const STEP = 10;
/** Three followers 52 px apart, and some more: the line laid out by `place` is off the trail once the party has walked this far. */
const WALK_PX = 230;
/** Half the drawn width of the leader and of a follower (px), and how far under the point between the feet the picture ends (walker.ts). */
const HALF = { leader: 25, follower: 30 };
const FEET = { leader: 6, follower: 4 };
const FOE_PX = 110;

const id = (x: number, y: number) => y * 10_000 + x;

/** The shortest way (10 px grid, feet box, clear of the foes' groups) from `to` outward, until it is `far` px long; `to` last. In a closed
 * pocket smaller than that, the longest way there is, walked there and back so the followers still trail on it (null: none of half the length). */
function wayTo(map: AreaMap, to: Point, far: number): Point[] | null {
  const ground = walkableOf(map);
  const foes = map.groups.map((g) => groupPosition(map, g));
  const free = (p: Point) => canStand(p, ground) && foes.every((f) => Math.hypot(f.x - p.x, f.y - p.y) > FOE_PX);
  const prev = new Map<number, Point | null>([[id(to.x, to.y), null]]);
  const queue: [Point, number][] = [[to, 0]];
  let [longest, length] = [to, 0];
  const back = (p: Point) => {
    const way: Point[] = [];
    for (let at: Point | null = p; at; at = prev.get(id(at.x, at.y)) ?? null) way.push(at);
    return way;
  };
  for (let i = 0; i < queue.length; i += 1) {
    const [p, d] = queue[i]!;
    if (d >= far) return back(p);
    longest = p;
    length = d;
    for (const [dx, dy] of [[STEP, 0], [-STEP, 0], [0, STEP], [0, -STEP]] as const) {
      const q = { x: p.x + dx, y: p.y + dy };
      if (prev.has(id(q.x, q.y)) || !free(q)) continue;
      prev.set(id(q.x, q.y), p);
      queue.push([q, d + STEP]);
    }
  }
  if (length < far / 2) return null;
  const way = back(longest);
  return [...way].reverse().concat(way.slice(1));
}

/** Walks the party to `to` with the keys; returns how (the px it walked), or `walked: 0` when no such way exists (it is put down there). */
export async function walkIn(page: Page, map: AreaMap, to: Point, facing: 'up' | 'down' | 'left' | 'right') {
  const way = wayTo(map, to, WALK_PX);
  if (!way) {
    await placeAt(page, to, facing);
    return { walked: 0, offBy: 0 };
  }
  await placeAt(page, way[0]!, facing);
  await page.waitForTimeout(500);
  const down = new Set<string>();
  const want = async (keys: string[]) => {
    for (const k of [...down]) if (!keys.includes(k)) { await page.keyboard.up(k); down.delete(k); }
    for (const k of keys) if (!down.has(k)) { await page.keyboard.down(k); down.add(k); }
  };
  let walked = 0;
  let last = way[0]!;
  let next = 2;
  for (let tries = 0; tries < 400 && next < way.length + 2; tries += 1) {
    const goal = way[Math.min(next, way.length - 1)]!;
    const s = await gameState(page);
    walked += Math.hypot(s.x - last.x, s.y - last.y);
    last = { x: s.x, y: s.y };
    const [dx, dy] = [goal.x - s.x, goal.y - s.y];
    if (Math.abs(dx) <= 6 && Math.abs(dy) <= 6) {
      if (next >= way.length - 1) break;
      next += 2;
      continue;
    }
    await want([...(dx > 4 ? ['KeyD'] : dx < -4 ? ['KeyA'] : []), ...(dy > 4 ? ['KeyS'] : dy < -4 ? ['KeyW'] : [])]);
    await page.waitForTimeout(16);
  }
  await want([]);
  const s = await gameState(page);
  return { walked: Math.round(walked), offBy: Math.round(Math.hypot(s.x - to.x, s.y - to.y)) };
}

/** Holds a key until the party stands against the wall on that side (or has gone `most` px); for the farthest spot on that side. */
export async function push(page: Page, key: string, most = 60) {
  const from = await gameState(page);
  let was = from;
  await page.keyboard.down(key);
  for (let i = 0; i < 30; i += 1) {
    await page.waitForTimeout(60);
    const s = await gameState(page);
    if (i > 3 && s.x === was.x && s.y === was.y) break;
    if (Math.hypot(s.x - from.x, s.y - from.y) > most) break;
    was = s;
  }
  await page.keyboard.up(key);
}

/** How far (screen px) each member's body reaches past the canvas, per side; the worst of all and who. */
export function bodiesOut(s: Map2dState) {
  const k = s.screenPerPx;
  const rows = [{ who: 'leader', x: s.x, y: s.y }, ...s.followers.map((f, i) => ({ who: `follower${i + 1}`, ...f }))].map((p) => {
    const kind = p.who === 'leader' ? 'leader' : 'follower';
    const tall = kind === 'leader' ? LEADER_TALL : FOLLOWER_TALL;
    const left = (p.x - HALF[kind] - s.view.x) * k;
    const right = (p.x + HALF[kind] - s.view.x) * k;
    const bottom = (p.y + FEET[kind] - s.view.y) * k;
    // The leader's picture is held below the map's top edge (walker.ts keepBelow): its own drawn top counts, not a guess from its feet.
    const top = kind === 'leader' ? (s.leaderTop - s.view.y) * k : bottom - tall * k;
    return { who: p.who, left: -left, top: -top, right: right - s.view.width, bottom: bottom - s.view.height };
  });
  const out = rows.map((r) => ({ who: r.who, px: Math.round(Math.max(0, r.left, r.top, r.right, r.bottom) * 10) / 10 }));
  return { inside: out.every((o) => o.px === 0), out };
}

/** Every spot the leader's feet can reach from the spawn with all gates open (10 px grid): where its head would pass the picture's top were it not held below it (walker.ts keepBelow), and by how much. */
export function topScan(map: AreaMap = MAPS.map_forest_deep!) {
  const open = new Set(map.gates.map((g) => g.id));
  const ground = walkableOf(map, open);
  const start = tileCenter(map, map.spawn.x, map.spawn.y);
  const seen = new Set([id(start.x, start.y)]);
  const queue = [start];
  const over: { x: number; y: number; px: number }[] = [];
  for (let i = 0; i < queue.length; i += 1) {
    const p = queue[i]!;
    const px = LEADER_TALL - FEET.leader - p.y;
    if (px > 0) over.push({ ...p, px });
    for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]] as const) {
      const q = { x: p.x + dx, y: p.y + dy };
      if (seen.has(id(q.x, q.y)) || !canStand(q, ground)) continue;
      seen.add(id(q.x, q.y));
      queue.push(q);
    }
  }
  const xs = over.map((o) => o.x);
  return { reachable: queue.length, spotsHeldDown: over.length, worstPx: Math.round(Math.max(0, ...over.map((o) => o.px)) * 10) / 10, xFrom: xs.length ? Math.min(...xs) : null, xTo: xs.length ? Math.max(...xs) : null, lowestY: Math.min(...queue.map((q) => q.y)) };
}
