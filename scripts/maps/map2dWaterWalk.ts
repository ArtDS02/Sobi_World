// The walking strip of the U5g2 step (design map-2d U5 §B8b, C9 for TC3): the party walks along the main road over the main
// bridge (P12) with the water live, keys held (no picture is taken while it walks: a screenshot stalls the page). The page's
// own screencast (CDP) records every frame it paints with its time; WALK_FRAMES of them, the nearest to a fixed beat of
// WALK_GAP_MS, make the strip. Writes every frame and a contact sheet; reports when each was painted and where the party went.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { tileCenter } from '../../src/areas/adventure/logic/maps';
import { gameState, mainRoad, placeAt, type Deep, type Point } from './map2dDeepKit';

export const WALK_FRAMES = 16;
export const WALK_GAP_MS = 250;
/** Road tiles walked before and after the middle of the bridge. */
const BEFORE = 6;
const AFTER = 24;
const SHRINK = 4;

export interface WalkApi {
  deep: Deep;
  out: string;
  bridge: Point;
}

/** The road tiles around the bridge, in walking order (from the spawn's side). */
function walkway(deep: Deep, bridge: Point): Point[] {
  const road = mainRoad(deep.map).reverse().map((t) => tileCenter(deep.map, t.x, t.y));
  let mid = 0;
  road.forEach((p, i) => Math.hypot(p.x - bridge.x, p.y - bridge.y) < Math.hypot(road[mid]!.x - bridge.x, road[mid]!.y - bridge.y) && (mid = i));
  return road.slice(Math.max(0, mid - BEFORE), mid + AFTER + 1);
}

/** Holds the keys toward each point in turn (changing them only when the way turns) until the party is there or `until`. */
async function drive(page: Page, path: Point[], until: number) {
  let held: string[] = [];
  const hold = async (keys: string[]) => {
    for (const k of held) if (!keys.includes(k)) await page.keyboard.up(k);
    for (const k of keys) if (!held.includes(k)) await page.keyboard.down(k);
    held = keys;
  };
  for (const p of path.slice(1)) {
    while (Date.now() < until) {
      const s = await gameState(page);
      const [dx, dy] = [p.x - s.x, p.y - s.y];
      if (Math.hypot(dx, dy) < 16) break;
      await hold([dx > 8 ? 'KeyD' : dx < -8 ? 'KeyA' : '', dy > 8 ? 'KeyS' : dy < -8 ? 'KeyW' : ''].filter(Boolean));
      await page.waitForTimeout(40);
    }
  }
  await hold([]);
}

/** A box-filtered copy of a picture, `SHRINK` times smaller. */
function shrink(img: PNG): PNG {
  const out = new PNG({ width: Math.floor(img.width / SHRINK), height: Math.floor(img.height / SHRINK) });
  for (let y = 0; y < out.height; y += 1)
    for (let x = 0; x < out.width; x += 1)
      for (let c = 0; c < 4; c += 1) {
        let sum = 0;
        for (let v = 0; v < SHRINK; v += 1) for (let u = 0; u < SHRINK; u += 1) sum += img.data[((y * SHRINK + v) * img.width + x * SHRINK + u) * 4 + c]!;
        out.data[(y * out.width + x) * 4 + c] = Math.round(sum / (SHRINK * SHRINK));
      }
  return out;
}

export async function walkStrip(api: WalkApi, page: Page) {
  const path = walkway(api.deep, api.bridge);
  await placeAt(page, path[0]!);
  await page.waitForTimeout(1500);
  await placeAt(page, path[0]!);
  await page.waitForTimeout(800);
  const cdp = await page.context().newCDPSession(page);
  const painted: { t: number; data: string }[] = [];
  cdp.on('Page.screencastFrame', (f: { data: string; sessionId: number; metadata: { timestamp?: number } }) => {
    painted.push({ t: (f.metadata.timestamp ?? 0) * 1000, data: f.data });
    void cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => undefined);
  });
  await cdp.send('Page.startScreencast', { format: 'png', maxWidth: 1600, maxHeight: 900, everyNthFrame: 1 });
  await page.waitForTimeout(300);
  const trail: { t: number; x: number; y: number }[] = [];
  const watch = setInterval(() => void gameState(page).then((s) => trail.push({ t: Date.now(), x: s.x, y: s.y })).catch(() => undefined), 50);
  await drive(page, path, Date.now() + 9000);
  clearInterval(watch);
  await page.waitForTimeout(300);
  await cdp.send('Page.stopScreencast');
  await cdp.detach();

  // The beat starts where the party starts to move and runs WALK_FRAMES slots; each takes the painted frame nearest to it.
  const moving = trail.find((p) => Math.hypot(p.x - trail[0]!.x, p.y - trail[0]!.y) > 4);
  const t0 = (moving?.t ?? trail[0]?.t ?? 0) - 100;
  const picks = Array.from({ length: WALK_FRAMES }, (_, k) => painted.reduce((m, f) => (Math.abs(f.t - (t0 + k * WALK_GAP_MS)) < Math.abs(m.t - (t0 + k * WALK_GAP_MS)) ? f : m)));
  const frames = picks.map((f, k) => {
    const png = Buffer.from(f.data, 'base64');
    writeFileSync(join(api.out, `m2d_water_walk_${String(k).padStart(2, '0')}.png`), png);
    return PNG.sync.read(png);
  });
  const taken = picks.map((f) => Math.round(f.t - t0));
  const stood = picks.map((f) => {
    const p = trail.reduce((m, q) => (Math.abs(q.t - f.t) < Math.abs(m.t - f.t) ? q : m));
    return [Math.round(p.x), Math.round(p.y)] as [number, number];
  });
  const small = frames.map(shrink);
  const [w, h] = [small[0]!.width, small[0]!.height];
  const sheet = new PNG({ width: 4 * w, height: Math.ceil(WALK_FRAMES / 4) * h });
  small.forEach((f, k) => PNG.bitblt(f, sheet, 0, 0, w, h, (k % 4) * w, Math.floor(k / 4) * h));
  const sheetPath = join(api.out, 'm2d_water_walk_contact_sheet.png');
  writeFileSync(sheetPath, PNG.sync.write(sheet));
  const gaps = taken.slice(1).map((t, k) => t - taken[k]!);
  const offBeatMs = Math.max(...taken.map((t, k) => Math.abs(t - k * WALK_GAP_MS)));
  const moved = stood.slice(1).filter((p, k) => Math.hypot(p[0] - stood[k]![0], p[1] - stood[k]![1]) > 4).length;
  const side = (p: [number, number]) => Math.sign((p[0] - api.bridge.x) * (path.at(-1)!.x - path[0]!.x) + (p[1] - api.bridge.y) * (path.at(-1)!.y - path[0]!.y));
  const across = side(stood[0]!) < 0 && side(stood.at(-1)!) > 0;
  return {
    pass: frames.length >= 12 && new Set(picks).size === picks.length && offBeatMs <= WALK_GAP_MS / 3 && moved >= frames.length - 3 && across,
    detail: { frames: frames.length, gapMs: WALK_GAP_MS, paintedFrames: painted.length, takenMs: taken, gapsMs: gaps, offBeatMs, stood, movedPairs: `${moved}/${frames.length - 1}`, crossedBridge: across, bridge: api.bridge, sheet: sheetPath },
  };
}
