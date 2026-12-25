// The U6b step of map2dDeep.ts (design map-2d U5 §B10): the waterfall at the picture's top edge and the pond's west lobe.
// 1: at the fall, 16 pictures 250 ms apart (everything but the water held): the streaks run down (the measured shift's cosine with
//    (0, 1) at least MIN_COS) and faster than at the main bridge's stream, plus a contact sheet, a long exposure and a kymograph;
// 2: outside the pack's water mask not one pixel differs because of the water, at the fall and at the pond (as U5g2 1);
// 3: the pond's west lobe (the water the first pack left still) differs between two moments, and its picture with the water on and off;
// 4: the frame rate at the main bridge (P12) and at the fall.
import type { Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { flowAt } from '../../src/areas/adventure/logic/map2d/water';
import type { ObjectsReport } from '../../src/areas/adventure/scene/map2d/objectLayer';
import { gameState, placeAt } from './map2dDeepKit';
import { spotNear } from './map2dEdgeStep';
import { rate } from './map2dPilotKit';
import { crowd, insideDiff, mainBridge, maskOf, outsideDiff, type WaterApi } from './map2dWaterStep';
import { GAP_MS, strip } from './map2dWaterStrip';
import { fallProof, flowKymo, LOBE_WORLD, pondProof, rimProof, savePlace, shoreProof } from './map2dFallProof';

const round = (n: number, d = 3) => Number(n.toFixed(d));
/** The measured shift's cosine with straight down: the fall runs down (U6b 1). */
const MIN_COS = 0.9;
/** The fall must run at least this much faster than the stream (the pack's pace is 2 against 1). */
const MIN_FASTER = 1.25;
/** The fall lies by the picture's top edge, above the north bridge (world px); the lobe is the pond's west end at the main bridge. */
const FALL_AT = { x: 1540, y: 340 };
const LOBE = LOBE_WORLD;
/** The screen rectangles read at the fall (the fall's own water) and across the whole stage (the leak check). */
// (it starts 60 px down: the search reads up to `reach` px above a point, which must stay on the screen)
const FALL_AREA = { x0: 300, x1: 1300, y0: 60, y1: 330 };
const STAGE = { x0: 0, x1: 1600, y0: 0, y1: 900 };
/** The first round's mean cell differences (frames 250 ms apart; measured with this script on the v1 code and pack). */
const V1 = { fall: 0.0231, stream: 0.0216, lobe: 0.0139 };
const MIN_FALL_DIFF = 0.05;
/** Earth, grass and rock the mask touches may change at most this share of what the open water does (frames 250 ms apart). */
const BANK_SHARE = 0.2;
/** The kymographs' own frames: FINE of them, this many ms apart (the fall runs about 110 px a second, the pond's water 25). */
const FINE = 24;
const FINE_MS = { fall: 60, pond: 150 };
const norm = (p: { x: number; y: number }) => Math.hypot(p.x, p.y);

/** Holds everything but the water, then settles the party at `at` (the hold lasts until `release`). */
async function settle(api: WaterApi, page: Page, at: { x: number; y: number }) {
  const hook = (expr: string) => page.evaluate(`window.map2dGame.${expr}`);
  await hook('hold(false)');
  await api.hud(page, false);
  await placeAt(page, at);
  await page.waitForTimeout(1800);
  await placeAt(page, at);
  await page.waitForTimeout(1200);
  await hook('hold(true)');
  return hook;
}

/** Three pictures of one moment held: the water at 0 ms and at 500 ms, and off; the leak outside the mask between them. */
async function leakAt(api: WaterApi, page: Page, tag: string, hook: (e: string) => Promise<unknown>) {
  const state = await gameState(page);
  const mask = maskOf(api.deep);
  const foes = ((await page.evaluate('window.map2dGame.objects()')) as ObjectsReport).foes;
  const skip = crowd(state, foes);
  const shot = async (mode: string, name: string) => {
    await hook(`water(${mode})`);
    await page.waitForTimeout(250);
    return PNG.sync.read(await api.picture(page, name));
  };
  const [w0, w500, off] = [await shot('0', `u6_${tag}_t0`), await shot('500', `u6_${tag}_on`), await shot("'off'", `u6_${tag}_off`)];
  return { state, foes, mask, skip, w0, w500, off, leak: outsideDiff(w500, off, state, mask, skip, STAGE).pixels + outsideDiff(w0, w500, state, mask, skip, STAGE).pixels };
}

/** The water held at FINE moments `gap` ms apart (kept in memory only). */
async function fineFrames(page: Page, hook: (e: string) => Promise<unknown>, gap: number): Promise<PNG[]> {
  const frames: PNG[] = [];
  for (let k = 0; k < FINE; k += 1) {
    await hook(`water(${k * gap})`);
    await page.waitForTimeout(120);
    frames.push(PNG.sync.read(await page.screenshot()));
  }
  return frames;
}

export async function fallStep(api: WaterApi, gpu: string) {
  const { deep, report } = api;
  if (!deep.pack.water) {
    report('U6b_water', false, { error: 'the pack has no water entry: export it again (scripts/art/map2d/export.py)' });
    return;
  }
  const page = await api.page();

  // --- 1 + 2 at the fall: the strip, the speed against the stream, the leak ---
  const fallSpot = spotNear(deep.map, Math.floor(FALL_AT.x / deep.map.tile), Math.floor(FALL_AT.y / deep.map.tile));
  const hookFall = await settle(api, page, fallSpot.at);
  const fall = await leakAt(api, page, 'fall', hookFall);
  const shoot = async (ms: number, name: string) => {
    await hookFall(`water(${ms})`);
    await page.waitForTimeout(250);
    return api.picture(page, name);
  };
  const fallStrip = await strip(deep, api.env.out, { tag: 'u6_fall', state: fall.state, mask: fall.mask, skip: fall.skip, area: FALL_AREA, reach: 48, pooled: true }, shoot, (p, q) => insideDiff(p, q, fall.state, fall.mask, fall.skip, FALL_AREA).best);
  const [fx, fy] = fallStrip.detail.meanShiftPx as [number, number];
  const down = fy / Math.max(1e-6, norm({ x: fx, y: fy }));

  const fallFine = await fineFrames(page, hookFall, FINE_MS.fall);

  // --- the stream at the main bridge: the pace to beat, the pond's lobe, the leak there ---
  const bridge = mainBridge(deep);
  const hookPond = await settle(api, page, bridge);
  const pond = await leakAt(api, page, 'pond', hookPond);
  const shootPond = async (ms: number, name: string) => {
    await hookPond(`water(${ms})`);
    await page.waitForTimeout(250);
    return api.picture(page, name);
  };
  const streamStrip = await strip(deep, api.env.out, { tag: 'u6_p12', state: pond.state, mask: pond.mask, skip: pond.skip }, shootPond, (p, q) => insideDiff(p, q, pond.state, pond.mask, pond.skip).best);
  const pondFine = await fineFrames(page, hookPond, FINE_MS.pond);
  const [sx, sy] = streamStrip.detail.meanShiftPx as [number, number];
  const faster = norm({ x: fx, y: fy }) / Math.max(1e-6, norm({ x: sx, y: sy }));
  report('U6b_1_fall_strip_runs_down_and_faster', fallStrip.pass && down >= MIN_COS && faster >= MIN_FASTER, {
    at: fallSpot.tile, frames: fallStrip.detail.frames, gapMs: GAP_MS, cosWithDown: round(down, 2), minCos: MIN_COS, meanShiftPx: [fx, fy], streamMeanShiftPx: [sx, sy], times: round(faster, 2), minTimes: MIN_FASTER,
    expectedFlow: fallStrip.detail.expectedFlow, pairsRunningAlongFlow: fallStrip.detail.pairsRunningAlongFlow, wrapDiff: fallStrip.detail.wrapDiff, sheet: fallStrip.detail.sheet, direction: fallStrip.detail.direction, kymograph: fallStrip.detail.kymograph,
  });
  // --- U6 round 2: still pictures that show the motion, its numbers against the first round, the grown rim of the mask ---
  const out = api.env.out;
  const [fallPlace, pondPlace] = [{ state: fall.state, foes: fall.foes }, { state: pond.state, foes: pond.foes }];
  savePlace(out, 'fall', fallPlace);
  savePlace(out, 'pond', pondPlace);
  const fallSeen = fallProof(fallStrip.frames, fallPlace, fall.mask, out, fallFine);
  const pondSeen = pondProof(streamStrip.frames, pondPlace, pond.mask, out, pondFine);
  const fallTimes = fallSeen.meanCellDiff / V1.fall;
  const streamChange = pondSeen.stream.meanCellDiff / V1.stream - 1;
  report('U6v2_1_fall_seen_moving', fallSeen.meanCellDiff >= MIN_FALL_DIFF && fallTimes >= 2 && Math.abs(streamChange) <= 0.2, {
    fallMeanCellDiff: fallSeen.meanCellDiff, v1Fall: V1.fall, times: round(fallTimes, 2), minDiff: MIN_FALL_DIFF, fallBestCellDiff: fallSeen.bestCellDiff, fallCells: fallSeen.cells,
    streamMeanCellDiff: pondSeen.stream.meanCellDiff, v1Stream: V1.stream, streamChange: round(streamChange, 3), lobeMeanCellDiff: pondSeen.lobe.meanCellDiff, v1Lobe: V1.lobe,
    pictures: [...fallSeen.pictures, ...pondSeen.lobe.pictures],
  });
  const rims = [rimProof(fallStrip.frames[0]!, fallStrip.frames[1]!, fall.off, fallPlace, fall.mask, out, 'rim_fall'), rimProof(streamStrip.frames[0]!, streamStrip.frames[1]!, pond.off, pondPlace, pond.mask, out, 'rim_pond')];
  const water = deep.pack.water;
  const shore = [shoreProof(pond.off, streamStrip.frames, pondPlace, out), flowKymo(pondFine, pondPlace, pond.mask, flowAt(water, LOBE.x1 - 20 - water.x, LOBE.y1 - 60 - water.y), out)];
  report('U6v2_3_grown_rim_and_bank', rims.every((r) => r.bank.meanDiff <= BANK_SHARE * r.core.meanDiff), {
    maxBankShareOfCore: BANK_SHARE, shorePictures: shore, note: 'bank = not blue with the water off; rim = pack mask (grown) minus the traced walk.water polygons; between frames 250 ms apart', fall: rims[0], pond: rims[1] });

  report('U6b_2_nothing_outside_the_mask_moves', fall.leak === 0 && pond.leak === 0, { outsideDiffPixelsAtFall: fall.leak, outsideDiffPixelsAtPond: pond.leak, stage: STAGE });

  // --- 3: the pond's west lobe, in the pictures held at one moment ---
  const k = pond.state.screenPerPx;
  const toScreen = (x: number, y: number) => ({ x: Math.round(pond.state.view.left + (x - pond.state.view.x) * k), y: Math.round(pond.state.view.top + (y - pond.state.view.y) * k) });
  const [a, b] = [toScreen(LOBE.x0, LOBE.y0), toScreen(LOBE.x1, LOBE.y1)];
  const lobeArea = { x0: Math.max(0, a.x), y0: Math.max(0, a.y), x1: Math.min(1600, b.x), y1: Math.min(900, b.y) };
  const lobe = insideDiff(pond.w0, pond.w500, pond.state, pond.mask, pond.skip, lobeArea);
  let wet = 0;
  let total = 0;
  for (let y = LOBE.y0; y < LOBE.y1; y += 4)
    for (let x = LOBE.x0; x < LOBE.x1; x += 4) {
      total += 1;
      if (pond.mask.inside(x, y)) wet += 1;
    }
  report('U6b_3_west_lobe_flows', lobe.cells >= 2 && lobe.best >= 0.02, { lobeWorld: LOBE, lobeScreen: lobeArea, cellsMeasured: lobe.cells, diffCellBetweenMoments: round(lobe.best), maskShareOfTheLobeBox: round(wet / total), pictures: ['m2d_u6_pond_on.png', 'm2d_u6_pond_off.png'] });
  await hookPond("water('live')");
  await hookPond('hold(false)');

  // --- 4: the frame rate, the HUD shown, at the main bridge (P12) and at the fall ---
  await api.hud(page, true);
  await page.waitForTimeout(1500);
  const atPond = await rate(page, 3000);
  const atPond2 = await rate(page, 3000);
  await placeAt(page, fallSpot.at);
  await page.waitForTimeout(2500);
  const atFall = await rate(page, 3000);
  const atFall2 = await rate(page, 3000);
  const s = await gameState(page);
  report('U6b_4_fps_at_p12_and_the_fall', s.waterCells > 0 && [atPond, atPond2, atFall, atFall2].every((r) => r.fps >= 60 && r.worstMs <= 25), { gpuAdapter: gpu, waterCells: s.waterCells, atP12: [atPond, atPond2], atFall: [atFall, atFall2] });
}
