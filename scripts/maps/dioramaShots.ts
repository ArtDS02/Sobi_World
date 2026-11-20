// Review shots of the diorama map (Admin "Diorama map", tools/admin/diorama/): the stage at 1600 × 900 on each review point of a map's
// contract, for each time of day, plus the frame rate after a few seconds on the spot. Tooling only (Playwright, the admin dev server).
// Usage: npx tsx scripts/maps/dioramaShots.ts --base http://localhost:5175 --out art_inbox/diorama_shots/g0 [--gpu] [--times day,night]
//        [--map <mapId>|all  (default map_forest_edge; `all` writes to <out>/<mapId>/)] [--quality full|light]
//        [--spots x,y;x,y…  (tiles; instead of the map's review points, e.g. from denseSpots.ts; one map only)]
//        [--lit  (element devices lit: a water wheel turns)]
//        [--gates closed|open  (default closed: exits with a lock and gates shut, as in a fresh save)]
//        [--geo  (the code-built geometry, lab `?geo=1`)] [--cover A|B  (the hidden nook's canopy fade variant)]
//        [--mask  (key G: the grid of what blocks drawn over the scene)]
//        With --cover and no --spots: the hidden nook's three frames per time instead of the review points (design §A command 4):
//        standing outside 1 s (`<time>_out.png`), one step in and 0.25 s on (`<time>_step.png`), standing inside 1 s (`<time>_in.png`);
//        the canopy's fade at each is in the report. [--cover-at "x,y;x,y;x,y"  (default 53,21;53,22;54,26)]
//        [--pan N  (a second shot of each spot with the camera N tiles to the side: `<time>_<n>_pan.png`, the parallax)]
//        [--wind-pair  (a second shot of each spot 0.5 s later: `<time>_<n>_b.png`, the wind's sway)]
// The report names the graphics adapter the page drew with.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTRACT_IDS } from '../../src/areas/adventure/scene/diorama/contracts';
import { openBrowser } from '../anim-review/lib/session';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
const base = arg('base', 'http://localhost:5175');
const out = arg('out', 'art_inbox/diorama_shots/g0');
const times = arg('times', 'day,golden,night').split(',');
const quality = arg('quality', 'full');
const which = arg('map', 'map_forest_edge');
const gates = arg('gates', 'closed');
const lit = process.argv.includes('--lit');
const geo = process.argv.includes('--geo');
const cover = arg('cover', '');
const mask = process.argv.includes('--mask');
const query = [geo ? 'geo=1' : '', cover ? `cover=${cover}` : ''].filter(Boolean).join('&');
const pan = Number(arg('pan', '0'));
const windPair = process.argv.includes('--wind-pair');
const coverAt = arg('cover-at', '53,21;53,22;54,26')
  .split(';')
  .map((p) => p.split(',').map(Number) as [number, number]);
const maps = which === 'all' ? CONTRACT_IDS : [which];
const custom = arg('spots', '')
  .split(';')
  .filter(Boolean)
  .map((p) => p.split(',').map(Number) as [number, number]);

