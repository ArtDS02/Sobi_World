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
//        [--wind-pair  (two more shots of each spot 0.5 s apart on the scene's clock: `<time>_<n>_a.png`, `_b.png`, the wind's sway)]
//        [--landmark-box  (with --wind-pair: `landmark.json` — the landmark's box share of the frame and the p90 of its blocks'
//         sway between the pair, px; scripts/maps/shotDiff.ts)] With --pan: `pan.json`, the crowns' and the ground's shift (px).
//        [--still  (wind off: the sway does not differ between two runs; the geo=0 diff, C 13)]
//        [--crown-stats  (`crowns.json`: each tree crown in the frame, its mean L* over a disc in its upper middle (green pixels;
//         a crown hidden there is skipped), and the spread (standard deviation) of those means — U3c v2 check 8)]
// The report names the graphics adapter the page drew with.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTRACT_IDS } from '../../src/areas/adventure/scene/diorama/contracts';
import { openBrowser } from '../anim-review/lib/session';
import { PNG } from 'pngjs';
import { readFileSync } from 'node:fs';
import { blockShifts, percentile, silhouetteShifts } from './shotDiff';

/** CIE L* of an sRGB pixel. */
function lstar(r: number, g: number, b: number): number {
  const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const y = 0.2126729 * lin(r) + 0.7151522 * lin(g) + 0.072175 * lin(b);
  return y > 216 / 24389 ? 116 * Math.cbrt(y) - 16 : (24389 / 27) * y;
}

/** Each crown's mean L* over a disc in its box's upper middle (centre at 35 % of its height, radius 18 % of its smaller side),
 *  green pixels only; a crown with under 60 % green there (hidden by another, or cut) is skipped. */
function crownMeans(file: string, crowns: { kind: string; lod: number; box: number[] }[]) {
  const p = PNG.sync.read(readFileSync(file));
  const out: { kind: string; lod: number; box: number[]; L: number }[] = [];
  for (const c of crowns) {
    const [x0, y0, x1, y1] = c.box as [number, number, number, number];
    const cx = (x0 + x1) / 2;
    const cy = y0 + 0.35 * (y1 - y0);
    const rad = 0.18 * Math.min(x1 - x0, y1 - y0);
    let n = 0;
    let green = 0;
    let sum = 0;
    for (let y = Math.floor(cy - rad); y <= cy + rad; y += 1)
      for (let x = Math.floor(cx - rad); x <= cx + rad; x += 1) {
        if ((x - cx) ** 2 + (y - cy) ** 2 > rad * rad || x < 0 || y < 0 || x >= p.width || y >= p.height) continue;
        n += 1;
        const i = (y * p.width + x) * 4;
        const [r, g, b] = [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!];
        if (g > r && g > b) {
          green += 1;
          sum += lstar(r, g, b);
        }
      }
    if (n > 20 && green / n >= 0.6) out.push({ kind: c.kind, lod: c.lod, box: c.box, L: +(sum / green).toFixed(1) });
  }
  return out;
}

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
const landmarkBox = process.argv.includes('--landmark-box');
const crownStats = process.argv.includes('--crown-stats');
const still = process.argv.includes('--still');
const crownOut: Record<string, unknown>[] = [];
const lmOut: Record<string, unknown>[] = [];
const panOut: Record<string, unknown>[] = [];
const coverAt = arg('cover-at', '53,21;53,22;54,26')
  .split(';')
  .map((p) => p.split(',').map(Number) as [number, number]);
const maps = which === 'all' ? CONTRACT_IDS : [which];
const custom = arg('spots', '')
  .split(';')
  .filter(Boolean)
  .map((p) => p.split(',').map(Number) as [number, number]);

