// The U5h step of map2dDeep.ts (design map-2d U5 §B8): the state of the things and the hidden area on the layered 2D map. Chests,
// gates, the elite and the exits are used through the game's own actions (Space on a thing, a battle, a walk into an exit); the dev
// hooks only PLACE the party (`window.map2dGame.place`) and the save file is edited on a closed page for a first visit (resetDeep),
// the fighter's elements (so a gate opens) and the guardians of the maps on the way back (unlockWayBack).
// Every number is read from the game's `window.map2dGame` and the save file; review points come from maps.json and the pack.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { tileCenter, walkableOf } from '../../src/areas/adventure/logic/maps';
import { canStand } from '../../src/systems/character';
import { closeWindows } from './gameForestSteps';
import { exitsAndClassic } from './map2dStateExit';
import { gameState, overview, placeAt, standNear } from './map2dDeepKit';
import { atObject, CHEST_DIFF, lists, look, MIN_DIFF, resetDeep, revealed, round, sheet, thingOf, things, until, type Lists, type StateApi } from './map2dStateKit';
import { waitInPage } from './map2dPilotKit';

const GATES = [
  { gate: 'gate_f2_vines', chest: 'chest_f2_vines', tag: 'P5_P6' },
  { gate: 'gate_f2_boulder', chest: 'chest_f2_boulder', tag: 'P7_P8' },
] as const;
const HIDDEN = 'chest_f2_hidden';

/** Space on the thing in reach; the game's own rule opens it (the save lists tell). */
async function use(api: StateApi, page: Page, ok: (l: Lists) => boolean) {
  await page.keyboard.press('Space');
  await page.waitForTimeout(1200);
  const l = await until(api.env, ok);
  await closeWindows(page);
  await page.waitForTimeout(2000);
  return l;
}

/** C2: what the 2D map holds, by kind, against maps.json (the groups from the drawn foes, the rest from the pack's things). */
async function count(api: StateApi, page: Page) {
  const { map, pack } = api.deep;
  const have = await things(page);
  const foes = ((await page.evaluate('window.map2dGame.objects()')) as { foes: unknown[] }).foes.length;
  const by = (kind: string) => have.filter((t) => t.kind === kind).length;
  const want = { groups: map.groups.length, chests: map.chests.length, gates: map.gates.length, exits: map.exits.length, portals: 1, springs: map.springs.length, npcs: map.npcs.length, lore: map.lore.length, landmarks: map.props.length, covers: map.covers.length };
  const covers = pack.pieces.some((p) => p.hiddenCover) && pack.hiddenArea.length > 2 ? 1 : 0;
  const got = { groups: foes, chests: by('chest'), gates: by('gate'), exits: by('exit'), portals: by('portal'), springs: by('spring'), npcs: by('npc'), lore: by('lore'), landmarks: by('prop'), covers };
  const fixed = { groups: 12, chests: 3, gates: 2, exits: 3, portals: 1, springs: 1, npcs: 1, lore: 1, landmarks: 1, covers: 1 };
  const shown = have.filter((t) => !t.piece).every((t) => t.visible);
  api.report('U5h_C2_count', JSON.stringify(want) === JSON.stringify(got) && JSON.stringify(want) === JSON.stringify(fixed) && shown, { want, got, allPicturesShown: shown });
}

/** P10 off: the portal's picture dark. Returns the spot and the picture the "on" look is compared with. */
async function portalOff(api: StateApi, page: Page) {
  const { map, pack } = api.deep;
  const [x, y] = pack.objects!.find((o) => o.kind === 'portal')!.chan;
  const at = standNear(map, { x: x + 90, y });
  const off = await look(api, page, at, 'p10_portal_off');
  const t = await thingOf(page, 'portal', map.id);
  api.report('P10_off', t?.state === 'off' && t.visible, { state: t?.state, at: [Math.round(at.x), Math.round(at.y)], savedPortals: lists(api.env).portals });
  return { at, png: off.png, s: off.s };
}