type Win = { diorama?: { ready: boolean; fps: number; mapId: string; goto: (x: number, y: number) => void; gpu: () => string; pan: (dx: number) => void; stats: () => { cover: number }; freeze: (on: boolean) => void; advance: (s: number) => void; pending: number; landmark: () => { share: number; box: number[]; sizes: number[]; boxes: number[][]; gaps: { a: number; b: number; px: number }[]; minGap: number } | null } };
const { browser, gpu } = await openBrowser(process.argv.includes('--gpu'));
const page = await browser.newPage({ viewport: { width: 1900, height: 1200 }, deviceScaleFactor: 1 });
const errors: string[] = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(`${base}/admin.html#/diorama-lab${query ? `?${query}` : ''}`);
const built = (id: string) => page.waitForFunction((m) => (window as unknown as Win).diorama?.ready === true && (window as unknown as Win).diorama?.mapId === m, id, { timeout: 120_000 });
// A fixed 1600 × 900 stage, whatever the admin layout around it.
await page.addStyleTag({ content: '.dio__stage{width:1600px!important;height:900px!important;aspect-ratio:auto!important;flex:none}' });
await page.waitForSelector('[data-map]');
const report: string[] = [`gpu: ${gpu}`, `quality: ${quality}`, `gates: ${gates}`, `geo: ${geo ? 1 : 0}${cover ? ` cover ${cover}` : ''}${mask ? ' mask' : ''}`];
for (const mapId of maps) {
  const dir = maps.length > 1 ? join(out, mapId) : out;
  mkdirSync(dir, { recursive: true });
  await page.selectOption('[data-map]', mapId);
  await built(mapId);
  // The lab keeps its switch across maps: set it to what was asked.
  const shut = await page.evaluate(() => document.querySelector('[data-gates]')?.classList.contains('is-on') !== true);
  if (shut !== (gates === 'closed')) {
    await page.click('[data-gates]');
    await built(mapId);
  }
  if ((await page.evaluate(() => document.querySelector('[data-lit]')?.classList.contains('is-on') === true)) !== lit) {
    await page.click('[data-lit]');
    await built(mapId);
  }
  if (quality === 'light') {
    await page.click('[data-quality="light"]');
    await built(mapId);
  }
  await page.waitForTimeout(800);
  if (mapId === maps[0]) report.push(`adapter: ${await page.evaluate(() => (window as unknown as Win).diorama!.gpu())}`);
  // Once: the lab keeps the grid on across maps.
  if (mask && mapId === maps[0]) await page.keyboard.press('g');
  const spots = custom.length && maps.length === 1 ? custom.map(([x, y]) => `ô ${x},${y}`) : await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-spot]')].map((b) => b.textContent ?? ''));
  report.push(`map: ${mapId}`);
  const fade = () => page.evaluate(() => (window as unknown as Win).diorama!.stats().cover);
  const goto = (p: [number, number]) => page.evaluate(([x, y]) => (window as unknown as Win).diorama!.goto(x!, y!), p);
  const shoot = async (name: string) => {
    const file = join(dir, `${name}.png`);
    writeFileSync(file, await page.locator('[data-stage]').screenshot());
    return file;
  };
  if (cover && !custom.length) {
    for (const time of times) {
      await page.click(`[data-time="${time}"]`);
      const [outside, step, inside] = coverAt;
      await goto(outside!);
      await page.waitForTimeout(1000);
      report.push(`${time} · out ${outside!.join(',')} · fade ${(await fade()).toFixed(3)} · ${await shoot(`${time}_out`)}`);
      // The step frame on the scene's own clock: stopped, one step in, exactly 0.25 s run on in 1/60 s frames, then the shot.
      await page.evaluate(() => (window as unknown as Win).diorama!.freeze(true));
      await goto(step!);
      await page.waitForTimeout(100);
      await page.evaluate(() => (window as unknown as Win).diorama!.advance(0.25));
      await page.waitForFunction(() => (window as unknown as Win).diorama!.pending <= 0);
      await page.waitForTimeout(100);
      const before = await fade();
      const file = await shoot(`${time}_step`);
      report.push(`${time} · step ${step!.join(',')} +0.25 s (scene clock) · fade ${before.toFixed(3)} → ${(await fade()).toFixed(3)} (before → after the shot) · ${file}`);
      await page.evaluate(() => (window as unknown as Win).diorama!.freeze(false));
      await goto(inside!);
      await page.waitForTimeout(1000);
      report.push(`${time} · in ${inside!.join(',')} · fade ${(await fade()).toFixed(3)} · ${await shoot(`${time}_in`)}`);
      await goto(outside!);
      await page.waitForTimeout(1000);
    }
    continue;
  }
  for (const time of times) {
    await page.click(`[data-time="${time}"]`);
    for (let i = 0; i < spots.length; i += 1) {
      if (custom.length && maps.length === 1) await page.evaluate(([x, y]) => (window as unknown as Win).diorama!.goto(x!, y!), custom[i]!);
      else await page.click(`[data-spot="${i}"]`);
      await page.waitForTimeout(2500);
      const fps = await page.evaluate(() => (window as unknown as Win).diorama!.fps);
      const png = await page.locator('[data-stage]').screenshot();
      const file = join(dir, `${time}_${i + 1}.png`);
      writeFileSync(file, png);
      const lm = geo ? await page.evaluate(() => (window as unknown as Win).diorama!.landmark()) : null;
      report.push(`${time} · ${spots[i]} · ${Math.round(fps)} fps · ${file}${lm ? ` · landmark box ${lm.box.join(',')} = ${(lm.share * 100).toFixed(1)} % of the frame (sizes ${lm.sizes.join('/')}) · crowns ${lm.boxes.map((b) => b.join(',')).join(' | ')} · gaps px ${lm.gaps.map((x) => `${x.a}-${x.b} ${x.px}`).join(', ')} · min ${lm.minGap}` : ''}`);
      if (windPair) {
        const t0 = Date.now();
        await page.waitForTimeout(500 - 40);
        report.push(`${time} · ${spots[i]} · wind pair +${Date.now() - t0} ms · ${await shoot(`${time}_${i + 1}_b`)}`);
      }
      if (pan) {
        await page.evaluate((dx) => (window as unknown as Win).diorama!.pan(dx), pan);
        await page.waitForTimeout(700);
        report.push(`${time} · ${spots[i]} · pan ${pan} · ${await shoot(`${time}_${i + 1}_pan`)}`);
        await page.evaluate(() => (window as unknown as Win).diorama!.pan(0));
        await page.waitForTimeout(400);
      }
    }
  }
  if (maps.length > 1) writeFileSync(join(dir, 'report.txt'), `${report.join('\n')}\n`);
}
if (errors.length) report.push(`page errors: ${errors.join(' | ')}`);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'report.txt'), `${report.join('\n')}\n`);
console.log(report.join('\n'));
await browser.close();
