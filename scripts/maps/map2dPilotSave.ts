// The checks of map2dPilot.ts that the pilot leaves the real game alone (design map-2d U3 §C2–C9): the save file and
// localStorage before and after, the real chest next to the party, leftover textures, the build without the flag and a
// broken pack.
import { chestSpots, closeWindows, diff, diffCell, here, openGame, readRun, sleep, teleport, waitRun, type Session } from './gameForestSteps';
import { call, hold, mapOf, openPilot, picture, round, START_MAP, state, storage, waitInPage, type Ctx } from './map2dPilotKit';

const where = (ctx: Ctx) => {
  const r = readRun(ctx.env);
  return { mapId: r.mapId, x: r.x, y: r.y };
};
const same = (a: object, b: object) => JSON.stringify(a) === JSON.stringify(b);

/** The walk's HUD is hidden while the pilot is open, H brings it back, and every way of closing leaves it as it was. */
export async function hudChecks(ctx: Ctx) {
  const { env, report } = ctx;
  const session = await openGame(env);
  const { page } = session;
  const seen = () =>
    page.evaluate(
      `(() => { const of = (sel) => [...document.querySelectorAll(sel)].map((e) => getComputedStyle(e).visibility); return { walkHud: of('.adventure-ui .a-hud__pills, .adventure-ui .adventure-explore__top'), nav: of('.adventure-ui .adventure-explore__buttons'), styles: document.querySelectorAll('style[data-map2d-hud]').length }; })()`,
    ) as Promise<{ walkHud: string[]; nav: string[]; styles: number }>;
  const all = (list: string[], value: string) => list.length > 0 && list.every((v) => v === value);
  const hidden = (v: { walkHud: string[]; nav: string[]; styles: number }) => all(v.walkHud, 'hidden') && all(v.nav, 'visible') && v.styles === 1;
  const shown = (v: { walkHud: string[]; styles: number }) => all(v.walkHud, 'visible') && v.styles === 0;
  const storageBefore = await storage(page);
  const steps: Record<string, boolean> = { shownBefore: shown(await seen()) };
  await openPilot(page);
  steps.hiddenWhenOpen = hidden(await seen());
  await page.keyboard.press('KeyH');
  await page.waitForTimeout(300);
  steps.hShowsIt = shown(await seen());
  await page.keyboard.press('KeyH');
  await page.waitForTimeout(300);
  steps.hHidesItAgain = hidden(await seen());
  await page.keyboard.press('F8');
  await page.waitForTimeout(800);
  steps.backAfterF8 = shown(await seen());
  await openPilot(page);
  await call(page, 'close()');
  await page.waitForTimeout(800);
  steps.backAfterHookClose = shown(await seen());
  await openPilot(page);
  steps.hiddenAgain = hidden(await seen());
  // Leaving the Area by the HUD's own button: the pilot closes by itself.
  await page.locator('.adventure-ui .adventure-explore__btn[aria-haspopup="menu"]').click();
  await page.locator('.adventure-ui .adventure-explore__menu-item.is-plaza').click();
  await page.waitForTimeout(2000);
  const left = await seen();
  steps.backAfterLeavingArea = !(await state(page)).open && left.styles === 0 && !(await here(page.locator('.app.is-adventure')));
  steps.localStorageUntouched = storageBefore === (await storage(page));
  report('HUD_hidden_and_restored', Object.values(steps).every(Boolean), steps);
  await session.context.close();
}

/** What differs between the browser and the Electron window in `saveChecks`. */
export interface SaveRunHost {
  open: () => Promise<Session>;
  /** The device settings as stored, as one string; `marker` must be in it (so an empty read never passes C5). */
  settings: (page: Session['page']) => Promise<string>;
  marker: string;
  /** Quits the game the way a player does (page or window closed) and says whether that close was seen. */
  quit: (session: Session) => Promise<{ ok: boolean; detail: Record<string, unknown> }>;
}

const browserRun = (ctx: Ctx): SaveRunHost => ({
  open: () => openGame(ctx.env),
  settings: storage,
  marker: 'sobiworld.settings',
  quit: async (session) => {
    await session.page.close({ runBeforeUnload: true });
    await sleep(1500);
    await session.context.close();
    return { ok: true, detail: {} };
  },
});

