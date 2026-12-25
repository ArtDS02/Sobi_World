// The second half of the U5h step (map2dStateStep.ts, design map-2d U5 §B8 / §C4): the elite beaten in a real battle (its exit
// opens, the area's portal lights), the three exits walked through and back (the party lands on `spawn_from_*`), and the same
// save opened with the flag off (the classic map sees the same lists). The hooks only place the party; the battle is the game's.
import type { Page } from '@playwright/test';
import { groupKey } from '../../src/areas/adventure/logic/actions/trip';
import { MAPS, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { tileCenter } from '../../src/areas/adventure/logic/maps';
import { here, openGame, readRun, shot, sleep, teleport, unlockWayBack, waitRun } from './gameForestSteps';
import { DEEP, gameState, hasHook, placeAt, standNear } from './map2dDeepKit';
import { atObject, clearZone, lists, look, MIN_DIFF, round, thingOf, until, type StateApi } from './map2dStateKit';
import { mapOf } from './map2dPilotKit';

const centre = (map: AreaMap, e: { x: number; y: number; w: number; h: number }) => tileCenter(map, e.x + Math.floor(e.w / 2), e.y + Math.floor(e.h / 2));

/** P9 and P10: the east exit and the portal before and after the elite falls in a real battle. */
async function elite(api: StateApi, page: Page, off: { at: { x: number; y: number }; png: Buffer; s: Awaited<ReturnType<typeof gameState>> }) {
  const { map, pack } = api.deep;
  const east = map.exits.find((e) => e.id === 'exit_f2_east')!;
  const boss = map.groups.find((g) => g.id === 'g_f2_elite')!;
  const key = groupKey(map.id, boss.id);
  const stand = standNear(map, tileCenter(map, east.x - 2, east.y + 1));
  const locked = await look(api, page, stand, 'p9_east_locked');
  const lt = await thingOf(page, 'exit', east.id);
  api.report('P9_locked', lt?.state === 'locked' && lt.words !== null && !lists(api.env).beaten.includes(key), { state: lt?.state, words: lt?.words, beaten: lists(api.env).beaten });
  // The fight: walk east into the elite's prompt, Space, the Auto button, back to the map.
  const from = standNear(map, { x: boss.x * map.tile - 160, y: boss.y * map.tile + 20 });
  // The fight prompt is part of the walk's HUD: it must be visible to be seen.
  await api.hud(page, true);
  await placeAt(page, from);
  await page.waitForTimeout(1200);
  await page.keyboard.down('KeyD');
  const prompt = page.locator('.adventure-explore__prompt', { hasText: 'Giao chiến' });
  let prompted = false;
  for (let i = 0; i < 80 && !prompted; i += 1) {
    await page.waitForTimeout(100);
    prompted = await here(prompt);
  }
  await page.keyboard.up('KeyD');
  if (prompted) await page.keyboard.press('Space');
  await page.getByRole('button', { name: 'Tự động' }).first().click({ timeout: 15_000 }).catch(() => undefined);
  for (let i = 0; i < 50 && !(await here(page.locator('.adventure-explore'))); i += 1) {
    const ok = page.getByRole('button', { name: /Nhận thưởng|Tiếp tục|Đóng/ }).first();
    if (await here(ok)) await ok.click().catch(() => undefined);
    await page.waitForTimeout(1500);
  }
  await api.ready(page);
  await api.hud(page, false);
  const l = await until(api.env, (q) => q.beaten.includes(key));
  await page.waitForTimeout(2500);
  const open = await look(api, page, stand, 'p9_east_open');
  const ot = await thingOf(page, 'exit', east.id);
  const d = atObject(pack, locked.s, 'exit', east.id, locked.png, open.png);
  api.report('P9_east_open_after_elite', prompted && ot?.state === 'open' && l.beaten.includes(key) && d >= MIN_DIFF, { prompted, state: ot?.state, beaten: l.beaten, diffCellAtExit: round(d) });
  const on = await look(api, page, off.at, 'p10_portal_on');
  const pt = await thingOf(page, 'portal', map.id);
  const dp = atObject(pack, off.s, 'portal', map.id, off.png, on.png);
  api.report('P10_on_after_elite', pt?.state === 'on' && l.portals.includes(map.id) && dp >= MIN_DIFF, { state: pt?.state, savedPortals: l.portals, diffCellAtPortal: round(dp) });
}

/** B8 4: through each exit and back; the party stands on the `spawn_from_*` the exit names. */
async function exits(api: StateApi, page: Page): Promise<Page> {
  const { map } = api.deep;
  await api.closeSession();
  // The south way leads into the next zone, which opens once this one is cleared; the guardians of the maps on the way back are beaten.
  clearZone(api.env, map.zoneId);
  for (const e of map.exits) unlockWayBack(api.env, mapOf(e.to), DEEP);
  page = await api.page({ x: map.spawn.x + 6, y: map.spawn.y }, 'right');
  await api.hud(page, false);
  for (const e of map.exits) {
    const there = MAPS[e.to]!;
    const back = there.exits.find((x) => x.to === DEEP)!;
    const errors = api.env.errors.length;
    await placeAt(page, centre(map, e));
    const gone = await waitRun(api.env, (r) => r.mapId === e.to, 14_000);
    await page.waitForTimeout(3500);
    await placeAt(page, centre(there, back));
    const home = await waitRun(api.env, (r) => r.mapId === DEEP, 14_000);
    const drawn = await api.ready(page);
    await page.waitForTimeout(2500);
    const s = await gameState(page);
    const spot = map.spawns!.find((q) => q.id === (back as { arrive?: string }).arrive)!;
    const want = tileCenter(map, spot.x, spot.y);
    const off = Math.hypot(s.x - want.x, s.y - want.y) / map.tile;
    await api.picture(page, `exit_back_${e.id}`);
    api.report(`U5h_exit_${e.id}`, gone.mapId === e.to && home.mapId === DEEP && drawn !== null && s.active && off <= 1 && api.env.errors.length === errors, { to: gone.mapId, backAt: home.mapId, spawn: spot.id, spawnTile: [spot.x, spot.y], partyTile: [round((s.x / map.tile) - 0.5, 2), round((s.y / map.tile) - 0.5, 2)], offTiles: round(off), newPageErrors: api.env.errors.length - errors });
  }
  return page;
}

/** C4: the flag off, the same save: the classic map lists the same ids (and draws the opened gate and chests). */
async function classic(api: StateApi) {
  const before = JSON.stringify(lists(api.env));
  await api.closeSession();
  const plain = { ...api.env, base: `${new URL(api.env.base).origin}/`, view: 'classic' };
  teleport(plain, DEEP, 31, 4, 'down');
  const session = await openGame(plain);
  await sleep(2500);
  const png = await shot(plain, session.page, 'c4_classic_same_state');
  await session.page.waitForTimeout(3500);
  const after = JSON.stringify(lists(api.env));
  const l = lists(api.env);
  const run = readRun(plain);
  api.report('U5h_C4_classic_same_state', before === after && !(await hasHook(session.page)) && (await here(session.page.locator('.adventure-explore'))) && run.mapId === DEEP && png.length > 0 && l.chests.length >= 3 && l.gates.length >= 2 && l.beaten.some((k) => k.endsWith('g_f2_elite')) && l.portals.includes(DEEP), { sameLists: before === after, chests: l.chests, gates: l.gates, beaten: l.beaten.filter((k) => k.startsWith(DEEP)), portals: l.portals });
  await session.context.close();
  await sleep(1500);
}

export async function exitsAndClassic(api: StateApi, page: Page, off: Parameters<typeof elite>[2]) {
  await elite(api, page, off);
  await exits(api, page);
  await classic(api);
}
