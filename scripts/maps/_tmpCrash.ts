import { join } from 'node:path';
import { openBrowser } from '../anim-review/lib/session';
import { openGame, teleport, type Env } from './gameForestSteps';
import { hold, prepareSave } from './map2dPilotKit';
const [S, view, walk] = [process.argv[2]!, process.argv[3]!, process.argv[4] === 'walk'];
const { browser } = await openBrowser(true);
const env: Env = { browser, base: 'http://localhost:5202/?dev', view, out: S, save: join(S, 'm2', 'saves', 'save.json'), errors: [], steps: [], loadMs: 40000 };
await prepareSave({ env });
teleport(env, 'map_forest_edge', 36, 2, 'up');
const { page } = await openGame(env);
const t0 = Date.now();
let dead = false;
page.on('crash', () => { dead = true; console.log(view, walk, 'CRASH at', Date.now() - t0); });
const cdp = await page.context().newCDPSession(page);
await cdp.send('Performance.enable');
const mem = async (n: string) => {
  const m = await Promise.race([cdp.send('Performance.getMetrics'), new Promise<null>((r) => setTimeout(() => r(null), 1500))]).catch(() => null);
  const g = (k: string) => m?.metrics.find((x) => x.name === k)?.value ?? -1;
  console.log(view, walk, n, Date.now() - t0, 'heapMB', Math.round(g('JSHeapUsedSize') / 1e6), 'nodes', g('Nodes'), 'listeners', g('JSEventListeners'));
};
await page.waitForTimeout(3000); await mem('map');
if (walk) { await hold(page, ['KeyW'], 1500); await page.waitForTimeout(2500); await mem('exit'); }
await page.mouse.click(1350, 207); await page.waitForTimeout(700);
await page.locator('button:visible', { hasText: 'Cài đặt' }).first().click({ timeout: 4000 }).catch((e: Error) => console.log('noclick', e.message.slice(0, 80)));
for (let i = 0; i < 14 && !dead; i++) { await page.waitForTimeout(2500).catch(() => undefined); await mem('settings' + i); }
if (!dead) console.log('has mapView', await page.locator('[data-setting="mapView"]').count());
if (!dead) await page.screenshot({ path: join(S, 'shots', `set_${view}.png`) });
console.log('errors', env.errors.slice(0, 3)); await browser.close();
