// The surplus-strip step of map2dDeep.ts (design map-2d U5 §B6 2, U5h fix 1): the party stands by each edge of the Deep Forest
// and the strip past the picture is measured on the screen. Printed per side: the brightness step between neighbouring lines
// INSIDE the strip (U5f), and at the SEAM where the picture meets the strip (the step between lines across it, the per-pixel
// difference across it against the same distance inside the picture) and the strip's tone against the picture's last 64 px (the
// median over the spots along the edge, so the party or an exit's picture in the band does not count; the plain mean is printed too).
import type { Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { seamStats, type SeamStats } from '../../src/areas/adventure/logic/map2d/edge';
import { tileCenter, WALK_TILES } from '../../src/areas/adventure/logic/maps';
import type { Map2dState } from '../../src/areas/adventure/scene/map2d/map2dRenderer';
import { edgeSpots, gameState, overview, placeAt, screenBox, stripJump, type Deep, type Point } from './map2dDeepKit';

type Side = 'top' | 'bottom' | 'left' | 'right';
export interface EdgeApi {
  deep: Deep;
  page: () => Promise<Page>;
  picture: (page: Page, name: string) => Promise<Buffer>;
  hud: (page: Page, show: boolean) => Promise<unknown>;
  report: (step: string, pass: boolean, detail: Record<string, unknown>) => void;
}

/** U5f: a step of the strips may not jump brighter than this between two neighbouring lines (share of the full range). */
const MAX_JUMP = 0.25;
/** At the seam: the step between two lines across it, and the strip's mean tone against the picture's edge. */
const MAX_SEAM_STEP = 0.04;
const MAX_TONE = 0.05;
/** World px of the picture's edge the strip's tone is compared with. */
const TONE_BAND = 64;
const round = (n: number, d = 3) => Number(n.toFixed(d));

/** Below the vines' gate, on the walkable tile of the top rows nearest it: the camera shows the strip above the picture. */
function topSpot(deep: Deep): Point {
  const { map } = deep;
  const gate = map.gates.find((g) => g.id === 'gate_f2_vines') ?? { x: map.cols / 2, y: 2 };
  const cells = Array.from({ length: map.cols * 3 }, (_, i) => ({ x: i % map.cols, y: 1 + Math.floor(i / map.cols) })).filter((c) => WALK_TILES.has(map.terrain[c.y]![c.x]!));
  const best = cells.sort((a, b) => Math.hypot(a.x - gate.x, a.y - gate.y) - Math.hypot(b.x - gate.x, b.y - gate.y))[0]!;
  return tileCenter(map, best.x, best.y);
}

/** The seam's numbers on a screen picture: lines along the picture's edge, k px out from it (k < 0 inside the picture). */
export function seamOf(png: Buffer, s: Map2dState, deep: Deep, side: Side): SeamStats & { band: number } {
  const img = PNG.sync.read(png);
  const { width, height } = deep.pack;
  const box = screenBox(s, 0, 0, width, height);
  const sx = (x: number) => Math.round(s.view.left + (x - s.view.x) * s.screenPerPx);
  const sy = (y: number) => Math.round(s.view.top + (y - s.view.y) * s.screenPerPx);
  const luma = (x: number, y: number) => {
    const i = (Math.min(img.height - 1, Math.max(0, y)) * img.width + Math.min(img.width - 1, Math.max(0, x))) * 4;
    return 0.2126 * img.data[i]! + 0.7152 * img.data[i + 1]! + 0.0722 * img.data[i + 2]!;
  };
  const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
  const line = (k: number): number[] => {
    if (side === 'top') return range(box.left, box.right).map((x) => luma(x, sy(0) - 1 - k));
    if (side === 'bottom') return range(box.left, box.right).map((x) => luma(x, sy(height) + k));
    if (side === 'left') return range(box.top, box.bottom).map((y) => luma(sx(0) - 1 - k, y));
    return range(box.top, box.bottom).map((y) => luma(sx(width) + k, y));
  };
  const band = Math.max(8, Math.round(TONE_BAND * s.screenPerPx));
  return { ...seamStats(line, band), band };
}

/** B6 2 + U5h fix 1: the party stands by each edge; the strip inside and the seam to the picture are measured. */
export async function edgeStep(api: EdgeApi) {
  const page = await api.page();
  const spots = { ...edgeSpots(api.deep.map), top: topSpot(api.deep) };
  const { pack } = api.deep;
  await api.hud(page, false);
  for (const side of ['top', 'bottom', 'left', 'right'] as const) {
    // The stage shows nothing past a side of the picture at 16:9; a stage 3200 wide shows 320 px of it.
    if (side === 'right') await page.setViewportSize({ width: 3200, height: 900 });
    await placeAt(page, spots[side]);
    await page.waitForTimeout(1800);
    await placeAt(page, spots[side]);
    await page.waitForTimeout(1200);
    // The camera stops at the picture's left edge (the strip never shows there in play), so the left one is looked at zoomed out.
    if (side === 'left') {
      await overview(page, true, 0.35);
      await page.waitForTimeout(1200);
    }
    const s = await gameState(page);
    const png = await api.picture(page, `edge_${side}`);
    const viewW = s.view.width / s.screenPerPx;
    const viewH = s.view.height / s.screenPerPx;
    const past = { top: -s.view.y, bottom: s.view.y + viewH - pack.height, left: -s.view.x, right: s.view.x + viewW - pack.width }[side];
    const box = {
      top: screenBox(s, 0, -400, pack.width, -2),
      bottom: screenBox(s, 0, pack.height + 2, pack.width, pack.height + 400),
      left: screenBox(s, -700, 0, -2, pack.height),
      right: screenBox(s, pack.width + 2, 0, pack.width + 700, pack.height),
    }[side];
    const measured = stripJump(png, box, side === 'top' || side === 'bottom' ? 'cols' : 'rows');
    const seam = seamOf(png, s, api.deep, side);
    const seamOk = seam.step <= MAX_SEAM_STEP && seam.pixel <= seam.basePixel * 1.25 + 0.01 && Math.abs(seam.tone) <= MAX_TONE;
    api.report(`edge_${side}`, past > 8 && measured.lines > 20 && measured.jump <= MAX_JUMP && seamOk, {
      party: [Math.round(s.x), Math.round(s.y)],
      stripVisiblePx: round(past, 1),
      measured: side === 'left' ? 'strip, zoomed out to 0.35 (the camera never shows it)' : 'strip',
      jump: round(measured.jump),
      maxAllowed: MAX_JUMP,
      lines: measured.lines,
      seamStep: round(seam.step),
      seamBaseStep: round(seam.baseStep),
      maxSeamStep: MAX_SEAM_STEP,
      seamPixel: round(seam.pixel),
      seamBasePixel: round(seam.basePixel),
      tone: round(seam.tone),
      toneMean: round(seam.toneMean),
      maxTone: MAX_TONE,
      toneBandScreenPx: seam.band,
    });
    if (side === 'left') await overview(page, false);
    if (side === 'right') await page.setViewportSize({ width: 1600, height: 900 });
  }
  await page.waitForTimeout(800);
}
