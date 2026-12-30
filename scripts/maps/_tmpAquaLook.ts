// Throwaway: pictures of the Aquarium. argv: url, out folder, WxH, then shots "name:level:water:phase:weather:season[:frames:gap]" .
import { openBrowser } from '../anim-review/lib/session';
import { passFilms } from '../lib/passFilms';
const [url, out, size, ...shots] = process.argv.slice(2) as [string, string, string, ...string[]];
const O = `C:/Users/Admin/AppData/Local/Temp/claude/s/293513757068/scratchpad/aqua/${out}`;
const [w, h] = size.split('x').map(Number) as [number, number];
const { browser } = await openBrowser(true);
const bad = new Set<string>();
const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
page.on('pageerror', (e) => bad.add(e.message)); page.on('console', (m) => (m.type() === 'error' || /shader|pipeline/i.test(m.text())) && bad.add(m.text().slice(0, 600)));
await page.goto(`${url}?dev=1&phase=day&season=spring&weather=sunny${process.env.Q ?? ''}`); await passFilms(page);
await page.addStyleTag({ content: '.c-devtools{display:none!important}' });
await page.locator('.plazabar__dock').waitFor({ timeout: 90_000 }); await page.waitForTimeout(2500);
await page.locator('.plazabar__area--aquarium').click(); await page.waitForTimeout(3000);
await page.evaluate(`(async () => {
  Object.prototype.__grab = function () { window.__aq = this; };
  window.__sobiFx.play('call:aquarium@__grab'); delete Object.prototype.__grab;
  const m = await import('/src/ui/world/env/envState.ts');
  const aq = window.__aq; const read = aq.deps.read; window.__o = {};
  aq.deps.read = () => { const s = read(); if (!s) return s; const o = window.__o; const fish = o.fish ? s.fish.slice(0, o.fish) : s.fish; return { ...s, ...o, fish: fish.map((f, i) => ({ ...f, fedAt: o.fed ?? f.fedAt, sick: !!o.sick && i % 9 === 0, hunger: o.sick && i % 7 === 3 ? 10 : 90 })) }; };
  window.__e = (phase, weather, season) => { const e = m.envStateAt(Date.now(), weather, { phase, season }); aq.deps.env = () => e; aq.water.d.env = () => e; aq.water.kit.spec.read = () => e; };
})()`);
for (const s of shots) {
  const [name, level, water, phase, weather, season, frames = '1', gap = '0'] = s.split(':') as string[];
  await page.evaluate(`(() => { window.__o = { level: ${level}, water: ${water}, sick: ${process.env.SICK === '1'}, fish: ${level === "1" ? 5 : level === "2" ? 8 : level === "3" ? 12 : process.env.FISH ?? (level === "4" ? 16 : 0)} || undefined, scales: 17, eggs: 2 }; window.__e('${phase}','${weather}','${season}'); window.__aq.care.lastWater = null; window.__aq.water.look = null; window.__aq.water.kit.grade = null; window.__aq.care.calmDown(); })()`);
  await page.waitForTimeout(2600);
  if (process.env.JS) await page.evaluate(process.env.JS);
  for (let i = 0; i < Number(frames); i++) { await page.screenshot({ path: `${O}/${name}${Number(frames) > 1 ? '_' + String(i).padStart(2, '0') : ''}.jpg`, type: 'jpeg', quality: 88 }); if (Number(gap)) await page.waitForTimeout(Number(gap)); }
}
if (process.env.FPS) console.log('fps', await page.evaluate(`(async () => { const g = window.__aq.game; const out = []; for (let i = 0; i < 6; i++) { await new Promise(r => setTimeout(r, 700)); out.push(Math.round(g.loop.actualFps)); } return out.join(' '); })()`));
console.log('problems', JSON.stringify([...bad].slice(0, 10)));
await browser.close();
