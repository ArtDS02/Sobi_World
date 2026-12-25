// U5i steps of map2dDeep.ts (design map-2d U5 §B9): P11 (landmark and NPC), the 8 dense spots (C10), the strip of the party
// walking P1 -> P3 (C9), the grey pictures of P1 / P12 / P13 (C11) and the save written while walking (C3).
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { SEE_THROUGH } from '../../src/areas/adventure/logic/map2d/layers';
import { tileCenter, WALK_TILES } from '../../src/areas/adventure/logic/maps';
import type { ThingReport } from '../../src/areas/adventure/scene/map2d/stateLayer';
import { readRun, sleep, type Env } from './gameForestSteps';
import { denseSpots, grey, round, separation } from './map2dAcceptKit';
import { DEEP, gameState, overview, placeAt, pointsOf, standNear, type Deep, type Point } from './map2dDeepKit';
import { solidCover, type PilotState } from './map2dPilotKit';
import { mainBridge } from './map2dWaterStep';

export interface AcceptApi {
  env: Env;
  deep: Deep;
  report: (step: string, pass: boolean, detail: Record<string, unknown>) => void;
  page: (tile?: Point, facing?: string) => Promise<Page>;
  closeSession: () => Promise<void>;
  picture: (page: Page, name: string) => Promise<Buffer>;
  hud: (page: Page, show: boolean) => Promise<unknown>;
}

const KEYS = { right: 'KeyD', left: 'KeyA', down: 'KeyS', up: 'KeyW' } as const;
const DIRS: { key: keyof typeof KEYS; dx: number; dy: number }[] = [{ key: 'right', dx: 1, dy: 0 }, { key: 'left', dx: -1, dy: 0 }, { key: 'down', dx: 0, dy: 1 }, { key: 'up', dx: 0, dy: -1 }];

/** The picture of an 800 x 450 px frame around the leader (what the team looks like in 800 px), kept inside the page. */
async function crop(api: AcceptApi, page: Page, name: string) {
  const s = await gameState(page);
  const [w, h] = (await page.evaluate('[innerWidth, innerHeight]')) as [number, number];
  const cx = s.view.left + (s.x - s.view.x) * s.screenPerPx;
  const cy = s.view.top + (s.y - s.view.y) * s.screenPerPx - 60;
  const clip = { x: Math.max(0, Math.min(w - 800, Math.round(cx - 400))), y: Math.max(0, Math.min(h - 450, Math.round(cy - 225))), width: Math.min(800, w), height: Math.min(450, h) };
  await page.screenshot({ path: join(api.env.out, `m2d_${name}.png`), clip });
  return { s, clip };
}

/** P11: the landmark and the NPC, each drawn and in view. */
export async function p11Step(api: AcceptApi) {
  const { deep, report } = api;
  const page = await api.page();
  await api.hud(page, false);
  const want = [{ kind: 'prop', id: `${deep.map.props[0]!.prop}@${deep.map.props[0]!.x},${deep.map.props[0]!.y}`, at: deep.map.props[0]! }, { kind: 'npc', id: deep.map.npcs[0]!.id, at: deep.map.npcs[0]! }];
  for (const w of want) {
    await placeAt(page, standNear(deep.map, tileCenter(deep.map, w.at.x, w.at.y + 2)));
    await page.waitForTimeout(1800);
    const things = (await page.evaluate('window.map2dGame.things()')) as ThingReport[];
    const t = things.find((q) => q.kind === w.kind && q.id === w.id);
    await api.picture(page, `p11_${w.kind}`);
    report(`P11_${w.kind}`, !!t?.visible && t.alpha > 0.5, { id: w.id, tile: [w.at.x, w.at.y], thing: t ? { visible: t.visible, alpha: round(t.alpha), state: t.state } : null });
  }
}

/** C10: the eight dense spots; the party walks in, and no member is more than half behind a solid piece. */
export async function denseStep(api: AcceptApi) {
  const { deep, report } = api;
  const spots = denseSpots(deep);
  const open = (x: number, y: number) => x >= 0 && y >= 0 && x < deep.map.cols && y < deep.map.rows && WALK_TILES.has(deep.map.terrain[y]![x]!);
  const page = await api.page();
  await api.hud(page, false);
  let worst = 0;
  const rows: Record<string, unknown>[] = [];
  for (const [i, sp] of spots.entries()) {
    // Walk in from 4 tiles away so the followers string out behind the leader; where no such run is free, stand on the spot.
    const way = DIRS.find((d) => [1, 2, 3, 4].every((k) => open(sp.tile.x - d.dx * k, sp.tile.y - d.dy * k)));
    const from = way ? tileCenter(deep.map, sp.tile.x - way.dx * 4, sp.tile.y - way.dy * 4) : sp.at;
    await placeAt(page, from);
    await page.waitForTimeout(500);
    if (way) {
      await page.keyboard.down(KEYS[way.key]);
      await page.evaluate(`new Promise((done) => { const t0 = performance.now(); const tick = () => { const s = window.map2dGame.state(); if (Math.hypot(s.x - ${sp.at.x}, s.y - ${sp.at.y}) < 8 || performance.now() - t0 > 4000) done(); else requestAnimationFrame(tick); }; tick(); })`);
      await page.keyboard.up(KEYS[way.key]);
    }
    await page.waitForTimeout(1500);
    const { s } = await crop(api, page, `dense_${i + 1}`);
    const body = { x: s.x, y: s.y, followerSpots: s.followers, fading: Object.fromEntries(s.fadedKeys.map((k) => [k, SEE_THROUGH])), seal: false } as unknown as PilotState;
    const cover = solidCover(deep.pack, deep.dir, body);
    worst = Math.max(worst, ...cover);
    rows.push({ tile: [sp.tile.x, sp.tile.y], pixels: sp.pixels, walkedIn: !!way, party: cover.length, solidCover: cover, fadedPieces: s.fadedKeys.length });
  }
  const apartOk = spots.every((a, i) => spots.every((b, j) => i === j || Math.hypot(a.tile.x - b.tile.x, a.tile.y - b.tile.y) >= 6));
  report('C10_dense_spots', spots.length === 8 && apartOk && worst <= 0.5 && rows.every((r) => (r.party as number) >= 4), { worstSolidCover: worst, spots: rows });
}

