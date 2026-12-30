import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { openBrowser } from '../anim-review/lib/session';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { openGame, teleport, type Env } from './gameForestSteps';
import { prepareSave } from './map2dPilotKit';
const S = process.argv[2]!; const view = process.argv[3]!;
const { browser } = await openBrowser(true);
const env: Env = { browser, base: 'http://localhost:5202/?dev', view, out: S, save: join(S, 'm2', 'saves', 'save.json'), errors: [], steps: [], loadMs: 60000 };
await prepareSave({ env });
const cdp = await browser.newBrowserCDPSession();
const mem = async (n: string) => {
  const { processInfo } = await cdp.send('SystemInfo.getProcessInfo');
  const out = execFileSync('powershell', ['-NoProfile', '-Command', `Get-Process -Id ${processInfo.map((p) => p.id).join(',')} -ErrorAction SilentlyContinue | % { "$($_.Id)=$([int]($_.PrivateMemorySize64/1MB))" }`]).toString().trim().split(/\s+/);
  const by = Object.fromEntries(out.map((l) => l.split('=')));
  console.log(view, n, processInfo.filter((p) => p.type === 'renderer' || p.type === 'GPU').map((p) => `${p.type}:${by[p.id]}MB`).join(' '));
};
const id = 'map_forest_edge';
teleport(env, id, MAPS[id]!.spawn.x, MAPS[id]!.spawn.y, 'right');
const { page } = await openGame(env);
page.on('crash', () => console.log('CRASH'));
await page.waitForTimeout(6000); await mem('in map');
if (view === 'painted') {
  // Walk between two maps by asking the gate for them, as an exit does.
  for (const k of [1, 2, 3]) {
    await page.mouse.click(1350, 207); await page.waitForTimeout(500);
    await page.locator('button:visible', { hasText: 'Cài đặt' }).first().click({ timeout: 4000 }).catch((e: Error) => console.log(e.message.slice(0, 60)));
    await page.waitForTimeout(1500); await mem('settings ' + k);
    if (k === 1) await page.screenshot({ path: join(S, 'shots', 'setting.png') });
    await page.keyboard.press('Escape'); await page.waitForTimeout(600); await page.keyboard.press('Escape'); await page.waitForTimeout(600);
  }
}
await browser.close();