/** C2, C4, C5, C8 on one page, then C3 on the same page closed with the pilot open. */
export async function saveChecks(ctx: Ctx, host: SaveRunHost = browserRun(ctx)) {
  const { env, report } = ctx;
  const session: Session = await host.open();
  const { page } = session;
  // A real walk first, so the position to keep is one the game itself saved a moment ago.
  await hold(page, ['KeyD'], 600);
  await page.waitForTimeout(3500);
  const before = where(ctx);
  const storageBefore = await host.settings(page);
  const mapBefore = await picture(ctx, page, 'p0_before_open');

  const opened = await openPilot(page);
  await hold(page, ['KeyD'], 1500);
  await hold(page, ['KeyW'], 1500);
  await hold(page, ['KeyD', 'KeyS'], 2000);
  const walked = await state(page);
  await page.waitForTimeout(2000);
  await page.waitForTimeout(3500);
  const during = where(ctx);
  const moved = Math.round(Math.hypot(walked.x - opened.x, walked.y - opened.y));
  report('C2_save_while_walking', opened.ready && moved > 50 && same(before, during), { before, during, pilotMovedPx: moved });

  await page.keyboard.press('F8');
  await page.waitForTimeout(2500);
  const closed = await state(page);
  report('C8_textures_after_close', !closed.open && closed.m2dTextures === 0 && opened.m2dTextures > 0, { openTextures: opened.m2dTextures, afterClose: closed.m2dTextures });
  const after = await picture(ctx, page, 'p8_after_close');
  const storageAfter = await host.settings(page);
  report('C5_local_storage', storageBefore === storageAfter && storageBefore.includes(host.marker), { bytes: storageBefore.length, identical: storageBefore === storageAfter });
  await openGame(env, session);
  await page.waitForTimeout(2000);
  const reloaded = where(ctx);
  report('C4_close_then_reload', same(before, reloaded), { before, reloaded, mapPictureDiffCellAfterClose: round(diffCell(mapBefore, after)) });

  const counts: number[] = [];
  const errorsBefore = env.errors.length;
  for (let i = 0; i < 3; i += 1) {
    const s = await openPilot(page);
    await page.keyboard.press('F8');
    await page.waitForTimeout(800);
    counts.push(s.ready ? (await state(page)).m2dTextures : -1);
  }
  report('C8_open_close_3x', counts.every((n) => n === 0) && env.errors.length === errorsBefore, { texturesAfterEach: counts, newErrors: env.errors.length - errorsBefore });

  await page.waitForTimeout(3500);
  const beforeQuit = where(ctx);
  const quit = await openPilot(page);
  await hold(page, ['KeyD'], 1500);
  const far = await state(page);
  const closing = await host.quit(session);
  const afterQuit = where(ctx);
  report('C3_close_page_with_pilot_open', closing.ok && quit.ready && Math.abs(far.x - quit.x) > 30 && same(beforeQuit, afterQuit), { before: beforeQuit, afterQuit, pilotMovedPx: Math.round(Math.abs(far.x - quit.x)), ...closing.detail });
}

/** Opens the game beside a chest of the map, on the first spot where the game's own hint offers to use it. */
async function standByChest({ env }: Ctx): Promise<{ session: Session; chest: { id: string }; prompt: string } | null> {
  const map = mapOf(START_MAP);
  for (const chest of chestSpots([map], START_MAP, readRun(env), readRun(env).chests)) {
    for (const spot of chest.spots) {
      await sleep(1500); // let the closing page's last autosave land before the save file is edited
      teleport(env, START_MAP, spot.x, spot.y, spot.y > map.chests.find((c) => c.id === chest.id)!.y ? 'up' : 'down');
      const session = await openGame(env);
      const hint = session.page.locator('.adventure-explore__prompt:not(.is-off)').first();
      if (await here(hint)) return { session, chest, prompt: (await hint.textContent()) ?? '' };
      await session.context.close();
    }
  }
  return null;
}