/** The tiles of a shortest walk between two tiles over the terrain, ends included. */
function walk(deep: Deep, a: Point, b: Point): Point[] {
  const { map } = deep;
  const id = (p: Point) => p.y * map.cols + p.x;
  const prev = new Map<number, Point | null>([[id(a), null]]);
  const queue = [a];
  for (let i = 0; i < queue.length; i += 1) {
    const c = queue[i]!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const n = { x: c.x + dx, y: c.y + dy };
      if (n.x < 0 || n.y < 0 || n.x >= map.cols || n.y >= map.rows || prev.has(id(n)) || !WALK_TILES.has(map.terrain[n.y]![n.x]!)) continue;
      prev.set(id(n), c);
      queue.push(n);
    }
  }
  const path: Point[] = [];
  for (let c: Point | null | undefined = b; c; c = prev.get(id(c))) path.unshift(c);
  return path;
}

/** C9: 14 frames evenly along the road from P1 to P3 (the party set on each point: a picture stalls a running walk). */
export async function walkStep(api: AcceptApi) {
  const { deep, report } = api;
  const at = pointsOf(deep);
  const page = await api.page();
  await api.hud(page, false);
  const tile = (p: Point) => ({ x: Math.floor(p.x / deep.map.tile), y: Math.floor(p.y / deep.map.tile) });
  const path = walk(deep, deep.map.spawn, tile(at.front));
  const FRAMES = 14;
  const rows: { frame: number; at: number[]; trunkFaded: boolean }[] = [];
  for (let i = 0; i < FRAMES; i += 1) {
    const t = path[Math.round((i * (path.length - 1)) / (FRAMES - 1))]!;
    const p = i === FRAMES - 1 ? at.front : tileCenter(deep.map, t.x, t.y);
    await placeAt(page, p);
    await page.waitForTimeout(400);
    const { s } = await crop(api, page, `walk_p1_p3_${String(i).padStart(2, '0')}`);
    rows.push({ frame: i, at: [Math.round(s.x), Math.round(s.y)], trunkFaded: s.fadedKeys.includes(at.trunk.key) });
  }
  report('C9_walk_strip_p1_p3', rows.length === FRAMES && path.length > 1, { frames: FRAMES, tilesOnTheRoad: path.length, spacing: 'equal arc steps over tiles', fadedAt: rows.filter((r) => r.trunkFaded).map((r) => r.frame), from: rows[0]!.at, to: rows.at(-1)!.at, trunk: at.trunk.key });
}

/** C11: P1, P12 and P13 in grey; the road (walkable tiles) must stand apart from the blocked ground. */
export async function greyStep(api: AcceptApi) {
  const { deep, report } = api;
  const page = await api.page();
  await api.hud(page, false);
  const spawn = tileCenter(deep.map, deep.map.spawn.x, deep.map.spawn.y);
  const points: [string, Point | null][] = [['p1', spawn], ['p12', mainBridge(deep)], ['p13', null]];
  for (const [name, p] of points) {
    await placeAt(page, p ?? spawn);
    if (!p) await overview(page, true);
    await page.waitForTimeout(1800);
    const png = await api.picture(page, `gray_${name}_colour`);
    const s = await gameState(page);
    writeFileSync(join(api.env.out, `m2d_gray_${name}.png`), grey(png));
    const sep = separation(png, deep, s);
    if (!p) await overview(page, false);
    report(`C11_gray_${name}`, sep.auc >= 0.65 && sep.walkTiles > 20 && sep.blockTiles > 20, { ...sep, passIf: 'auc >= 0.65' });
  }
}

/** C3: walk 5 s, wait 3.5 s: the save's run.x / run.y are the party's spot (within 1 px). */
export async function saveStep(api: AcceptApi) {
  const { deep, env, report } = api;
  const page = await api.page();
  const at = pointsOf(deep);
  const keys = [at.front.x > at.spawn.x ? 'KeyD' : 'KeyA', at.front.y > at.spawn.y ? 'KeyS' : 'KeyW'];
  const before = await gameState(page);
  for (const k of keys) await page.keyboard.down(k);
  await page.waitForTimeout(5000);
  for (const k of keys) await page.keyboard.up(k);
  await sleep(3500);
  const s = await gameState(page);
  const run = readRun(env);
  const moved = Math.hypot(s.x - before.x, s.y - before.y);
  report('C3_save_matches_the_party', moved > 30 && run.mapId === DEEP && Math.abs(run.x - s.x) <= 1 && Math.abs(run.y - s.y) <= 1, { movedPx: Math.round(moved), party: [round(s.x, 1), round(s.y, 1)], save: [round(run.x, 1), round(run.y, 1)] });
}
