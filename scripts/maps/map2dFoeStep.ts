// The U5g step of map2dDeep.ts (design map-2d U5 §B7): the enemy groups, their marks and the chest glint, drawn by the layered 2D
// map from the game's own state. Every number is read from the game's `window.map2dGame.objects()` and compared with maps.json.
import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { AB } from '../../src/areas/adventure/logic/config/content';
import { groupKey } from '../../src/areas/adventure/logic/actions/trip';
import { groupPosition, tileCenter } from '../../src/areas/adventure/logic/maps';
import { here, type Env } from './gameForestSteps';
import { placeAt, standNear, type Deep } from './map2dDeepKit';
import type { ObjectsReport } from '../../src/areas/adventure/scene/map2d/objectLayer';

export interface FoeApi {
  env: Env;
  deep: Deep;
  report: (step: string, pass: boolean, detail: Record<string, unknown>) => void;
  page: (tile?: { x: number; y: number }, facing?: string) => Promise<Page>;
  closeSession: () => Promise<void>;
  picture: (page: Page, name: string) => Promise<unknown>;
  ready: (page: Page) => Promise<unknown>;
  hud: (page: Page, show: boolean) => Promise<unknown>;
}

const objects = (page: Page) => page.evaluate('window.map2dGame.objects()') as Promise<ObjectsReport>;
const round = (n: number, d = 2) => Number(n.toFixed(d));
const run = (env: Env) => (JSON.parse(readFileSync(env.save, 'utf8')) as { areas: { sobi_adventure: { run: { defeated: string[]; fighting?: string | null } } } }).areas.sobi_adventure.run;

/** B7 1: the 12 groups stand on their game tile (the largest offset in tiles is printed for each). */
async function onTheirTiles(api: FoeApi, page: Page) {
  const { map } = api.deep;
  const { foes } = await objects(page);
  const rows = map.groups.map((row) => {
    const at = groupPosition(map, row);
    const f = foes.find((x) => x.id === row.id);
    return { id: row.id, off: f ? round(Math.max(Math.abs(f.x - at.x), Math.abs(f.y - at.y)) / map.tile) : null, visible: f?.visible ?? false, packed: f?.packed ?? false, art: f?.art ?? '' };
  });
  api.report('U5g_12_groups_on_tiles', map.groups.length === 12 && rows.every((r) => r.off !== null && r.off <= 0.5 && r.visible), { groups: rows.map((r) => `${r.id}:${r.off}${r.packed ? ' (pack picture)' : ''} ${r.art}`), worstTiles: Math.max(...rows.map((r) => r.off ?? 99)) });
}

/** B7 2: the sleeping group has its mark; the elite shows its tag and its class's name close by. */
async function marks(api: FoeApi, page: Page) {
  const { map } = api.deep;
  const near = async (id: string) => {
    const row = map.groups.find((g) => g.id === id)!;
    const at = groupPosition(map, row);
    const stand = standNear(map, { x: at.x - map.tile * 2.5, y: at.y });
    await placeAt(page, stand);
    await page.waitForTimeout(1500);
    return { f: (await objects(page)).foes.find((x) => x.id === id), d: Math.hypot(stand.x - at.x, stand.y - at.y) / map.tile };
  };
  const sleep = await near('g_f2_sleep');
  await api.picture(page, 'u5g_sleep');
  api.report('U5g_sleep_mark', !!sleep.f?.zzz && sleep.f.visible, { zzz: sleep.f?.zzz, tilesAway: round(sleep.d), art: sleep.f?.art, packed: sleep.f?.packed });
  const elite = await near('g_f2_elite');
  await api.picture(page, 'u5g_elite');
  api.report('U5g_elite_label', !!elite.f?.label && elite.f.title !== null && elite.d < AB.explore.foeInfo, { label: elite.f?.label, title: elite.f?.title, tilesAway: round(elite.d), art: elite.f?.art, packed: elite.f?.packed });
}

