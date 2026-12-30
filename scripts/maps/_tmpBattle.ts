import { join } from 'node:path';
import { openBrowser } from '../anim-review/lib/session';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { openGame, teleport, type Env } from './gameForestSteps';
import { prepareSave } from './map2dPilotKit';
const S = process.argv[2]!; const id = process.argv[3]!;
const { browser } = await openBrowser(true);
const env: Env = { browser, base: 'http://localhost:5201/?dev', view: 'painted', out: S, save: join(S, 'm1', 'saves', 'save.json'), errors: [], steps: [], loadMs: 60000 };
await prepareSave({ env });
const g = MAPS[id]!.groups.find((q) => q.kind === (process.argv[4] ?? 'pack')) ?? MAPS[id]!.groups[1]!; const f = g;
console.log(g.id, g.kind);
teleport(env, id, f.x + 4, f.y, 'left');
const { page } = await openGame(env);
const urls: string[] = []; page.on('response', (r) => /bg_battle/.test(r.url()) && urls.push(r.url().split('/').pop()!));
await page.screenshot({ path: `${S}/shots/b0.png` });
await page.keyboard.down('KeyA'); let ok = false;
for (let i = 0; i < 60 && !ok; i++) { await page.waitForTimeout(100); ok = await page.locator('.adventure-explore__prompt', { hasText: 'Giao chiến' }).first().isVisible().catch(() => false); }
await page.keyboard.up('KeyA'); console.log('prompt', ok); await page.keyboard.press('Space', { delay: 60 });
for (const i of [1, 2, 3, 4]) { await page.screenshot({ path: `${S}/shots/b${i}.png` }); await page.waitForTimeout(i < 3 ? 250 : 2000); }
console.log('late', urls, env.errors.slice(0, 5));
await browser.close();
