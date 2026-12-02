// U5i steps of map2dDeep.ts (design map-2d U5 §B9): C7 / C8 the frame rate at P1 standing, P1 -> P3 walking and at every review
// point (with the adapter, the window's size and, in Electron, the CPU / power gate that decides whether it is measured at all),
// and C12 the build time of the map and six trips out of the map and back (`m2dTextures` after each `leave`).
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { tileCenter } from '../../src/areas/adventure/logic/maps';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { openGame, teleport, unlockWayBack, waitRun } from './gameForestSteps';
import { cpuGate, round } from './map2dAcceptKit';
import type { AcceptApi } from './map2dAcceptStep';
import { DEEP, gameState, overview, placeAt, pointsOf, standNear, type Point } from './map2dDeepKit';
import { adapter, hold, mapOf, rate, waitInPage } from './map2dPilotKit';
import { mainBridge } from './map2dWaterStep';
import { profiled } from './map2dCpuProfile';
import { allocations, mark, startTrace } from './map2dTrace';

/** Thresholds of C7 / C8: a discrete GPU 60 fps, an integrated one (`ANIM_GPU=low`) 30; the slowest frame 25 ms for the discrete one. */
const LOW = process.env.ANIM_GPU === 'low';
const MIN_FPS = LOW ? 30 : 60;
const MAX_WORST = LOW ? Infinity : 25;

/** The review points P1-P13 computed from maps.json and the pack (P13 is the overview, handled apart). */
function reviewPoints(api: AcceptApi): [string, Point][] {
  const { map } = api.deep;
  const at = pointsOf(api.deep);
  const tile = (x: number, y: number) => standNear(map, tileCenter(map, x, y));
  const cover = map.covers[0]!;
  const vines = map.gates.find((g) => g.id === 'gate_f2_vines')!;
  const boulder = map.gates.find((g) => g.id === 'gate_f2_boulder')!;
  const east = map.exits.find((e) => e.id === 'exit_f2_east')!;
  return [
    ['P1', at.spawn], ['P2', at.behind], ['P3', at.front],
    ['P4', tile(cover.x + cover.w / 2, cover.y + cover.h / 2)],
    ['P5_P6', tile(vines.x + 2, vines.y + 2)], ['P7_P8', tile(boulder.x + 3, boulder.y - 2)],
    ['P9', tile(east.x - 2, east.y + 1)], ['P10', tile(map.portal!.x + 1, map.portal!.y)],
    ['P11', tile(map.props[0]!.x, map.props[0]!.y + 2)], ['P12', mainBridge(api.deep)],
  ];
}


interface Sample { t: number; dt: number; workMs: number; alphaMs: number; reads: number; warmLeft: number; heapMB: number }
const profile = (page: Page, since?: number) => page.evaluate(`window.map2dGame.profile(${since ?? ''})`) as Promise<Sample[]>;

/** The slowest frames of the renderer's profile since `since`, with what it did in them: copying alpha masks, its own work, the heap (a GC drops it). */
async function slowestOf(page: Page, since: number) {
  const s = await profile(page, since);
  const top = s.map((x, i) => ({ ...x, atMs: x.t - (s[0]?.t ?? 0), heapDropMB: i > 0 ? round(s[i - 1]!.heapMB - x.heapMB, 1) : 0 })).sort((a, b) => b.dt - a.dt).slice(0, 3);
  return { frames: s.length, maskReads: s.reduce((n, x) => n + x.reads, 0), maskMs: round(s.reduce((n, x) => n + x.alphaMs, 0), 1), over25: s.filter((x) => x.dt > 25).length, warmLeftAtStart: s[0]?.warmLeft ?? -1,
    top: top.map((x) => ({ atMs: round(x.atMs, 0), dt: round(x.dt, 1), workMs: round(x.workMs, 1), alphaMs: round(x.alphaMs, 1), reads: x.reads, heapDropMB: x.heapDropMB, other: round(x.dt - x.workMs, 1) })) };
}

const loadOf = async (page: Page) => { const g = await gameState(page); return { loadMs: g.loadMs, buildMs: g.buildMs, parts: g.loadParts, warmLeft: g.warmLeft }; };

