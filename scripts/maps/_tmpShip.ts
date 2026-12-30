import type { Page } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { openBrowser } from '../anim-review/lib/session';
const S = 'C:/Users/Admin/AppData/Local/Temp/claude/s/293513757068/scratchpad', root = join(S, 'pack', 'dist'), O = join(S, 'look');
const M: Record<string, string> = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2' };
const csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'";
const missing = new Set<string>();
const srv = createServer((q, r) => { const p = normalize(decodeURIComponent(new URL(q.url!, 'http://x').pathname)); const f = join(root, p === '\\' || p === '/' ? 'index.html' : p);
  readFile(f).then((b) => { r.writeHead(200, { 'content-type': M[extname(f)] ?? 'application/octet-stream', 'content-security-policy': csp }); r.end(b); }, () => { missing.add(p); r.writeHead(404); r.end(); }); }).listen(5230, '127.0.0.1');
const { browser } = await openBrowser(true); const bad = new Set<string>();
type Shown = Page & { shot: (n: string) => Promise<unknown> };
const run = async (name: string, save: string | null, steps: (p: Shown) => Promise<void>) => {
  const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 } })).newPage();
  page.on('pageerror', (e) => bad.add(`${name}: ${e.message}`)); page.on('console', (m) => m.type() === 'error' && bad.add(`${name}: ${m.text().slice(0, 200)}`));
  await page.addInitScript(`(() => { const no = async () => undefined; let s = ${save ? JSON.stringify(save) : 'null'}; window.__w = 0; window.unin = { save: { load: async () => s ? [{ source: 'save', json: s }] : [], write: async (j) => { s = j; window.__w++; }, markCorrupt: async (x) => { console.error('CORRUPT ' + x); }, listBackups: async () => [], restoreBackup: no, backupBeforeReset: no, backupBeforeMigration: no, backupBeforeSliceRepair: no, exportTo: async () => true, importFrom: async () => null, openFolder: no, savePhoto: async () => true, onExternalChange() {} }, settings: { load: async () => null, write: no }, app: { version: '1.1.0', logError(w, m) { console.error(w + ' ' + m); }, onFlushRequest() {} } }; })()`);
  await page.goto('http://127.0.0.1:5230/'); const shot = (n: string) => page.screenshot({ path: `${O}/ship_${name}_${n}.jpg`, type: 'jpeg', quality: 80 });
  try { await steps(Object.assign(page, { shot })); } catch (e) { bad.add(`${name} STEP ${(e as Error).message.slice(0, 200)}`); await shot('fail'); }
  console.log(name, 'writes', await page.evaluate('window.__w')); await page.context().close();
};
await run('new', null, async (p) => { await p.waitForTimeout(9000); await p.shot('a'); await p.keyboard.press('Escape'); await p.waitForTimeout(3500); await p.shot('b'); });
await run('owner', readFileSync(join(S, 'owner', 'save.json'), 'utf8'), async (p) => {
  await p.locator('.plazabar__dock').waitFor({ timeout: 60000 }); await p.waitForTimeout(4000); await p.shot('lobby'); console.log('film?', await p.locator('.story-film, [class*=film-player]').count());
  await p.keyboard.press('Escape'); await p.waitForTimeout(600); if (await p.locator('.c-window').count()) { await p.keyboard.press('Escape'); await p.waitForTimeout(600); }
  for (const a of ['farm', 'garden', 'cloud', 'aquarium']) { await p.locator(`.plazabar__area--${a}`).click(); await p.waitForTimeout(3800); await p.shot(a); await p.locator('button:visible', { hasText: 'Ra Sảnh' }).first().click(); await p.waitForTimeout(1500); }
  await p.locator('.plazabar__area--adventure').click(); await p.waitForTimeout(7000); await p.shot('adv');
  const hit = p.locator('button:visible', { hasText: 'Đánh thường' }).first(); if (await hit.count()) { await hit.click(); await p.waitForTimeout(500); await p.shot('aim'); await p.locator('.is-aimable').last().click({ force: true }); for (let i = 0; i < 5; i++) { await p.waitForTimeout(350); await p.shot(`hit${i}`); } } });
console.log('BAD', [...bad]); console.log('404', [...missing]); await browser.close(); srv.close();