/** B7 4: standing within 2 tiles of an unopened chest the glint's alpha goes above 0 (the largest of 1.2 s is printed); far away it is 0. */
async function hint(api: FoeApi, page: Page) {
  const { map } = api.deep;
  const opened = new Set((JSON.parse(readFileSync(api.env.save, 'utf8')) as { areas: { sobi_adventure: { openedChests: string[] } } }).areas.sobi_adventure.openedChests);
  const chest = map.chests.find((c) => !opened.has(c.id) && c.id === 'chest_f2_hidden') ?? map.chests.find((c) => !opened.has(c.id))!;
  const centre = tileCenter(map, chest.x, chest.y);
  const stand = standNear(map, { x: centre.x, y: centre.y + map.tile * 1.2 });
  const tiles = Math.hypot(stand.x - centre.x, stand.y - centre.y) / map.tile;
  const peak = async (p: { x: number; y: number }) => {
    await placeAt(page, p);
    let top = 0;
    for (let i = 0; i < 20; i += 1) {
      await page.waitForTimeout(60);
      top = Math.max(top, (await objects(page)).hints.find((h) => h.id === chest.id)?.alpha ?? 0);
    }
    return top;
  };
  const close = await peak(stand);
  await api.picture(page, 'u5g_chest_hint');
  const far = await peak(tileCenter(map, map.spawn.x, map.spawn.y));
  api.report('U5g_chest_hint', tiles <= 2 && close > 0 && far === 0, { chest: chest.id, tilesAway: round(tiles), alphaNear: round(close), alphaFar: far });
}

/** B7 1 + 3: touching a group and pressing the interact key starts its battle (the same group id as the classic map); once won it is gone. */
async function engage(api: FoeApi) {
  const g = api.deep.map.groups.find((q) => q.id === 'g_f2_a')!;
  await api.closeSession();
  const page = await api.page({ x: g.x + 4, y: g.y }, 'left');
  const errors = api.env.errors.length;
  const before = await objects(page);
  await page.keyboard.down('KeyA');
  const prompt = page.locator('.adventure-explore__prompt', { hasText: 'Giao chiến' });
  let prompted = false;
  for (let i = 0; i < 60 && !prompted; i += 1) {
    await page.waitForTimeout(100);
    prompted = await here(prompt);
  }
  await page.keyboard.up('KeyA');
  if (prompted) await page.keyboard.press('Space');
  let fighting: string | null = null;
  for (let i = 0; i < 40 && fighting === null; i += 1) {
    await page.waitForTimeout(100);
    fighting = run(api.env).fighting ?? null;
  }
  await page.getByRole('button', { name: 'Tự động' }).first().click({ timeout: 4000 }).catch(() => undefined);
  for (let i = 0; i < 40 && !(await here(page.locator('.adventure-explore'))); i += 1) {
    const ok = page.getByRole('button', { name: /Nhận thưởng|Tiếp tục|Đóng/ }).first();
    if (await here(ok)) await ok.click().catch(() => undefined);
    await page.waitForTimeout(1500);
  }
  await api.ready(page);
  await page.waitForTimeout(2500);
  const after = await objects(page);
  await api.picture(page, 'u5g_after_battle');
  const key = groupKey(api.deep.map.id, 'g_f2_a');
  const won = run(api.env).defeated;
  const gone = after.foes.find((f) => f.id === 'g_f2_a');
  const others = after.foes.filter((f) => f.id !== 'g_f2_a' && f.visible).length;
  api.report('U5g_engage_and_gone', prompted && (fighting === key || won.includes(key)) && won.length === 1 && gone?.visible === false && others === before.foes.length - 1 && api.env.errors.length === errors, { prompted, fighting, defeated: won, expectedKey: key, groupVisibleAfter: gone?.visible, othersVisible: others, newPageErrors: api.env.errors.length - errors });
}

export async function foeStep(api: FoeApi) {
  const page = await api.page();
  await api.hud(page, false);
  await onTheirTiles(api, page);
  await marks(api, page);
  await hint(api, page);
  await api.hud(page, true);
  await engage(api);
}
