import { _electron as electron, type Page } from '@playwright/test';
import { cpSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { passFilms } from '../lib/passFilms';
const [exe, save, mode, minutes] = [process.argv[2]!, process.argv[3]!, process.argv[4]!, Number(process.argv[5])];
const S = 'C:/Users/Admin/AppData/Local/Temp/claude/s/293513757068/scratchpad/shots';
const data = mkdtempSync(join(tmpdir(), 'sobi-long-'));
mkdirSync(join(data, 'SobiWorld', 'saves'), { recursive: true });
cpSync(save, join(data, 'SobiWorld', 'saves', 'save.json'));
const env = { ...process.env, SOBIWORLD_APPDATA: data } as Record<string, string>;
delete env.UNIN_USER_DATA; delete env.UNIN_DEV_URL;
const app = await electron.launch({ executablePath: exe, env });
const bad: string[] = [];
const t0 = Date.now(), page: Page = await app.firstWindow();
page.on('pageerror', (e) => bad.push(e.message)); page.on('crash', () => bad.push('CRASH'));
page.on('console', (m) => m.type() === 'error' && bad.push(m.text().slice(0, 160)));
await passFilms(page);
await page.locator('.plazabar__dock').waitFor({ timeout: 60_000 });
console.log('plaza ready after', ((Date.now() - t0) / 1000).toFixed(1), 's');
const fps = () => page.evaluate(`new Promise((r) => { let n = 0, worst = 0, last = performance.now(); const s = last; const f = (t) => { n++; worst = Math.max(worst, t - last); last = t; t - s < 3000 ? requestAnimationFrame(f) : r(Math.round(n / ((t - s) / 1000)) + ' fps, worst ' + Math.round(worst) + ' ms'); }; requestAnimationFrame(f); })`);
const look = async (name: string) => {
  const m = await app.evaluate(({ app: a }) => a.getAppMetrics().map((p) => [p.type, Math.round(p.memory.workingSetSize / 1024), Math.round((p.memory.privateBytes ?? 0) / 1024)]));
  const total = m.reduce((s, p) => s + Number(p[2]), 0);
  console.log(((Date.now() - t0) / 60000).toFixed(1), 'min', name, 'total', total, 'MB |', m.filter((p) => p[0] === 'Tab' || p[0] === 'GPU').map((p) => `${p[0]} ${p[2]}`).join(' '), '|', await fps());
};
const click = (text: string) => page.locator('button:visible', { hasText: text }).first().click({ timeout: 6000 }).catch((e: Error) => bad.push(`${text}: ${e.message.slice(0, 80)}`));
await page.waitForTimeout(6000); await look('plaza');
await page.screenshot({ path: `${S}/long_${mode}_0.jpg`, type: 'jpeg' });
let round = 0;
if (mode === 'tour') {
  while (Date.now() - t0 < minutes * 60_000 && !bad.includes('CRASH')) {
    round++;
    for (const a of ['Farm', 'Garden', 'Cloud', 'Aquarium', 'Adventure']) {
      await page.locator(`.plazabar__area--${a.toLowerCase()}`).click({ timeout: 6000 }).catch((e: Error) => bad.push(a + e.message.slice(0, 80)));
      await page.waitForTimeout(3500);
      if (round === 1) { await look(a); await page.screenshot({ path: `${S}/long_${a}.jpg`, type: 'jpeg' }); }
      await click('Ra Sảnh'); await page.waitForTimeout(1500);
    }
    await look(`plaza, round ${round}`);
  }
} else {
  await page.locator('.plazabar__area--adventure').click(); await page.waitForTimeout(5000);
  while (Date.now() - t0 < minutes * 60_000 && !bad.includes('CRASH')) {
    round++;
    for (const k of ['KeyA', 'KeyS', 'KeyD', 'KeyW']) { await page.keyboard.down(k); await page.waitForTimeout(2500); await page.keyboard.up(k); const go = page.locator('button:visible', { hasText: 'Tiếp tục' }); if (await go.count()) await go.first().click().catch(() => {}); }
    await look(`map, round ${round}`); await page.screenshot({ path: `${S}/long_map${round % 6}.jpg`, type: 'jpeg' });
  }
}
await app.close();
const kept = JSON.parse(readFileSync(join(data, 'SobiWorld', 'saves', 'save.json'), 'utf8'));
console.log('rounds', round, '| save version', kept.schemaVersion, 'coins kept', kept.wallet?.sobiCoin ?? JSON.stringify(kept.wallet).slice(0, 80), '| problems', JSON.stringify([...new Set(bad)].slice(0, 8)));
