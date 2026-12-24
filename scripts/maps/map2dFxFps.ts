// `ANIM_GPU=high npx tsx scripts/maps/map2dFxFps.ts --review --base "http://localhost:<port>/?dev&m2d" --maps a,b`
// Frame rate at 1600×900 with the map's effects (at the way in, at the lit portal, over the water, by the boss), one map at
// a time and nothing else running; then the map is left and entered again: no `m2d:` texture may stay, and no page error.
import './reviewFlag';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { groupPosition, tileCenter } from '../../src/areas/adventure/logic/maps';
import { openBrowser } from '../anim-review/lib/session';
import { placeAt, standNear } from './map2dDeepKit';
import { adapter, rate, waitInPage } from './map2dPilotKit';

const arg = (name: string) => process.argv[process.argv.indexOf(`--${name}`) + 1]!;

interface Sample { dt: number; workMs: number; alphaMs: number; reads: number; heapMB: number }
/** The longest frames the game saw, with what its map code took of each. */
const slowest = (list: Sample[]) => [...list.slice(-240)].sort((a, b) => b.dt - a.dt).slice(0, 2).map((x) => ({ dai: Math.round(x.dt), maMap: Number(x.workMs.toFixed(1)), matNa: x.reads, heapMB: x.heapMB }));

async function main() {
  const BASE = arg('base');
  const { browser, gpu } = await openBrowser(true);
  let bad = 0;
  try {
    for (const id of arg('maps').split(',')) {
      const map = MAPS[id]!;
      const context = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(`${BASE}&adventureReview=${id}`, { timeout: 90_000 });
      await waitInPage(page, 'window.map2dGame && window.map2dGame.state().active', 60_000);
      await page.waitForTimeout(2500);
      await page.evaluate('window.map2dGame.force({ portalLit: true })');
      const things = (await page.evaluate('window.map2dGame.things()')) as { kind: string; x: number; y: number }[];
      const boss = map.groups.find((g) => g.kind === 'boss' || g.kind === 'elite');
      const places = {
        vao: tileCenter(map, map.spawn.x, map.spawn.y),
        cong: things.find((t) => t.kind === 'portal'),
        giua: { x: (map.cols * map.tile) / 2, y: (map.rows * map.tile) / 2 },
        trum: boss && { x: groupPosition(map, boss).x - 260, y: groupPosition(map, boss).y + 60 },
      };
      const rates: string[] = [];
      for (const [name, at] of Object.entries(places)) {
        if (!at) continue;
        await placeAt(page, standNear(map, at), 'right');
        // The first look at a place is measured too: whatever is still made on the way shows here.
        const first = await rate(page, 600);
        if (first.worstMs > 25) console.log(`  moi toi ${id} ${name} dai nhat ${first.worstMs}ms`, JSON.stringify(slowest((await page.evaluate('window.map2dGame.profile()')) as Sample[])));
        const r = await rate(page, 1500);
        if (r.fps < 60) bad += 1;
        // What the map's own code cost in the slow frames (the rest is the browser or the GPU).
        for (const [ms, long] of r.over25) console.log(`  cham ${id} ${name} +${ms}ms dai ${long}ms`, JSON.stringify(slowest(await page.evaluate('window.map2dGame.profile()') as Sample[])));
        rates.push(`${name}=${r.fps.toFixed(1)}fps(worst ${Math.round(r.worstMs)}ms, moi toi ${Math.round(first.worstMs)}ms)`);
      }
      const left = (await page.evaluate('window.map2dGame.reenter()')) as number;
      const back = await waitInPage(page, 'window.map2dGame.state().active', 30_000);
      await page.waitForTimeout(800);
      const again = (await page.evaluate('window.map2dGame.state().m2dTextures')) as number;
      const ok = left === 0 && back !== null && errors.length === 0;
      bad += ok ? 0 : 1;
      console.log(`${ok ? 'PASS' : 'FAIL'} ${id} ${rates.join(' ')} leftAfterLeave=${left} texturesAgain=${again} errors=${errors.length}`);
      console.log('adapter', JSON.stringify(await adapter(page)), gpu);
      await context.close();
    }
  } finally {
    await browser.close();
  }
  if (bad) process.exitCode = 1;
}

void main();
