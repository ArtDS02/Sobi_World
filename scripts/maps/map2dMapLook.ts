// `npx tsx scripts/maps/map2dMapLook.ts --base "http://localhost:5181/?dev&m2d" --userData <dir of the dev server> --out <dir>`
// plays maps drawn by the layered 2D map in the real game (`--maps a,b`, Bìa Rừng by default): the pack is the one drawn (not
// the classic fallback), every object of the map has its picture, the party walks, and the frame rate standing and walking at
// each place. A picture of each place and of the whole map goes to --out. It only edits the throw-away save of the folder given.
// `--review` opens each map in the review world (all maps, its save lives in memory: no --userData needed).
// `--noFps` leaves the frame rate out: several runs at once would disturb it.
import { REVIEW } from './reviewFlag';
import { closeTips } from './map2dFxTips';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tileCenter } from '../../src/areas/adventure/logic/maps';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { openBrowser } from '../anim-review/lib/session';
import { openGame, shot, teleport, type Env } from './gameForestSteps';
import { gameState, overview, placeAt, standNear } from './map2dDeepKit';
import { assertTestSave, hold, prepareSave, rate, START_MAP, waitInPage } from './map2dPilotKit';

const arg = (name: string) => process.argv[process.argv.indexOf(`--${name}`) + 1]!;
const [BASE, USER, OUT] = [arg('base'), arg('userData'), arg('out')];
const MAP_IDS = process.argv.includes('--maps') ? arg('maps').split(',') : [START_MAP];
const FPS = !process.argv.includes('--noFps');
const EDGE_PLACES: Record<string, [number, number]> = { vao: [3, 18], suoi: [12, 23], cau: [27, 17], bac: [38, 5], soi: [48, 9], ho: [33, 26], dong: [57, 20], 'khu-an': [55, 25], 'ruong-go': [18, 31] };

type Report = (step: string, pass: boolean, detail: unknown) => void;

/** Places to look at: hand-picked for Bìa Rừng, the way in and the chests elsewhere. */
function placesOf(id: string): Record<string, [number, number]> {
  if (id === START_MAP) return EDGE_PLACES;
  const map = MAPS[id]!;
  const chests = map.chests.slice(0, 2).map((c): [string, [number, number]] => [c.id, [c.x, c.y]]);
  return { vao: [map.spawn.x, map.spawn.y], ...Object.fromEntries(chests) };
}

/** The review world opens straight into the map and never touches a save. */
async function openReview(env: Env, id: string) {
  const context = await env.browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on('pageerror', (e) => env.errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && env.errors.push(`console: ${m.text()}`));
  await page.goto(`${env.base}&adventureReview=${id}`, { timeout: env.loadMs });
  await page.locator('.adventure-explore').first().waitFor({ timeout: env.loadMs });
  return { page, context };
}

async function look(env: Env, id: string, report: Report) {
  const map = MAPS[id]!;
  if (!REVIEW) teleport(env, id, map.spawn.x, map.spawn.y, 'right');
  const { page, context } = REVIEW ? await openReview(env, id) : await openGame(env);
  page.on('console', (m) => m.type() === 'warning' && console.log('warn', m.text().slice(0, 300)));
  const drawn = await waitInPage(page, 'window.map2dGame && window.map2dGame.state().active', 60_000);
  report('drawn_by_the_pack', drawn !== null, { ms: drawn });
  if (drawn !== null) {
    await page.waitForTimeout(3000);
    await closeTips(page);
    const things = (await page.evaluate('window.map2dGame.things()')) as { id: string; state: string }[];
    const missing = [...map.chests, ...map.exits, ...map.gates].map((o) => o.id).filter((o) => !things.some((t) => t.id === o));
    report('objects', missing.length === 0, { missing, drawn: things.length });
    for (const [name, [x, y]] of Object.entries(placesOf(id))) {
      await placeAt(page, standNear(map, tileCenter(map, x, y)), 'right');
      await page.waitForTimeout(900);
      await shot(env, page, `${id}_${name}`);
      if (!FPS) continue;
      const still = await rate(page, 1500);
      const [walking] = await Promise.all([rate(page, 1200), hold(page, ['KeyA'], 600).then(() => hold(page, ['KeyD'], 600))]);
      report(`fps_${name}`, still.fps >= 55 && walking.fps >= 55, { still: still.fps, walking: walking.fps, worstMs: Math.max(still.worstMs, walking.worstMs) });
    }
    await placeAt(page, tileCenter(map, map.spawn.x, map.spawn.y), 'right');
    await overview(page, true);
    await page.waitForTimeout(800);
    await shot(env, page, `${id}_toan-canh`);
    report('state', true, await gameState(page));
  }
  report('no_page_errors', env.errors.length === 0, env.errors.splice(0).slice(0, 5));
  await context.close();
}

async function main() {
  if (!REVIEW) await assertTestSave(BASE, USER);
  mkdirSync(OUT, { recursive: true });
  const { browser, gpu } = await openBrowser(true);
  const env: Env = { browser, base: BASE, view: 'm2d', out: OUT, save: REVIEW ? '' : join(USER, 'saves', 'save.json'), errors: [], steps: [], loadMs: 90_000 };
  let bad = 0;
  console.log(`gpu ${gpu}`);
  try {
    if (!REVIEW) await prepareSave({ env });
    for (const id of MAP_IDS) {
      const report: Report = (step, pass, detail) => {
        bad += pass ? 0 : 1;
        console.log(`${pass ? 'PASS' : 'FAIL'} ${id} ${step} ${JSON.stringify(detail)}`);
      };
      await look(env, id, report).catch((e: unknown) => report('look', false, String(e).slice(0, 300)));
    }
  } finally {
    await browser.close();
  }
  if (bad) process.exitCode = 1;
}

void main();