/** The walk into the hidden area: the strip of frames, then P4 (700 ms), the pair that shows the chest, and the chest opened. */
async function cover(api: StateApi, page: Page) {
  const { map, pack } = api.deep;
  const c = map.covers[0]!;
  const t = map.tile;
  const chest = map.chests.find((q) => q.id === HIDDEN)!;
  // The way in is from the north: the column of the cover (nearest the chest) where the party can stand all along the walk south, from 4 tiles
  // outside to 5 tiles inside.
  const cols = Array.from({ length: c.w }, (_, i) => c.x + i).sort((a, b) => Math.abs(a - chest.x) - Math.abs(b - chest.x));
  const ground = walkableOf(map);
  const col = cols.find((x) => Array.from({ length: (9 * t) / 10 }, (_, i) => (c.y - 4) * t + i * 10 + 5).every((y) => canStand({ x: (x + 0.5) * t, y }, ground)))!;
  const frames: Buffer[] = [];
  const marks: number[] = [];
  const xs: number[] = [];
  await placeAt(page, tileCenter(map, col, c.y - 4));
  await page.waitForTimeout(1500);
  // The cover's clock runs at a sixteenth of real time, so its 500 ms fade spans ~20 pictures; the walk is real, and stops at the cover's edge.
  await page.evaluate('window.map2dGame.pace(0.06)');
  await page.keyboard.down('KeyS');
  let walking = true;
  for (let k = 0; k < 32; k += 1) {
    marks.push(round(await revealed(page)));
    const y = Math.round((await gameState(page)).y);
    xs.push(y);
    if (walking && y >= c.y * t + 30) {
      await page.keyboard.up('KeyS');
      walking = false;
    }
    frames.push(await api.picture(page, `p4_strip_${String(k).padStart(2, '0')}`));
  }
  if (walking) await page.keyboard.up('KeyS');
  await page.evaluate('window.map2dGame.pace(1)');
  sheet(api.env.out, 'p4_strip_sheet', frames, 8, 200);
  const rises = marks.slice(1).map((v, k) => v - marks[k]!);
  const middle = marks.filter((v) => v > 0.02 && v < 0.98).length;
  api.report('P4_strip_fade_in', marks[0] === 0 && marks.at(-1)! >= 0.99 && rises.every((d) => d >= -0.001 && d <= 0.2) && middle >= 12, { frames: frames.length, revealed: marks, partyY: xs, worstStep: round(Math.max(...rises)), framesBetween: middle });
  // P4: in the cover 700 ms, then the picture with the chest.
  const out = standNear(map, { x: (c.x - 2) * t, y: chest.y * t });
  const inn = standNear(map, tileCenter(map, chest.x - 1, chest.y));
  await placeAt(page, out);
  await page.waitForTimeout(1500);
  await placeAt(page, inn);
  await page.waitForTimeout(700);
  const after700 = await revealed(page);
  await page.waitForTimeout(500);
  await api.picture(page, 'p4_in_cover');
  const closed = await thingOf(page, 'chest', HIDDEN);
  // The same camera for both: the whole picture.
  await overview(page, true);
  await page.waitForTimeout(900);
  const whole = await gameState(page);
  const inWhole = await api.picture(page, 'p4_whole_in');
  await placeAt(page, out);
  await page.waitForTimeout(1500);
  const outRevealed = await revealed(page);
  const outWhole = await api.picture(page, 'p4_whole_out');
  await overview(page, false);
  await page.waitForTimeout(600);
  const diff = atObject(pack, whole, 'chest', HIDDEN, inWhole, outWhole);
  api.report('P4_hidden_area', after700 >= 0.999 && closed?.visible === true && closed.state === 'closed' && outRevealed === 0 && diff >= MIN_DIFF, { revealedAfter700ms: round(after700), chest: closed?.state, chestVisible: closed?.visible, revealedOutside: outRevealed, diffCellAtChest: round(diff) });
  // The hidden chest opened under the cover (the game's action).
  const a = await look(api, page, inn, 'p4_hidden_chest_closed');
  const l = await use(api, page, (q) => q.chests.includes(HIDDEN));
  const b = await api.picture(page, 'p4_hidden_chest_open');
  const o = await thingOf(page, 'chest', HIDDEN);
  const d = atObject(pack, a.s, 'chest', HIDDEN, a.png, b);
  api.report('U5h_chest_hidden_open', l.chests.includes(HIDDEN) && o?.state === 'open' && d >= CHEST_DIFF, { saved: l.chests, state: o?.state, diffCellAtChest: round(d) });
}

