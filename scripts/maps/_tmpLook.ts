import { openBrowser } from '../anim-review/lib/session';
import { passFilms } from '../lib/passFilms';
const [url, job] = [process.argv[2]!, process.argv[3]!];
const O = 'C:/Users/Admin/AppData/Local/Temp/claude/s/293513757068/scratchpad/look';
const { browser } = await openBrowser(true);
const bad = new Set<string>();
const open = async (q: string, w = 1917, h = 1004) => {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  page.on('pageerror', (e) => bad.add(e.message)); page.on('console', (m) => m.type() === 'error' && bad.add(m.text().slice(0, 140)));
  await page.goto(`${url}?dev=1&${q}`); await passFilms(page);
  await page.addStyleTag({ content: '.c-devtools{display:none!important}' });
  await page.locator('.plazabar__dock').waitFor({ timeout: 90_000 }); await page.waitForTimeout(3500);
  return page;
};
type P = Awaited<ReturnType<typeof open>>;
const shot = (p: P, n: string) => p.screenshot({ path: `${O}/${n}.jpg`, type: 'jpeg', quality: 85 });
const go = async (p: P, a: string) => { await p.locator(`.plazabar__area--${a}`).click(); await p.waitForTimeout(3800); };
const home = async (p: P) => { await p.locator('button:visible', { hasText: 'Ra Sảnh' }).first().click({ timeout: 5000 }).catch((e: Error) => bad.add('home ' + e.message.slice(0, 80))); await p.waitForTimeout(1500); };
const areas = ['farm', 'garden', 'cloud', 'aquarium'];
if (job === 'sky') for (const [q, n] of [['season=spring&weather=sunny&phase=day', 'spring'], ['season=autumn&weather=rainy&phase=day', 'autumnrain'], ['season=winter&weather=snowy&phase=day', 'wintersnow'], ['season=summer&weather=sunny&phase=night', 'summernight'], ['season=summer&weather=foggy&phase=day', 'fog']] as const) {
  const p = await open(q); await shot(p, `plaza_${n}`);
  for (const a of areas) { await go(p, a); await shot(p, `${a}_${n}`); await home(p); }
  await p.context().close();
}
if (job === 'panels') {
  const p = await open('phase=day');
  for (const [i, n] of ['shop', 'market', 'orders', 'collection', 'films', 'breeder', 'tech', 'weather', 'festival', 'merchant', 'achievements', 'history', 'settings'].entries()) {
    await p.locator('.plazabar__btn', { hasText: 'Menu' }).click(); await p.waitForTimeout(300);
    await p.locator('.menu-screen__item').nth(i).click(); await p.waitForTimeout(1300); await shot(p, `panel_${n}`);
    await p.keyboard.press('Escape'); await p.waitForTimeout(500); if (await p.locator('.c-window').count()) { await p.keyboard.press('Escape'); await p.waitForTimeout(400); }
  }
  await p.locator('.plazabar__btn', { hasText: 'Vật phẩm' }).click(); await p.waitForTimeout(1200); await shot(p, 'panel_inventory');
}
if (job === 'sizes') for (const [w, h] of [[1280, 720], [2560, 1080], [1024, 768]] as const) {
  const p = await open('phase=day', w, h); await shot(p, `plaza_${w}`);
  for (const a of areas) { await go(p, a); await shot(p, `${a}_${w}`); await home(p); }
  await p.context().close();
}
if (job === 'motion') for (const [a, q] of [['farm', 'season=winter&weather=snowy&phase=day'], ['farm', 'season=autumn&weather=sunny&phase=day']] as const) {
  const p = await open(q); await go(p, a);
  await p.evaluate(`(() => { const g = window.__sobiFx; })()`);
  for (let i = 0; i < 16; i++) { await shot(p, `m_${q.slice(7, 13)}_${String(i).padStart(2, '0')}`); await p.waitForTimeout(500); }
  await p.context().close();
}
console.log(job, 'problems', JSON.stringify([...bad].slice(0, 10)));
await browser.close();