/** C7: next to a real chest, Space in the pilot opens nothing; the same key after closing opens it (the spot was in reach). */
export async function chestCheck(ctx: Ctx) {
  const { env, report } = ctx;
  const found = await standByChest(ctx);
  if (!found) {
    report('C7_space_next_to_real_chest', false, { reason: 'no spot where the game offers a chest' });
    return;
  }
  const { session, chest, prompt } = found;
  const { page } = session;
  const before = readRun(env).chests;
  const opened = await openPilot(page);
  for (const key of ['Space', 'KeyE', 'Space']) {
    await page.keyboard.press(key);
    await page.waitForTimeout(700);
  }
  await page.waitForTimeout(3000);
  const during = readRun(env).chests;
  await page.keyboard.press('F8');
  await page.waitForTimeout(1500);
  await page.keyboard.press('Space');
  const control = await waitRun(env, (r) => r.chests.includes(chest.id), 8000);
  await closeWindows(page);
  report('C7_space_next_to_real_chest', opened.ready && same(before, during) && control.chests.includes(chest.id), { chest: chest.id, prompt, openedBefore: before, openedInPilot: during, openedBySpaceAfterClose: control.chests });
  await session.context.close();
}

/**
 * C6: without the flag there is no hook and F8 changes nothing. Requests are watched from before the game loads. The
 * classic map moves by itself (water, groups), so the noise is the biggest change between consecutive pictures taken
 * the same 1.5 s apart.
 */
export async function noFlagCheck(ctx: Ctx) {
  const { env, report } = ctx;
  const context = await env.browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  await context.addInitScript(`localStorage.setItem('sobiworld.settings', JSON.stringify({ mapView: '${env.view}' }));`);
  const page = await context.newPage();
  page.on('pageerror', (e) => env.errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') env.errors.push(`console: ${m.text()}`);
  });
  const asked: string[] = [];
  let requests = 0;
  page.on('request', (r) => {
    requests += 1;
    if (/devMap2d|map2d\/(pilotScene|packView)|scene\.json/.test(r.url())) asked.push(r.url());
  });
  const session = await openGame(env, { context, page });
  await page.waitForTimeout(2000);
  const hook = await page.evaluate('typeof window.map2dPilot');
  const shots: Buffer[] = [];
  for (let i = 1; i <= 6; i += 1) {
    shots.push(await picture(ctx, page, `n${i}_before_f8`));
    await page.waitForTimeout(1500);
  }
  await page.keyboard.press('F8');
  await page.waitForTimeout(1500);
  const after = await picture(ctx, page, 'n7_after_f8');
  const whole = { x: 0, y: 0, w: 1600, h: 900 };
  const pairs = shots.slice(1).map((s, i) => round(diffCell(shots[i]!, s)));
  const means = shots.slice(1).map((s, i) => round(diff(shots[i]!, s, whole), 4));
  const noise = Math.max(...pairs);
  const change = diffCell(shots.at(-1)!, after);
  // The map breathes in two phases, so the frame after F8 is set against the nearest of the frames before it.
  const toEach = shots.map((b) => round(diff(b, after, whole), 4));
  const nearest = Math.min(...toEach);
  report('C6_no_flag', hook === 'undefined' && requests > 0 && asked.length === 0 && change <= noise + 0.01 && nearest <= Math.max(...means), { hook, requestsSeen: requests, pilotFilesAsked: asked, diffCell: round(change), noisePairs: pairs, limit: round(noise + 0.01), meanDiffToNearestBefore: nearest, meanDiffToEachBefore: toEach, meanNoisePairs: means });
  await session.context.close();
}

/** C9: a pack that is not there says why, the pilot stays shut and the game walks on. */
export async function badPackCheck(ctx: Ctx) {
  const { env, report } = ctx;
  const session = await openGame(env);
  const { page } = session;
  await page.waitForTimeout(3500);
  const before = readRun(env);
  await page.keyboard.press('F8');
  await waitInPage(page, 'window.map2dPilot.state().packError !== ""', 20_000);
  await page.waitForTimeout(1000);
  const s = await state(page);
  await picture(ctx, page, 'bad_pack');
  let after = before;
  for (const key of ['KeyD', 'KeyS', 'KeyA', 'KeyW']) {
    await hold(page, [key], 1200);
    after = await waitRun(env, (r) => r.x !== before.x || r.y !== before.y, 4000);
    if (after.x !== before.x || after.y !== before.y) break;
  }
  const walks = Math.hypot(after.x - before.x, after.y - before.y) > 2;
  report('C9_broken_pack', s.packError !== '' && !s.open && s.m2dTextures === 0 && walks, { packError: s.packError, open: s.open, m2dTextures: s.m2dTextures, gameWalks: walks, again: await call(page, 'state().open') });
  await session.context.close();
}