type Win = { diorama?: { ready: boolean; fps: number; mapId: string; goto: (x: number, y: number) => void; gpu: () => string; pan: (dx: number) => void; stats: () => { cover: number }; freeze: (on: boolean) => void; advance: (s: number) => void; pending: number; landmark: () => { share: number; box: number[]; sizes: number[]; boxes: number[][]; gaps: { a: number; b: number; px: number }[]; minGap: number } | null; crowns: () => { kind: string; lod: number; z: number; box: number[] }[] } };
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
  // --still: no wind (the cards' and crowns' sway), so two shots of the same scene compare pixel for pixel (C 13).
  if (still && (await page.evaluate(() => document.querySelector('[data-wind]')?.classList.contains('is-on') === true))) await page.click('[data-wind]');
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
      if (crownStats && geo) {
        const crowns = await page.evaluate(() => (window as unknown as Win).diorama!.crowns());
        const means = crownMeans(file, crowns);
        const ls = means.map((x) => x.L);
        const mu = ls.reduce((a, b) => a + b, 0) / Math.max(1, ls.length);
        const sd = Math.sqrt(ls.reduce((a, b) => a + (b - mu) ** 2, 0) / Math.max(1, ls.length));
        crownOut.push({ spot: spots[i], time, crowns: means.length, meanL: +mu.toFixed(1), sdL: +sd.toFixed(2), each: means });
        report.push(`${time} · ${spots[i]} · crowns measured ${means.length} · mean L* ${mu.toFixed(1)} · sd ${sd.toFixed(2)}`);
      }
      if (windPair) {
        // On the scene's own clock: stopped, one shot, exactly 0.5 s run on in 1/60 s frames, the second shot (a wall-clock pause
        // let the clock run anything from 0 to 0.8 s while the page was busy taking the first screenshot).
        await page.evaluate(() => (window as unknown as Win).diorama!.freeze(true));
        await page.waitForTimeout(150);
        const fileA = await shoot(`${time}_${i + 1}_a`);
        await page.evaluate(() => (window as unknown as Win).diorama!.advance(0.5));
        await page.waitForFunction(() => (window as unknown as Win).diorama!.pending <= 0);
        await page.waitForTimeout(150);
        const fileB = await shoot(`${time}_${i + 1}_b`);
        await page.evaluate(() => (window as unknown as Win).diorama!.freeze(false));
        report.push(`${time} · ${spots[i]} · wind pair +0.5 s (scene clock) · ${fileA} → ${fileB}`);
        if (landmarkBox && lm) {
          // The crowns' blocks only (the ground in the box does not sway).
          const shifts = blockShifts(fileA, fileB, lm.box, 8).filter((b) => b.crown).map((b) => Math.abs(b.dx));
          // The gate reads the crowns' silhouettes (silhouetteShifts); the texture blocks are kept as a second reading.
          const edges = silhouetteShifts(fileA, fileB, lm.boxes);
          const entry = { spot: spots[i], time, share: +lm.share.toFixed(4), box: lm.box, edges: edges.length, p90Sway: percentile(edges, 90), maxSway: Math.max(0, ...edges), blocks: shifts.length, p90Blocks: percentile(shifts, 90), maxBlocks: Math.max(0, ...shifts), gaps: lm.gaps, minGap: lm.minGap };
          lmOut.push(entry);
          report.push(`${time} · ${spots[i]} · landmark share ${(lm.share * 100).toFixed(1)} % · sway (silhouette edges) p90 ${entry.p90Sway} px, max ${entry.maxSway} px over ${edges.length} edges · texture blocks p90 ${entry.p90Blocks} px, max ${entry.maxBlocks} px over ${shifts.length}`);
        }
      }
      if (pan) {
        await page.evaluate((dx) => (window as unknown as Win).diorama!.pan(dx), pan);
        await page.waitForTimeout(700);
        const fileP = await shoot(`${time}_${i + 1}_pan`);
        report.push(`${time} · ${spots[i]} · pan ${pan} · ${fileP}`);
        // Parallax: the crowns' blocks against the rest (ground), median shift each, searched over ±400 px in 2 px steps.
        const bs = blockShifts(file, fileP, [0, 0, 1600, 900], 400, 2);
        const crown = percentile(bs.filter((b) => b.crown).map((b) => b.dx), 50);
        const ground = percentile(bs.filter((b) => !b.crown).map((b) => b.dx), 50);
        panOut.push({ spot: spots[i], time, pan, crownPx: crown, groundPx: ground, topFootPx: Math.abs(crown - ground), blocks: bs.length });
        report.push(`${time} · ${spots[i]} · parallax crowns ${crown} px · ground ${ground} px · top–foot ${Math.abs(crown - ground)} px`);
        await page.evaluate(() => (window as unknown as Win).diorama!.pan(0));
        await page.waitForTimeout(400);
      }
    }
  }
  if (maps.length > 1) writeFileSync(join(dir, 'report.txt'), `${report.join('\n')}\n`);
}
if (errors.length) report.push(`page errors: ${errors.join(' | ')}`);
mkdirSync(out, { recursive: true });
if (lmOut.length) writeFileSync(join(out, 'landmark.json'), `${JSON.stringify(lmOut, null, 1)}\n`);
if (crownOut.length) writeFileSync(join(out, 'crowns.json'), `${JSON.stringify(crownOut, null, 1)}
`);
if (panOut.length) writeFileSync(join(out, 'pan.json'), `${JSON.stringify(panOut, null, 1)}\n`);
writeFileSync(join(out, 'report.txt'), `${report.join('\n')}\n`);
console.log(report.join('\n'));
await browser.close();
