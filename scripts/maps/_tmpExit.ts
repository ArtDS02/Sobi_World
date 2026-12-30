import { join } from 'node:path';
import { openBrowser } from '../anim-review/lib/session';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { tileCenter } from '../../src/areas/adventure/logic/maps';
import { openGame, teleport, type Env } from './gameForestSteps';
import { closeTips } from './map2dFxTips';
import { placeAt, standNear } from './map2dDeepKit';
import { hold, prepareSave, waitInPage } from './map2dPilotKit';
const S = process.argv[2]!;
const { browser } = await openBrowser(true);
const env: Env = { browser, base: 'http://localhost:5202/?dev', view: 'm2d', out: S, save: join(S, 'm2', 'saves', 'save.json'), errors: [], steps: [], loadMs: 60000 };
await prepareSave({ env });
const id = 'map_forest_edge';
teleport(env, id, 36, 3, 'up');
const { page } = await openGame(env);
const st = (p = page) => p.evaluate('(()=>{const s=window.map2dGame&&window.map2dGame.state();return s&&{active:s.active,map:s.mapId}})()');
await waitInPage(page, 'window.map2dGame && window.map2dGame.state().active', 30000);
await page.waitForTimeout(1500); await closeTips(page);
await placeAt(page, standNear(MAPS[id]!, tileCenter(MAPS[id]!, 36, 2)), 'up');
console.log('before', JSON.stringify(await st()));
await hold(page, ['KeyW'], 1500); await page.waitForTimeout(300);
for (let i = 0; i < 2; i++) { await page.waitForTimeout(500); console.log(i, JSON.stringify(await st())); }
await page.screenshot({ path: join(S, 'shots', 'exit.png') });
page.on('crash', () => console.log('CRASH', Date.now()));
const cdp = await page.context().newCDPSession(page);
await cdp.send('Performance.enable');
const nodes = async (n: string) => { await cdp.send('HeapProfiler.collectGarbage'); const m = (await cdp.send('Performance.getMetrics')).metrics; console.log(n, 'nodes', m.find((x) => x.name === 'Nodes')!.value, 'heapMB', Math.round(m.find((x) => x.name === 'JSHeapUsedSize')!.value / 1e6)); };
await nodes('map');
const settings = async () => {
  await page.mouse.click(1350, 207); await page.waitForTimeout(700);
  await page.locator('button:visible', { hasText: 'Cài đặt' }).first().click({ timeout: 4000 }); await page.waitForTimeout(700);
  await page.getByRole('button', { name: 'Cài đặt', exact: true }).last().click({ timeout: 4000 }); await page.waitForTimeout(900);
};
const pick = async (word: string, shot: string) => {
  await settings();
  const row = page.locator('[data-setting="mapView"]');
  if (!(await row.count())) { await page.screenshot({ path: join(S, 'shots', 'setting.png') }); throw new Error('no row'); }
  await row.scrollIntoViewIfNeeded({ timeout: 4000 }); await page.screenshot({ path: join(S, 'shots', 'setting.png') });
  await row.locator('button', { hasText: word }).click({ timeout: 4000 }); await page.waitForTimeout(500);
  for (let i = 0; i < 4 && (await page.locator('.app__popup .c-window, .app__dialogs .c-dialog').count()); i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(500); }
  await page.waitForTimeout(1800); console.log(word, JSON.stringify(await st()));
  await page.screenshot({ path: join(S, 'shots', shot + '.png') }); await nodes(word);
};
await pick('cổ điển', 'classic'); await pick('Mô hình', 'relief'); await pick('Tranh vẽ', 'painted');
console.log('errors', env.errors.slice(0, 4)); await browser.close();
