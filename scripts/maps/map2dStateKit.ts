// Helpers of the U5h step (map2dStateStep.ts, design map-2d U5 §B8): the throw-away save's lists read and reset, the things the
// 2D map reports, the difference of two pictures inside one object's box, and a contact sheet of a strip of frames.
// Nothing here touches a save outside the folder the dev server runs on.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { PNG } from 'pngjs';
import type { Pack, PackObject } from '../../src/areas/adventure/logic/map2d/pack';
import { objectLeft } from '../../src/areas/adventure/logic/map2d/objectState';
import type { ThingReport } from '../../src/areas/adventure/scene/map2d/stateLayer';
import type { Map2dState } from '../../src/areas/adventure/scene/map2d/map2dRenderer';
import { sleep, type Env } from './gameForestSteps';
import { DEEP, gameState, placeAt, screenBox, type Box, type Deep, type Point } from './map2dDeepKit';

interface Area { openedChests: string[]; openedGates: string[]; beaten: string[]; activePortals: string[]; openedExits: string[]; foundSecrets: string[]; cleared: Record<string, number>; run: { defeated?: string[]; team: { element?: string; element2?: string }[] } }
interface Save { areas: { sobi_adventure: Area } }

export interface Lists { chests: string[]; gates: string[]; beaten: string[]; portals: string[]; exits: string[]; secrets: string[] }

export interface StateApi {
  env: Env;
  deep: Deep;
  report: (step: string, pass: boolean, detail: Record<string, unknown>) => void;
  page: (tile?: { x: number; y: number }, facing?: string) => Promise<Page>;
  closeSession: () => Promise<void>;
  picture: (page: Page, name: string) => Promise<Buffer>;
  ready: (page: Page) => Promise<unknown>;
  hud: (page: Page, show: boolean) => Promise<unknown>;
}

export const round = (n: number, d = 3) => Number(n.toFixed(d));
export const MIN_DIFF = 0.05;
/** A chest's lid is a small change: its picture counts as changed from here. */
export const CHEST_DIFF = 0.03;

/** Polls the save lists until `ok` holds (the autosave writes a moment after the game changes). */
export async function until(env: Env, ok: (l: Lists) => boolean, ms = 9000) {
  const end = Date.now() + ms;
  while (!ok(lists(env)) && Date.now() < end) await sleep(250);
  return lists(env);
}

/** The party at a spot, the camera on it, the picture of the map. */
export async function look(api: StateApi, page: Page, at: Point, name: string) {
  await placeAt(page, at);
  await page.waitForTimeout(1800);
  return { png: await api.picture(page, name), s: await gameState(page) };
}

const read = (env: Env) => JSON.parse(readFileSync(env.save, 'utf8')) as Save;
const edit = (env: Env, fn: (a: Area) => void) => {
  const s = read(env);
  fn(s.areas.sobi_adventure);
  writeFileSync(env.save, JSON.stringify(s));
};

/** The lists the game keeps for good (what the classic map reads too). */
export function lists(env: Env): Lists {
  const a = read(env).areas.sobi_adventure;
  return { chests: a.openedChests, gates: a.openedGates, beaten: a.beaten, portals: a.activePortals, exits: a.openedExits, secrets: a.foundSecrets };
}

/** The Deep Forest as on a first visit, and a fighter of the two elements the gates want (the page must be closed). */
export function resetDeep(env: Env, gateIds: string[], chestIds: string[]) {
  edit(env, (a) => {
    a.openedChests = a.openedChests.filter((c) => !chestIds.includes(c));
    a.openedGates = a.openedGates.filter((g) => !gateIds.includes(g));
    a.beaten = a.beaten.filter((k) => !k.startsWith(`${DEEP}/`));
    a.activePortals = a.activePortals.filter((p) => p !== DEEP);
    a.foundSecrets = a.foundSecrets.filter((x) => !gateIds.includes(x) && x !== 'cover_f2_a');
    a.run.defeated = [];
    Object.assign(a.run.team[0]!, { element: 'NATURE', element2: 'EARTH' });
  });
}