/** C7 (browser) / C8 (Electron). In Electron the gate runs first and may skip the run (reported as skipped, not as a failure). */
export async function perfStep(api: AcceptApi, gpu: string, cdp: boolean, gate: boolean) {
  const { report, deep } = api;
  const g = gate ? cpuGate() : null;
  if (g?.skip) {
    report(cdp ? 'C8_fps_electron' : 'C7_fps_browser', true, { skipped: g.skip, gate: g, gpuRun: process.env.ANIM_GPU ?? 'unset' });
    return;
  }
  const page = await api.page();
  await api.hud(page, true);
  const info = { gpuRun: process.env.ANIM_GPU ?? 'unset', adapter: await adapter(page), window: await page.evaluate('[innerWidth, innerHeight]'), gate: g, gpu };
  // The machine's state at this very run (loop time, power line), and, with M2D_TRACE=1, what filled each slow frame (map2dTrace.ts).
  const machine = g ?? cpuGate();
  const tracing = process.env.M2D_TRACE ? await startTrace(page) : null;
  const within = async <T>(point: string, work: () => Promise<T>): Promise<T> => {
    if (!tracing) return work();
    await mark(page, point, true);
    const r = await work();
    await mark(page, point, false);
    return r;
  };
  const at = pointsOf(deep);
  await placeAt(page, at.spawn);
  await page.waitForTimeout(1500);
  const idleFrom = ((await profile(page)).at(-1)?.t ?? 0) + 1;
  const idle = await within('P1_idle', () => rate(page, 3000));
  const walkFrom = ((await profile(page)).at(-1)?.t ?? 0) + 1;
  const idleFrames = await slowestOf(page, idleFrom);
  const keys = [at.front.x > at.spawn.x ? 'KeyD' : 'KeyA', at.front.y > at.spawn.y ? 'KeyS' : 'KeyW'];
  // M2D_CPUPROFILE=1: the walk runs under the CPU profiler too (its own cost shows in the numbers; a dev aid, not the measure).
  const walk = () => Promise.all([rate(page, 2000), hold(page, keys, 2000)]);
  const traced = process.env.M2D_CPUPROFILE ? await profiled(page, walk) : null;
  const [walking] = traced ? traced.result : await within('P1_to_P3_walk', walk);
  const walkFrames = await slowestOf(page, walkFrom);
  const rows: { point: string; fps: number; worstMs: number; over25: [number, number][] }[] = [];
  const measure = async (name: string) => {
    await page.waitForTimeout(1200);
    const r = await within(name, () => rate(page, 2000));
    rows.push({ point: name, fps: r.fps, worstMs: r.worstMs, over25: r.over25 });
  };
  for (const [name, p] of reviewPoints(api)) {
    await placeAt(page, p);
    await measure(name);
  }
  await placeAt(page, at.spawn);
  await overview(page, true);
  await measure('P13');
  await overview(page, false);
  const all = [{ point: 'P1_idle', fps: idle.fps, worstMs: idle.worstMs, over25: idle.over25 }, { point: 'P1_to_P3_walk', fps: walking.fps, worstMs: walking.worstMs, over25: walking.over25 }, ...rows];
  // The same walk once more on the same page (a reference, not a gate): a cost paid once per browser is gone from it.
  await placeAt(page, at.spawn);
  await page.waitForTimeout(1500);
  const [again] = await within('second_walk', () => Promise.all([rate(page, 2000), hold(page, keys, 2000)]));
  // M2D_ALLOC=1: who makes garbage while the party stands at the spawn (a dev aid, after the measure).
  const allocated = process.env.M2D_ALLOC ? await allocations(page, 5000) : undefined;
  const slowFrames = await tracing?.stop(join(api.env.out, 'm2d_slow_frames.json'));
  const low = all.reduce((m, r) => (r.fps < m.fps ? r : m));
  const slow = all.reduce((m, r) => (r.worstMs > m.worstMs ? r : m));
  report(cdp ? 'C8_fps_electron' : 'C7_fps_browser', low.fps >= MIN_FPS && slow.worstMs <= MAX_WORST, { ...info, machine, allocated, slowFrames, secondWalkReference: again, minFps: MIN_FPS, maxWorstMs: MAX_WORST, lowestFps: low, slowestFrame: slow, over25AtP1: idle.over25.length, points: all, idleFrames, walkFrames, walkBusy: traced?.stretches, load: await loadOf(page) });
}

