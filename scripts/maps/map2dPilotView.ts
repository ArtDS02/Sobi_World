// The review points of map2dPilot.ts (design map-2d U3 §B2), computed from the pack alone, and what the pilot must show
// at each of them.
import type { Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { AB } from '../../src/areas/adventure/logic/config/content';
import { nearestOpen } from '../../src/areas/adventure/logic/map2d/grid';
import type { Pack, Piece } from '../../src/areas/adventure/logic/map2d/pack';
import { diff, diffCell, litShare } from './gameForestSteps';
import { call, frameOf, inside, overlap, picture, round, solidCover, state, waitInPage, type Box, type Ctx, type PilotState } from './map2dPilotKit';

export interface Point { x: number; y: number }
export interface Points { start: Point; trunk: Piece; behind: Point; front: Point; hidden: Point; sealPiece: Piece; seal: Point }

/** The review points, from the pack alone: each is the nearest spot the party can stand on. */
export function pointsOf(pack: Pack): Points {
  const stand = (x: number, y: number) => nearestOpen(pack, x, y)!;
  const [sx, sy] = pack.start;
  const whole = (p: Piece) => p.x - p.ax >= 0 && p.y - p.ay >= 0 && p.x - p.ax + p.w <= pack.width && p.y - p.ay + p.h <= pack.height;
  // The tallest layer-2 piece that is whole inside the pack and has room both behind it and in front of it (the nearest
  // open spot of a trunk walled in on one side lies on its other side).
  const trunk = pack.pieces
    .filter((p) => p.layer === 2 && !p.monster && !p.variantOf && !p.onlyOpen && !p.hiddenCover && whole(p))
    .sort((a, b) => b.h - a.h)
    .find((p) => {
      const b = stand(p.x, p.y - 20);
      const f = stand(p.x, p.y + 30);
      return b.y < p.y && f.y > p.y && Math.abs(b.x - p.x) <= 24 && Math.abs(f.x - p.x) <= 24;
    })!;
  const mean = (i: 0 | 1) => pack.hiddenArea.reduce((t, v) => t + v[i], 0) / pack.hiddenArea.length;
  const sealPiece = pack.pieces.find((p) => !p.variantOf && p.seal !== undefined && p.seal === pack.brokenSeal)!;
  return { start: stand(sx, sy), trunk, behind: stand(trunk.x, trunk.y - 20), front: stand(trunk.x, trunk.y + 30), hidden: stand(mean(0), mean(1)), sealPiece, seal: stand(sealPiece.x, sealPiece.y + 60) };
}

const place = (page: Page, p: Point) => call(page, `place(${p.x}, ${p.y})`);

/** A piece's picture on screen, placed from the leader's own screen spot. */
const screenBox = (s: PilotState, p: Piece): Box => {
  const left = s.leaderScreen.x + (p.x - p.ax - s.x) * s.screenPerPx;
  const top = s.leaderScreen.y + (p.y - p.ay - s.y) * s.screenPerPx;
  return { left: Math.round(left), top: Math.round(top), right: Math.round(left + p.w * s.screenPerPx), bottom: Math.round(top + p.h * s.screenPerPx) };
};

interface Way { from: Point; dir: Point; name: string; ms: number; tried: string[] }
const APPROACH_PX = 180;
const walkIn = async (page: Page, way: Pick<Way, 'from' | 'dir' | 'ms'>) => {
  await place(page, way.from);
  await call(page, `run(${way.dir.x}, ${way.dir.y}, ${way.ms})`);
};

/**
 * The followers trail the way the leader came: the first straight walk into the hidden area's middle that ends there
 * without any of the party over what the area hides.
 */
export async function wayIntoHidden(page: Page, pack: Pack, middle: Point): Promise<Way> {
  const ms = Math.round((APPROACH_PX / AB.explore.speed) * 1000);
  const tried: string[] = [];
  const headings: [string, Point][] = [['up from below', { x: 0, y: -1 }], ['left from the right', { x: -1, y: 0 }], ['right from the left', { x: 1, y: 0 }], ['down from above', { x: 0, y: 1 }]];
  for (const [name, dir] of headings) {
    const from = nearestOpen(pack, middle.x - dir.x * APPROACH_PX, middle.y - dir.y * APPROACH_PX)!;
    await walkIn(page, { from, dir, ms });
    await page.waitForTimeout(400);
    const s = await state(page);
    const off = Math.round(Math.hypot(s.x - middle.x, s.y - middle.y));
    const over = pack.pieces.filter((p) => p.onlyOpen && !p.monster && !p.variantOf).some((p) => s.party.some((r) => overlap(r, screenBox(s, p))));
    tried.push(`${name}: ends ${off} px off, ${over ? 'party over a hidden piece' : 'clear'}`);
    if (off <= 30 && !over) return { from, dir, name, ms, tried };
  }
  throw new Error(`no clear way into the hidden area: ${tried.join('; ')}`);
}

/** In the whole-pack view, counts the sampled pixels beside the pack that are not the flat background. */
function sideColours(png: Buffer, s: PilotState, pack: Pack, frame: Box): { checked: number; other: number; packLeft: number; packRight: number } {
  const img = PNG.sync.read(png);
  const packLeft = Math.round(s.leaderScreen.x - s.x * s.screenPerPx);
  const packRight = Math.round(packLeft + pack.width * s.screenPerPx);
  let checked = 0;
  let other = 0;
  // Between the HUD's top buttons and the bottom corner card.
  for (const [from, to] of [[frame.left, packLeft - 2], [packRight + 2, frame.right]] as const)
    for (let x = Math.ceil(from) + 1; x < to - 1; x += 4)
      for (let y = 300; y < 640; y += 6) {
        const i = (y * img.width + x) * 4;
        checked += 1;
        if (Math.abs(img.data[i]! - 0x16) + Math.abs(img.data[i + 1]! - 0x14) + Math.abs(img.data[i + 2]! - 0x1c) > 12) other += 1;
      }
  return { checked, other, packLeft, packRight };
}

/** B2 1–5: the pilot at every review point. Returns the faded sets of P2–P4 for the trial page to match. */
export async function viewChecks(ctx: Ctx, page: Page, pack: Pack, at: Points): Promise<string[][]> {
  const { report } = ctx;
  await page.keyboard.press('F8');
  await waitInPage(page, 'window.map2dPilot.state().ready || window.map2dPilot.state().packError !== ""', 30_000);
  await page.waitForTimeout(1500);
  let s = await state(page);
  const p1 = await picture(ctx, page, 'p1_open');
  const frame = await frameOf(page);
  // Where the pilot put the party when it opened (the pack's start, moved right until the followers fit the picture).
  const opening = { x: s.x, y: s.y };
  const leader = { left: s.leaderScreen.x, top: s.leaderScreen.y, right: s.leaderScreen.x, bottom: s.leaderScreen.y };
  const wholeParty = s.party.length === 4 && s.party.every((r) => inside(r, frame));
  report('P1_open', s.ready && s.packError === '' && litShare(p1) >= 0.85 && s.followers === 3 && inside(leader, frame) && wholeParty, { litShare: round(litShare(p1)), followers: s.followers, frame, leaderScreen: s.leaderScreen, party: s.party, wholePartyInFrame: wholeParty, packStart: at.start, opening, hudHidden: s.hudHidden, m2dTextures: s.m2dTextures, packError: s.packError });

  const faded: string[][] = [];
  const has2 = `window.map2dPilot.state().fadedKeys.includes('${at.trunk.key}')`;
  await place(page, at.behind);
  const took = await waitInPage(page, has2, 2000);
  await page.waitForTimeout(900);
  s = await state(page);
  faded.push(s.faded);
  await picture(ctx, page, 'p2_behind');
  report('P2_behind', took !== null && took <= 400 && s.fadedKeys.includes(at.trunk.key), { trunk: at.trunk.key, file: at.trunk.file, height: at.trunk.h, shareOfFrame: round(at.trunk.h / 900), at: at.behind, fadedAfterMs: took, faded: s.faded });
  // v3: every member is read through what fades; none is more than half under a piece still solid.
  const p2Cover = solidCover(pack, ctx.packDir, s);
  report('P2_party_readable', p2Cover.length === 4 && p2Cover.every((c) => c <= 0.5), { solidShareOfBody_leaderThenPigs: p2Cover, followerSpots: s.followerSpots, fading: s.fading });

  await place(page, at.front);
  await page.waitForTimeout(1200);
  s = await state(page);
  faded.push(s.faded);
  await picture(ctx, page, 'p3_front');
  const p3Cover = solidCover(pack, ctx.packDir, s);
  report('P3_front', !s.fadedKeys.includes(at.trunk.key) && s.y > at.trunk.y && p3Cover.every((c) => c <= 0.5), { at: at.front, trunkFootY: at.trunk.y, faded: s.faded, fading: s.fading, followerSpots: s.followerSpots, solidShareOfBody_leaderThenPigs: p3Cover });

  const way = await wayIntoHidden(page, pack, at.hidden);
  // Back out until the area has closed again, then in the same way and stand there.
  await place(page, at.start);
  await page.waitForTimeout(1000);
  await walkIn(page, way);
  await page.waitForTimeout(700);
  s = await state(page);
  const wantOpen = pack.pieces.filter((p) => p.onlyOpen && !p.monster && !p.variantOf);
  const wantCover = pack.pieces.filter((p) => p.hiddenCover).length;
  // The 700 ms of the contract open the area; the pictures are taken once the other fades have settled too.
  const open = s.hidden.onlyOpen.length === wantOpen.length && s.hidden.onlyOpen.every((a) => a >= 0.99);
  const gone = s.hidden.cover.length === wantCover && s.hidden.cover.every((a) => a <= 0.01);
  await page.waitForTimeout(600);
  const settled = await state(page);
  faded.push(settled.faded);
  // The trial page is asked about the very spot the party stands on.
  at.hidden = { x: settled.x, y: settled.y };
  await picture(ctx, page, 'p4_hidden');
  const found = wantOpen.map((p) => screenBox(settled, p));
  const clear = found.every((box) => inside(box, frame) && !settled.party.some((r) => overlap(r, box)));
  report('P4_hidden', s.revealed === 1 && open && gone && clear && settled.hudHidden && wantOpen.some((p) => p.file?.includes('ruong')), { at: at.hidden, way: { from: way.from, heading: way.name, tried: way.tried }, revealed: s.revealed, onlyOpen: s.hidden.onlyOpen, inPack: wantOpen.map((p) => p.file), cover: s.hidden.cover, onlyOpenOnScreen: found, party: settled.party, partyOffThem: clear, hudHidden: settled.hudHidden, faded: settled.faded });

  const toSeal = { x: at.sealPiece.x - at.seal.x, y: at.sealPiece.y - at.seal.y };
  const walkAtSeal = async () => {
    const end = await call<Point>(page, `run(${toSeal.x}, ${toSeal.y}, 1500)`);
    await page.waitForTimeout(900);
    return end;
  };
  await call(page, 'seal(false)');
  await place(page, at.seal);
  await page.waitForTimeout(600);
  const stopped = await walkAtSeal();
  const p5 = await picture(ctx, page, 'p5_seal_closed');
  report('P5_seal_closed', stopped.y > at.sealPiece.y, { from: at.seal, end: stopped, sealLineY: at.sealPiece.y });
  // The same standpoint with only the seal changed: what the picture difference of the seal alone is.
  await call(page, 'seal(true)');
  await page.waitForTimeout(500);
  const sameSpot = await picture(ctx, page, 'p5b_broken_same_spot');
  await place(page, at.seal);
  await page.waitForTimeout(600);
  const through = await walkAtSeal();
  const p6 = await picture(ctx, page, 'p6_seal_open');
  report('P6_seal_open', through.y < at.sealPiece.y && diffCell(p5, p6) >= 0.05 && diffCell(p5, sameSpot) >= 0.05, { end: through, sealLineY: at.sealPiece.y, diffCell_p5_p6: round(diffCell(p5, p6)), diffCell_sealOnly: round(diffCell(p5, sameSpot)), meanDiff_p5_p6: round(diff(p5, p6, { x: 0, y: 0, w: 1600, h: 900 })) });
  await call(page, 'seal(false)');

  await call(page, 'overview(true)');
  await place(page, opening);
  await page.waitForTimeout(1500);
  const p7 = await picture(ctx, page, 'p7_overview');
  s = await state(page);
  const sides = sideColours(p7, s, pack, frame);
  report('P7_overview', s.open && sides.checked > 0 && sides.other === 0, { litShare: round(litShare(p7)), outsidePack: sides });
  await call(page, 'overview(false)');
  await page.keyboard.press('F8');
  await page.waitForTimeout(1500);
  return faded;
}