/** The zone counts as cleared (the way into the next one opens; the page must be closed). */
export const clearZone = (env: Env, zoneId: string) => edit(env, (a) => { a.cleared = { ...a.cleared, [zoneId]: Math.max(1, a.cleared[zoneId] ?? 0) }; });

export const things = (page: Page) => page.evaluate('window.map2dGame.things()') as Promise<ThingReport[]>;
export const revealed = (page: Page) => page.evaluate('window.map2dGame.revealed()') as Promise<number>;
export const thingOf = async (page: Page, kind: string, id: string) => (await things(page)).find((t) => t.kind === kind && t.id === id);

/** The box (world px) one object's pictures cover in all its states. */
export function objectBox(pack: Pack, kind: string, id: string): { x0: number; y0: number; x1: number; y1: number } {
  const all = (pack.objects ?? []).filter((o: PackObject) => o.kind === kind && o.id === id);
  return {
    x0: Math.min(...all.map((o) => objectLeft(o, pack.width))),
    y0: Math.min(...all.map((o) => o.chan[1] - o.ay)),
    x1: Math.max(...all.map((o) => objectLeft(o, pack.width) + o.w)),
    y1: Math.max(...all.map((o) => o.chan[1] - o.ay + o.h)),
  };
}

/** The biggest mean difference (0..1) of a 24 px cell inside `box` of the screen between two pictures. */
export function boxDiff(a: Buffer, b: Buffer, box: Box): number {
  const pa = PNG.sync.read(a);
  const pb = PNG.sync.read(b);
  let best = 0;
  for (let cy = box.top; cy + 24 <= box.bottom; cy += 12)
    for (let cx = box.left; cx + 24 <= box.right; cx += 12) {
      let sum = 0;
      for (let y = cy; y < cy + 24; y += 2)
        for (let x = cx; x < cx + 24; x += 2) {
          const i = (y * pa.width + x) * 4;
          sum += (Math.abs(pa.data[i]! - pb.data[i]!) + Math.abs(pa.data[i + 1]! - pb.data[i + 1]!) + Math.abs(pa.data[i + 2]! - pb.data[i + 2]!)) / 765;
        }
      best = Math.max(best, sum / 144);
    }
  return best;
}

/** The difference of two pictures at an object (both states' extent), the camera being the one `s` tells. */
export function atObject(pack: Pack, s: Map2dState, kind: string, id: string, a: Buffer, b: Buffer): number {
  const r = objectBox(pack, kind, id);
  return boxDiff(a, b, screenBox(s, r.x0, r.y0, r.x1, r.y1));
}

/** Frames side by side (nearest-neighbour, `cell` px wide each, `cols` to a row) in one picture. */
export function sheet(out: string, name: string, frames: Buffer[], cols: number, cell = 400) {
  const imgs = frames.map((f) => PNG.sync.read(f));
  const h = Math.round((cell * imgs[0]!.height) / imgs[0]!.width);
  const rows = Math.ceil(imgs.length / cols);
  const sheetPng = new PNG({ width: cols * cell, height: rows * h });
  imgs.forEach((img, n) => {
    const [ox, oy] = [(n % cols) * cell, Math.floor(n / cols) * h];
    for (let y = 0; y < h; y += 1)
      for (let x = 0; x < cell; x += 1) {
        const from = (Math.floor((y * img.height) / h) * img.width + Math.floor((x * img.width) / cell)) * 4;
        const to = ((oy + y) * sheetPng.width + ox + x) * 4;
        for (let c = 0; c < 4; c += 1) sheetPng.data[to + c] = img.data[from + c]!;
      }
  });
  writeFileSync(join(out, `m2d_${name}.png`), PNG.sync.write(sheetPng));
}
