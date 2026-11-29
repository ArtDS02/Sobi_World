// Pieces of map2dPilot.ts: reading the pilot's hook (window.map2dPilot) and the trial page's (window.trial) from a page,
// the frame probe, the GPU adapter's name, and the test save every run starts from.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { LEADER_TALL, partyBodies } from '../../src/areas/adventure/logic/map2d/layers';
import type { Pack } from '../../src/areas/adventure/logic/map2d/pack';
import { fps, hasRun, openGame, shot, sleep, strongPig, teleport, type Env, type MapJson, type Session } from './gameForestSteps';

export interface PilotState {
  open: boolean; ready: boolean; x: number; y: number; revealed: number; seal: boolean; faded: string[]; fadedKeys: string[];
  fading: Record<string, number>; followerSpots: { x: number; y: number }[];
  hidden: { onlyOpen: number[]; cover: number[] }; followers: number; fps: number; worstMs: number; packError: string;
  leaderScreen: { x: number; y: number }; m2dTextures: number; screenPerPx: number; party: Box[]; hudHidden: boolean;
}

export interface Box { left: number; top: number; right: number; bottom: number }
export const overlap = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
export const inside = (a: Box, frame: Box) => a.left >= frame.left && a.top >= frame.top && a.right <= frame.right && a.bottom <= frame.bottom;

/** The game's canvas on the page: the frame the player sees. */
export async function frameOf(page: Page): Promise<Box> {
  const b = (await page.locator('.app__stage canvas').boundingBox())!;
  return { left: b.x, top: b.y, right: b.x + b.width, bottom: b.y + b.height };
}

export type Report = (step: string, pass: boolean, detail: Record<string, unknown>) => void;
/** `packDir`: the pack's folder on disk (its pictures are read for the cover checks). */
export interface Ctx { env: Env; report: Report; user: string; packDir: string }

export const START_MAP = 'map_forest_edge';
export const state = (page: Page) => page.evaluate('window.map2dPilot.state()') as Promise<PilotState>;
export const call = <T = unknown>(page: Page, expr: string) => page.evaluate(`window.map2dPilot.${expr}`) as Promise<T>;
export const round = (n: number, d = 3) => Number(n.toFixed(d));

export const picture = (ctx: Ctx, page: Page, name: string) => shot({ ...ctx.env, view: 'm2d' }, page, name);

/** Polls the page until the expression holds; resolves with the ms it took, or null after `ms`. */
export const waitInPage = (page: Page, expr: string, ms: number) =>
  page.evaluate(
    `new Promise((done) => { const t0 = performance.now(); const tick = () => { if (${expr}) done(Math.round(performance.now() - t0)); else if (performance.now() - t0 > ${ms}) done(null); else requestAnimationFrame(tick); }; tick(); })`,
  ) as Promise<number | null>;

/** The frames of the next `ms`: the slowest (ms) and every one over 25 ms as [ms since the start, its length]. */
const slowFrames = (page: Page, ms: number) =>
  page.evaluate(
    `new Promise((done) => { const t0 = performance.now(); let last = null; let worst = 0; const slow = []; const tick = (t) => { if (last !== null) { const d = t - last; worst = Math.max(worst, d); if (d > 25) slow.push([Math.round(t - t0), Math.round(d * 10) / 10]); } last = t; if (performance.now() - t0 < ${ms}) requestAnimationFrame(tick); else done({ worst, slow }); }; requestAnimationFrame(tick); })`,
  ) as Promise<{ worst: number; slow: [number, number][] }>;

export interface Rate { fps: number; worstMs: number; over25: [number, number][] }
export async function rate(page: Page, ms: number): Promise<Rate> {
  const [f, frames] = await Promise.all([fps(page, ms), slowFrames(page, ms)]);
  return { fps: round(f, 1), worstMs: round(frames.worst, 1), over25: frames.slow };
}

export const adapter = (page: Page) =>
  page.evaluate(
    `(() => { const gl = document.createElement('canvas').getContext('webgl2'); const e = gl && gl.getExtension('WEBGL_debug_renderer_info'); return gl && e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; })()`,
  ) as Promise<string>;

export const storage = (page: Page) => page.evaluate(`JSON.stringify(Object.entries({ ...localStorage }).sort())`) as Promise<string>;

/** Holds keys for `ms`. */
export async function hold(page: Page, keys: string[], ms: number) {
  for (const k of keys) await page.keyboard.down(k);
  await page.waitForTimeout(ms);
  for (const k of keys) await page.keyboard.up(k);
}

/** F8, then waits until the pilot is on screen (or has said why not). */
export async function openPilot(page: Page): Promise<PilotState> {
  await page.keyboard.press('F8');
  await waitInPage(page, 'window.map2dPilot.state().ready || window.map2dPilot.state().packError !== ""', 30_000);
  await page.waitForTimeout(1200);
  return state(page);
}