/** C12: the map's build time at its first drawing, then six trips out and back: nothing of the pack stays after a `leave`. */
export async function cyclesStep(api: AcceptApi, ctx: { cdp: boolean }) {
  const { deep, env, report } = api;
  await api.closeSession();
  unlockWayBack(env, mapOf('map_forest_edge'), DEEP);
  const page: Page = await api.page();
  const ready = (p: Page) => waitInPage(p, 'window.map2dGame && window.map2dGame.state().active', 90_000);
  const first = await gameState(page);
  const west = deep.map.exits.find((e) => e.id === 'exit_f2_west')!;
  const east = MAPS.map_forest_edge!.exits.find((e) => e.to === DEEP)!;
  const rows: { round: number; afterLeave: number; back: number; mapMs: number }[] = [];
  const errors = env.errors.length;
  for (let i = 1; i <= 6; i += 1) {
    await placeAt(page, tileCenter(deep.map, west.x, west.y + 1));
    await waitRun(env, (r) => r.mapId !== DEEP, 12_000);
    await page.waitForTimeout(2500);
    const away = await gameState(page);
    await placeAt(page, tileCenter(MAPS.map_forest_edge!, east.x, east.y + 1));
    await waitRun(env, (r) => r.mapId === DEEP, 12_000);
    await ready(page);
    await page.waitForTimeout(1500);
    const back = await gameState(page);
    rows.push({ round: i, afterLeave: away.m2dTextures, back: back.m2dTextures, mapMs: round(back.loadMs + back.buildMs, 0) });
  }
  const firstMs = first.loadMs + first.buildMs;
  const limit = MAX_BUILD_MS(ctx.cdp);
  report('C12_build_time_and_leave', firstMs <= limit && rows.every((r) => r.afterLeave === 0 && r.back === first.m2dTextures && r.mapMs <= limit) && env.errors.length === errors, {
    firstBuildMs: { load: first.loadMs, build: first.buildMs, total: round(firstMs, 0) }, limitMs: limit, texturesFirst: first.m2dTextures, rounds: rows, newPageErrors: env.errors.length - errors,
  });
}

/** 1.5 s on a discrete GPU, 4 s on an integrated one (ANIM_GPU=low); Electron with a discrete GPU follows the first. */
const MAX_BUILD_MS = (_cdp: boolean) => (LOW ? 4000 : 1500);

/**
 * Reference for C7 / C8 (not a gate): the same P1 -> P3 walk drawn the classic way (`?dev`, no `m2d`). Its slowest frames are the
 * game's own (store, HUD, save), which the 2D map's walk carries as well.
 */
export async function classicWalkStep(api: AcceptApi, origin: string) {
  await api.closeSession();
  const plain = { ...api.env, base: `${origin}/?dev` };
  const at = pointsOf(api.deep);
  teleport(plain, DEEP, api.deep.map.spawn.x, api.deep.map.spawn.y, 'right');
  const session = await openGame(plain);
  const page = session.page;
  await api.hud(page, true);
  await page.waitForTimeout(4500);
  const keys = [at.front.x > at.spawn.x ? 'KeyD' : 'KeyA', at.front.y > at.spawn.y ? 'KeyS' : 'KeyW'];
  const runs: { fps: number; worstMs: number; over25: number; busy?: unknown }[] = [];
  for (let i = 0; i < 2; i += 1) {
    const walk = () => Promise.all([rate(page, 2000), hold(page, keys.map((k) => (i % 2 ? ({ KeyD: 'KeyA', KeyA: 'KeyD', KeyS: 'KeyW', KeyW: 'KeyS' } as Record<string, string>)[k]! : k)), 2000)]);
    const traced = process.env.M2D_CPUPROFILE && i === 0 ? await profiled(page, walk) : null;
    const [r] = traced ? traced.result : await walk();
    runs.push({ fps: r.fps, worstMs: r.worstMs, over25: r.over25.length, ...(traced ? { busy: traced.stretches } : {}) });
    await page.waitForTimeout(1500);
  }
  api.report('classic_walk_reference', true, { adapter: await adapter(page), window: await page.evaluate('[innerWidth, innerHeight]'), runs });
  await session.context.close();
}
