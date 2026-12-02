// The camera step of map2dDeep.ts (design map-2d U6a): the party stands by each edge and each corner of the Deep Forest at 1600 x 900
// and the picture on the screen is measured: the camera never shows past the picture (the gap between the canvas and the picture's edge,
// in screen px, is 0 on every side) and every member's whole body stays inside the canvas, the party having walked there. Then on a stage 3200 wide (wider than the picture): the
// surplus on both sides is the flat surround, the picture runs into it over a ramp, and no two neighbouring columns differ by more
// than MAX_JUMP of the full range. The U5f / U5h stretched-strip numbers are gone with the stretch (U6a): there is no strip.
import type { Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { RAMP_PX } from '../../src/areas/adventure/logic/map2d/edge';
import { tileCenter, walkableOf, WALK_TILES } from '../../src/areas/adventure/logic/maps';
import type { AreaMap } from '../../src/areas/adventure/logic/config/content';
import { canStand } from '../../src/systems/character';
import type { ThingReport } from '../../src/areas/adventure/scene/map2d/stateLayer';
import type { Map2dState } from '../../src/areas/adventure/scene/map2d/map2dRenderer';
import { gameState, placeAt, stripJump, type Box, type Deep, type Point } from './map2dDeepKit';
import { bodiesOut, push, topScan, walkIn } from './map2dWalkIn';

export interface EdgeApi {
  deep: Deep;
  page: () => Promise<Page>;
  picture: (page: Page, name: string) => Promise<Buffer>;
  hud: (page: Page, show: boolean) => Promise<unknown>;
  report: (step: string, pass: boolean, detail: Record<string, unknown>) => void;
}

/** U6a: two neighbouring columns of the stage 3200 wide may not differ by more than this share of the full range (0..1). */
const MAX_JUMP = 0.04;
/** The surround's colour (packView.ts PACK_BACKGROUND, 0x16141c) and how far a pixel of the surplus may be from it (0..255 per channel). */
const SURROUND = [0x16, 0x14, 0x1c] as const;
const SURROUND_TOLERANCE = 4;
const round = (n: number, d = 3) => Number(n.toFixed(d));

/**
 * The walkable tile nearest a tile of the map, as the party's spot: x = 1, x = cols - 2, y = 1, y = rows - 2 and the corners.
 * `keep` pins the column (`col`) or the row (`row`), so a side's spot really lies on that line.
 */
export function spotNear(map: AreaMap, tx: number, ty: number, keep?: 'col' | 'row'): { tile: Point; at: Point } {
  let best: { x: number; y: number; d: number } | null = null;
  const ground = walkableOf(map);
  for (let y = keep === 'row' ? ty : 0; y <= (keep === 'row' ? ty : map.rows - 1); y += 1)
    for (let x = keep === 'col' ? tx : 0; x <= (keep === 'col' ? tx : map.cols - 1); x += 1) {
      if (!keep && Math.hypot(x - tx, y - ty) > 14) continue;
      const d = Math.hypot(x - tx, y - ty);
      if (WALK_TILES.has(map.terrain[y]![x]!) && (!best || d < best.d) && canStand(tileCenter(map, x, y), ground)) best = { x, y, d };
    }
  // No walkable tile on the pinned line: the nearest one anywhere around it.
  if (!best && keep) return spotNear(map, tx, ty);
  if (!best) throw new Error(`no walkable tile near ${tx},${ty}`);
  return { tile: { x: best.x, y: best.y }, at: tileCenter(map, best.x, best.y) };
}

/** Where the picture lies on the screen (CSS px, as the game says of its camera) and what of the canvas it leaves bare, per side. */
export function gapsOf(s: Map2dState, deep: Deep) {
  const k = s.screenPerPx;
  const picture = { left: s.view.left + (0 - s.view.x) * k, right: s.view.left + (deep.pack.width - s.view.x) * k, top: s.view.top + (0 - s.view.y) * k, bottom: s.view.top + (deep.pack.height - s.view.y) * k };
  const canvas = { left: s.view.left, right: s.view.left + s.view.width, top: s.view.top, bottom: s.view.top + s.view.height };
  const gap = (v: number) => Math.round(Math.max(0, v) * 100) / 100;
  return { picture, canvas, left: gap(picture.left - canvas.left), right: gap(canvas.right - picture.right), top: gap(picture.top - canvas.top), bottom: gap(canvas.bottom - picture.bottom) };
}

/** U6a 1 + 3: the party at x = 1, x = cols - 2, y = 1, y = rows - 2 and the four corners, 1600 x 900. */
async function edgesOf(api: EdgeApi, page: Page) {
  const { map } = api.deep;
  const places: [string, number, number, ('col' | 'row')?][] = [
    ['left', 1, Math.floor(map.rows / 2), 'col'], ['right', map.cols - 2, Math.floor(map.rows / 2), 'col'], ['top', Math.floor(map.cols / 2), 1, 'row'], ['bottom', Math.floor(map.cols / 2), map.rows - 2, 'row'],
    ['top_left', 1, 1], ['top_right', map.cols - 2, 1], ['bottom_left', 1, map.rows - 2], ['bottom_right', map.cols - 2, map.rows - 2],
  ];
  for (const [name, tx, ty, keep] of places) {
    const spot = spotNear(map, tx, ty, keep);
    const facing = name.startsWith('top') ? 'up' : name.startsWith('bottom') ? 'down' : name === 'left' ? 'left' : 'right';
    const came = await walkIn(page, map, spot.at, facing);
    await page.waitForTimeout(1200);
    const s = await gameState(page);
    await api.picture(page, `edge_${name}`);
    const g = gapsOf(s, api.deep);
    const body = bodiesOut(s);
    const words = await wordsClear(page, s, api.deep);
    api.report(`U6a_edge_${name}`, s.active && g.left === 0 && g.right === 0 && g.top === 0 && g.bottom === 0 && body.inside && came.walked > 0 && words.clear, {
      tile: spot.tile, facing, party: [Math.round(s.x), Math.round(s.y)], gapPx: { left: g.left, right: g.right, top: g.top, bottom: g.bottom }, wholeBodiesInside: body.inside, bodyPastTheCanvasPx: body.out, walkedPx: came.walked, offBy: came.offBy, words, followers: s.followers.map((f) => [Math.round(f.x), Math.round(f.y)]),
      frameWorld: [round(s.view.x, 2), round(s.view.y, 2)], canvas: [s.view.width, s.view.height],
    });
  }
}

/** The words over a locked exit, when they show: whole inside the picture on screen and clear of the page's bell. */
async function wordsClear(page: Page, s: Map2dState, deep: Deep) {
  const things = (await page.evaluate('window.map2dGame.things()')) as ThingReport[];
  const bell = (await page.evaluate("(() => { const r = document.querySelector('.notices__bell')?.getBoundingClientRect(); return r && { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; })()")) as Box | null;
  const g = gapsOf(s, deep);
  const shown = things.filter((t) => t.wordsBox).map((t) => {
    const k = s.screenPerPx;
    const b = { left: s.view.left + (t.wordsBox!.left - s.view.x) * k, right: s.view.left + (t.wordsBox!.right - s.view.x) * k, top: s.view.top + (t.wordsBox!.top - s.view.y) * k, bottom: s.view.top + (t.wordsBox!.bottom - s.view.y) * k };
    const whole = b.left >= Math.max(g.picture.left, g.canvas.left) && b.right <= Math.min(g.picture.right, g.canvas.right) && b.top >= Math.max(g.picture.top, g.canvas.top) && b.bottom <= Math.min(g.picture.bottom, g.canvas.bottom);
    const underBell = !!bell && b.left < bell.right && b.right > bell.left && b.top < bell.bottom && b.bottom > bell.top;
    return { id: t.id, text: t.words, box: [b.left, b.top, b.right, b.bottom].map(Math.round), whole, underBell };
  });
  return { clear: shown.every((w) => w.whole && !w.underBell), bell: bell && [bell.left, bell.top, bell.right, bell.bottom].map(Math.round), shown };
}

/**
 * The highest the party can go on this map: the pocket behind the vines, walked up against its wall. The camera stops at the picture's
 * top (the owner's rule), so the leader's picture is held below it (walker.ts keepBelow); `topScan` says where and how far over the whole map.
 */
async function topMost(api: EdgeApi, page: Page) {
  const { map } = api.deep;
  await walkIn(page, map, spotNear(map, Math.floor(map.cols / 2), 1, 'row').at, 'up');
  await push(page, 'KeyW');
  await page.waitForTimeout(1200);
  const s = await gameState(page);
  await api.picture(page, 'edge_top_most');
  const body = bodiesOut(s);
  api.report('U6a_top_most', body.inside, { party: [Math.round(s.x), Math.round(s.y)], leaderTop: round(s.leaderTop, 2), bodyPastTheCanvasPx: body.out, wholeMap: topScan(map) });
}

/** The spot the first round's top_left picture was taken at: `place` lays the last follower under four crowns, where no one can walk. */
const CROWNS = { x: 420, y: 140 };

/** U6 round 2 (4): where several crowns lie over one another, those over the party fade together as far as one piece does. */
async function underCrowns(api: EdgeApi, page: Page) {
  await placeAt(page, CROWNS, 'up');
  await page.waitForTimeout(2000);
  const s = await gameState(page);
  const ground = walkableOf(api.deep.map);
  const last = s.followers[s.followers.length - 1]!;
  await api.picture(page, 'edge_under_crowns');
  api.report('U6v2_4_under_crowns', s.fadedKeys.length >= 4, { party: [Math.round(s.x), Math.round(s.y)], lastFollower: [Math.round(last.x), Math.round(last.y)], lastFollowerCouldWalkThere: canStand(last, ground), leaderCouldWalkThere: canStand({ x: s.x, y: s.y }, ground), seeThroughPieces: s.fadedKeys });
}

/** The surplus on one side of the 3200 wide stage: the picture's edge on the screen and the columns RAMP_PX either side of it
 * (a column's mean over the rows chosen below). */
function surplusSide(png: Buffer, s: Map2dState, deep: Deep, side: 'left' | 'right') {
  const img = PNG.sync.read(png);
  const g = gapsOf(s, deep);
  const edge = Math.round(side === 'left' ? g.picture.left : g.picture.right);
  // Rows below the page's corner widgets and above the party (its bright sprites stand on the picture's first columns): the map's own columns.
  const top = Math.ceil(s.view.top) + 100;
  const bottom = Math.max(top + 60, Math.floor(s.view.top + (s.y - s.view.y) * s.screenPerPx - 120));
  // The columns across the picture's edge: the ramp inside it and as much of the flat surround outside (the page's own widgets stand further out).
  const box = { left: Math.max(edge - RAMP_PX, Math.ceil(s.view.left)), top, right: Math.min(edge + RAMP_PX, Math.floor(s.view.left + s.view.width)), bottom };
  const jump = stripJump(png, box, 'cols');
  // The flat part of the surplus: the column 4 px in from the canvas's edge matches the surround's colour.
  const probe = side === 'left' ? Math.ceil(s.view.left) + 4 : Math.floor(s.view.left + s.view.width) - 5;
  let off = 0;
  for (let y = top; y < bottom; y += 7) {
    const i = (y * img.width + probe) * 4;
    off = Math.max(off, ...SURROUND.map((c, k) => Math.abs(img.data[i + k]! - c)));
  }
  return { jump: jump.jump, lines: jump.lines, surplusPx: Math.round(side === 'left' ? g.left : g.right), flatOff: off };
}

/** U6a 2: a stage 3200 wide (wider than the picture): the surplus is the surround, the ramp leaves no step. */
async function wideStage(api: EdgeApi, page: Page) {
  const { map } = api.deep;
  await page.setViewportSize({ width: 3200, height: 900 });
  for (const [side, tx] of [['left', 1], ['right', map.cols - 2]] as const) {
    const spot = spotNear(map, tx, Math.floor(map.rows / 2), 'col');
    const came = await walkIn(page, map, spot.at, side);
    await page.waitForTimeout(1200);
    const s = await gameState(page);
    const png = await api.picture(page, `edge_wide_${side}`);
    const m = surplusSide(png, s, api.deep, side);
    const body = bodiesOut(s);
    const words = await wordsClear(page, s, api.deep);
    api.report(`U6a_wide_${side}`, m.surplusPx >= 100 && m.jump <= MAX_JUMP && m.flatOff <= SURROUND_TOLERANCE && body.inside && words.clear, {
      tile: spot.tile, surplusPx: m.surplusPx, maxColumnJump: round(m.jump), maxAllowed: MAX_JUMP, columns: m.lines, rampPx: RAMP_PX, flatColourOffBy: m.flatOff, wholeBodiesInside: body.inside, bodyPastTheCanvasPx: body.out, walkedPx: came.walked, words,
    });
  }
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.waitForTimeout(800);
}

export async function edgeStep(api: EdgeApi) {
  const page = await api.page();
  await api.hud(page, false);
  await edgesOf(api, page);
  await topMost(api, page);
  await underCrowns(api, page);
  await wideStage(api, page);
}