/** Refuses any save folder but a throw-away one the dev server itself says it runs on. */
export async function assertTestSave(base: string, user: string) {
  if (/sobiworld|sobi world|sobifarm|unin[ -]?farm|appdata[\\/]roaming/i.test(user)) throw new Error(`refusing to touch ${user}: not a throw-away save folder`);
  const html = await (await fetch(base)).text();
  const dir = /name="unin-dev-saves" content="([^"]*)"/.exec(html)?.[1] ?? '';
  const same = (p: string) => p.replaceAll('\\', '/').replace(/\/+$/, '').toLowerCase();
  if (same(dir) !== same(`${user}/saves`)) throw new Error(`the dev server writes to "${dir}", not to "${user}/saves": start it with UNIN_USER_DATA=${user}`);
}

interface SaveFile {
  progression: { areas: Record<string, unknown> };
  wallet: { coins: number };
  settings: { tutorialDone: boolean };
  areas: { sobi_adventure?: { openedChests: string[]; run: { team: { key: string; art: string }[] } | null } };
}

/** The two launches the test save needs: a first run that writes a new save, and a visit that starts a trip. */
export interface SaveHost { firstRun: () => Promise<void>; startTrip: () => Promise<void> }

const browserHost = (env: Env): SaveHost => ({
  firstRun: async () => {
    const first = await env.browser.newContext({ viewport: { width: 1600, height: 900 } });
    const p = await first.newPage();
    await p.goto(env.base);
    await p.locator('.plazabar').waitFor({ timeout: 60_000 });
    await p.waitForTimeout(2500);
    await first.close();
  },
  startTrip: async () => {
    const trip: Session = await openGame(env);
    await trip.context.close();
  },
});

/** The test save: the Adventure open, a trip under way with three fighters on the spawn of the first forest map. */
export async function prepareSave(ctx: Pick<Ctx, 'env'>, host: SaveHost = browserHost(ctx.env)) {
  const { env } = ctx;
  if (!existsSync(env.save)) {
    await host.firstRun();
    await sleep(1000);
  }
  const edit = (fn: (s: SaveFile) => void) => {
    const s = JSON.parse(readFileSync(env.save, 'utf8')) as SaveFile;
    fn(s);
    writeFileSync(env.save, JSON.stringify(s));
  };
  edit((s) => {
    s.progression.areas.sobi_farm = { xp: 100_000 };
    s.wallet.coins = 20_000;
    s.settings.tutorialDone = true;
    if (s.areas.sobi_adventure) s.areas.sobi_adventure.openedChests = [];
  });
  if (!hasRun(env)) {
    await host.startTrip();
    await sleep(1500);
  }
  edit((s) => {
    const team = s.areas.sobi_adventure!.run!.team;
    const first = team[0]!;
    // Copies of the first pig: the game only loads the pictures of pigs the player owns (another id draws the fallback).
    s.areas.sobi_adventure!.run!.team = [first, ...[2, 3].map((n) => ({ ...first, key: `${first.key.split('#')[0]}#${n}` }))];
  });
  strongPig(env);
  const spawn = mapOf(START_MAP).spawn;
  teleport(env, START_MAP, spawn.x, spawn.y, 'right');
}

export const mapOf = (id: string) => (JSON.parse(readFileSync('content/adventure/maps.json', 'utf8')) as { maps: MapJson[] }).maps.find((m) => m.id === id)!;

const pictures = new Map<string, PNG>();
/**
 * B2 "→ v3" P2: for each member of the party (leader first), the share of its body (5 × 8 points) under a piece that is
 * still solid (alpha ≥ 0.9) and stands in front of that member (layer 3 over everyone). Read from the pack's own files.
 */
export function solidCover(pack: Pack, dir: string, s: PilotState): number[] {
  const bodies = partyBodies(s, s.followerSpots);
  return bodies.map((b) => {
    let hit = 0;
    let all = 0;
    for (let cx = -2; cx <= 2; cx += 1)
      for (let cy = 0; cy < 8; cy += 1) {
        const x = b.x + cx * 7 * (b.tall / LEADER_TALL);
        const y = b.y - b.tall * (0.06 + cy * 0.125);
        all += 1;
        const under = pack.pieces.some((p) => {
          if ((p.layer !== 2 && p.layer !== 3) || p.monster || p.variantOf || p.onlyOpen || p.hiddenCover || (s.fading[p.key] ?? 1) < 0.9) return false;
          if (p.layer === 2 && p.y <= b.y) return false;
          const [lx, ly] = [x - (p.x - p.ax), y - (p.y - p.ay)];
          if (lx < 0 || ly < 0 || lx >= p.w || ly >= p.h) return false;
          const file = join(dir, pack.files[p.seal !== undefined && p.seal === pack.brokenSeal && s.seal ? `${p.key}-vo` : p.key] ?? '');
          if (!pictures.has(file)) pictures.set(file, PNG.sync.read(readFileSync(file)));
          const img = pictures.get(file)!;
          return img.data[(Math.floor((ly * img.height) / p.h) * img.width + Math.floor((lx * img.width) / p.w)) * 4 + 3]! > 90;
        });
        if (under) hit += 1;
      }
    return Number((hit / all).toFixed(3));
  });
}
