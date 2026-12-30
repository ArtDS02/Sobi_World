import { execFileSync } from 'node:child_process';
import { openBrowser } from '../anim-review/lib/session';
const [url, tag, areas] = [process.argv[2]!, process.argv[3]!, (process.argv[4] ?? '').split(',').filter(Boolean)];
const S = 'C:/Users/Admin/AppData/Local/Temp/claude/s/293513757068/scratchpad/shots';
const { browser } = await openBrowser(true);
const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
const cdp = await browser.newBrowserCDPSession();
const bad: string[] = []; let n = 0;
page.on('response', async (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); if (/\.(png|webp)/.test(r.url())) n++; });
page.on('pageerror', (e) => bad.push(`page: ${e.message}`));
page.on('console', (m) => (m.type() === 'error' || /fallback/.test(m.text())) && bad.push(m.text().slice(0, 160)));
const look = async (name: string) => {
  const { processInfo } = await cdp.send('SystemInfo.getProcessInfo');
  const out = execFileSync('powershell', ['-NoProfile', '-Command', `Get-Process -Id ${processInfo.map((p) => p.id).join(',')} -ErrorAction SilentlyContinue | % { "$($_.Id)=$([int]($_.PrivateMemorySize64/1MB))" }`]).toString().trim().split(/\s+/);
  const by = Object.fromEntries(out.map((l) => l.split('=')));
  await page.screenshot({ path: `${S}/tour_${tag}_${name}.jpg`, type: 'jpeg', quality: 80 });
  console.log(tag, name, processInfo.filter((p) => p.type === 'renderer' || p.type === 'GPU').map((p) => `${p.type}:${by[p.id]}`).join(' '), 'pictures', n);
};
await page.goto(url); await (await import('../lib/passFilms')).passFilms(page); await page.waitForTimeout(11000);


await look('plaza');
for (const a of areas) {
  await page.locator('button:visible', { hasText: `Sobi ${a}` }).first().click({ timeout: 4000 }).catch((e: Error) => bad.push(a + ' ' + e.message.slice(0, 200)));
  for (const t of [1, 2, 3]) { await page.waitForTimeout(250); await page.screenshot({ path: `${S}/early_${a}${t}.jpg`, type: 'jpeg' }); }
  await page.waitForTimeout(2500); await look(a);
  await page.locator('button:visible', { hasText: 'Ra Sảnh' }).first().click({ timeout: 3000 }).catch((e: Error) => bad.push('home ' + e.message.slice(0, 90))); await page.waitForTimeout(1800);
}
console.log('problems', JSON.stringify([...new Set(bad)].slice(0, 8)));
await browser.close();