/** One gate (closed, then opened by the game's own action), the walk through it, its chest opened, in the 2D map. */
async function gate(api: StateApi, page: Page, g: (typeof GATES)[number]) {
  const { map, pack } = api.deep;
  const th = map.gates.find((q) => q.id === g.gate)!;
  const ch = map.chests.find((q) => q.id === g.chest)!;
  const side = ch.y < th.y ? 1 : -1;
  const stand = standNear(map, tileCenter(map, th.x + Math.floor(th.w / 2), side > 0 ? th.y + th.h : th.y - 1));
  const a = await look(api, page, stand, `${g.tag.toLowerCase()}_${g.gate}_closed`);
  const closedT = await thingOf(page, 'gate', g.gate);
  const l = await use(api, page, (q) => q.gates.includes(g.gate));
  const b = await api.picture(page, `${g.tag.toLowerCase()}_${g.gate}_open`);
  const openT = await thingOf(page, 'gate', g.gate);
  const d = atObject(pack, a.s, 'gate', g.gate, a.png, b);
  api.report(`U5h_${g.tag}_${g.gate}`, closedT?.state === 'closed' && openT?.state === 'open' && l.gates.includes(g.gate) && d >= MIN_DIFF, { closed: closedT?.state, open: openT?.state, saved: l.gates, diffCellAtGate: round(d) });
  // Through the open gate, toward the chest.
  const key = side > 0 ? 'KeyW' : 'KeyS';
  const y0 = (await gameState(page)).y;
  await page.keyboard.down(key);
  await page.waitForTimeout(1500);
  await page.keyboard.up(key);
  const y1 = (await gameState(page)).y;
  const far = side > 0 ? th.y * map.tile : (th.y + th.h) * map.tile;
  api.report(`U5h_walk_through_${g.gate}`, side > 0 ? y1 < far : y1 > far, { fromY: Math.round(y0), toY: Math.round(y1), gateFarEdgeY: far });
  // Its chest.
  const spot = standNear(map, tileCenter(map, ch.x, ch.y + (side > 0 ? 1 : -1)));
  const c1 = await look(api, page, spot, `${g.tag.toLowerCase()}_${g.chest}_closed`);
  const cl = await thingOf(page, 'chest', g.chest);
  const sv = await use(api, page, (q) => q.chests.includes(g.chest));
  const c2 = await api.picture(page, `${g.tag.toLowerCase()}_${g.chest}_open`);
  const co = await thingOf(page, 'chest', g.chest);
  const dc = atObject(pack, c1.s, 'chest', g.chest, c1.png, c2);
  api.report(`U5h_chest_${g.chest}_open`, cl?.state === 'closed' && co?.state === 'open' && sv.chests.includes(g.chest) && dc >= CHEST_DIFF, { closed: cl?.state, open: co?.state, saved: sv.chests, diffCellAtChest: round(dc) });
}

/** B8 3: the page opened again (the save file is all it has): the chests and gates are still open. */
async function reload(api: StateApi) {
  await api.closeSession();
  const page = await api.page({ x: 8, y: 30 }, 'down');
  await waitInPage(page, 'window.map2dGame.things().length > 0', 8000);
  await api.hud(page, false);
  const all = await things(page);
  const want = [...GATES.map((g) => ['gate', g.gate]), ...[HIDDEN, ...GATES.map((g) => g.chest)].map((c) => ['chest', c])] as const;
  const states = want.map(([k, id]) => `${id}:${all.find((t) => t.kind === k && t.id === id)?.state}`);
  await api.picture(page, 'reload_still_open');
  api.report('U5h_reload_keeps_open', want.every(([k, id]) => all.find((t) => t.kind === k && t.id === id)?.state === 'open'), { states });
  return page;
}

export async function stateStep(api: StateApi) {
  await api.closeSession();
  resetDeep(api.env, GATES.map((g) => g.gate), [HIDDEN, ...GATES.map((g) => g.chest)]);
  let page = await api.page();
  await waitInPage(page, 'window.map2dGame.things().length > 0', 8000);
  await api.hud(page, false);
  await count(api, page);
  const off = await portalOff(api, page);
  await cover(api, page);
  for (const g of GATES) await gate(api, page, g);
  page = await reload(api);
  await exitsAndClassic(api, page, off);
  writeFileSync(join(api.env.out, 'u5h_lists.json'), JSON.stringify(lists(api.env)));
}
