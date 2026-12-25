// Occlusion check of the diorama (docs/agent-loop/forest-3d/design.md §A command 8, §C.3): the leader stands on every walkable tile of
// a frame (outside the hidden nooks grown by one tile), and the lab measures the share of its pixels the scene lets the camera see,
// the see-through ghost off (src/areas/adventure/scene/diorama/occlusionProbe.ts). Passes when every tile shows ≥ 85 %.
// Usage: npx tsx scripts/maps/dioramaOcclusion.ts --base http://localhost:5175 --map map_forest_edge [--geo] [--gpu]
//        --frame x,y,w,h --out <file.json>  [--wait <ms per tile, default 450>]
//        [--tiles "x,y;x,y"  (only these tiles, nooks included)] [--control  (a known blocker in front of the leader: the probe must
//        report it hidden, a check of the probe itself)] [--time day|golden|night  (default day)] [--cover A|B  (the hidden nook's
//        canopy fade variant, lab `cover=`; with --tiles inside a nook: the leader's luma under the veil)]
// Each tile also records the mean luma of the leader's seen pixels in the finished picture (sprite light, §C.8).
// Tooling only (Playwright, the admin dev server); the report names the graphics adapter.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { blockedTiles } from '../../src/areas/adventure/logic/maps';
import { openBrowser } from '../anim-review/lib/session';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
const THRESHOLD = 0.85;
const base = arg('base', 'http://localhost:5175');
const mapId = arg('map', 'map_forest_edge');
const out = arg('out', 'art_inbox/diorama_shots/occlusion.json');
const wait = Number(arg('wait', '450'));
const geo = process.argv.includes('--geo');
const control = process.argv.includes('--control');
const map = MAPS[mapId];
if (!map) throw new Error(`no map ${mapId}`);
const [fx, fy, fw, fh] = arg('frame', `0,0,${map.cols},${map.rows}`).split(',').map(Number) as [number, number, number, number];
// What the lab blocks (a fresh save: exits with a lock shut), and the hidden nooks grown by one tile each way.
const blocked = blockedTiles(map, new Set(), map.exits.filter((e) => !!e.lock));
const nook = (x: number, y: number) => map.covers.some((c) => x >= c.x - 1 && y >= c.y - 1 && x < c.x + c.w + 1 && y < c.y + c.h + 1);
const tiles: [number, number][] = [];
const only = arg('tiles', '').split(';').filter(Boolean).map((p) => p.split(',').map(Number) as [number, number]);
if (only.length) tiles.push(...only);
else for (let y = fy; y < fy + fh; y += 1) for (let x = fx; x < fx + fw; x += 1) if (!blocked[y * map.cols + x] && !nook(x, y)) tiles.push([x, y]);

type Win = { diorama?: { ready: boolean; mapId: string; goto: (x: number, y: number) => void; pos: () => { x: number; y: number }; occlusion: (control?: boolean) => { seen: number; luma: number }; gpu: () => string } };
const { browser, gpu } = await openBrowser(process.argv.includes('--gpu'));
const page = await browser.newPage({ viewport: { width: 1900, height: 1200 }, deviceScaleFactor: 1 });
const cover = arg('cover', '');
await page.goto(`${base}/admin.html#/diorama-lab${geo ? `?geo=1${cover ? `&cover=${cover}` : ''}` : ''}`);
await page.addStyleTag({ content: '.dio__stage{width:1600px!important;height:900px!important;aspect-ratio:auto!important;flex:none}' });
await page.waitForSelector('[data-map]');
await page.selectOption('[data-map]', mapId);
await page.waitForFunction((m) => (window as unknown as Win).diorama?.ready === true && (window as unknown as Win).diorama?.mapId === m, mapId, { timeout: 120_000 });
await page.click(`[data-time="${arg('time', 'day')}"]`);
await page.waitForTimeout(800);
const adapter = await page.evaluate(() => (window as unknown as Win).diorama!.gpu());
const rows: { x: number; y: number; at: { x: number; y: number }; seen: number; luma: number }[] = [];
for (const [x, y] of tiles) {
  await page.evaluate(([tx, ty]) => (window as unknown as Win).diorama!.goto(tx!, ty!), [x, y]);
  await page.waitForTimeout(wait);
  const r = await page.evaluate((c) => ({ at: (window as unknown as Win).diorama!.pos(), o: (window as unknown as Win).diorama!.occlusion(c) }), control);
  rows.push({ x, y, at: { x: +r.at.x.toFixed(2), y: +r.at.y.toFixed(2) }, seen: +r.o.seen.toFixed(4), luma: +r.o.luma.toFixed(4) });
}
await browser.close();
const measured = rows.filter((r) => r.seen >= 0).map((r) => r.seen).sort((a, b) => a - b);
const median = measured.length ? measured[Math.floor(measured.length / 2)]! : -1;
const below = rows.filter((r) => r.seen >= 0 && r.seen < THRESHOLD);
const lumas = rows.filter((r) => r.luma >= 0).map((r) => r.luma);
const luma = lumas.length ? lumas.reduce((a, b) => a + b, 0) / lumas.length : -1;
const report = { map: mapId, geo, control, time: arg('time', 'day'), luma, gpu, adapter, frame: [fx, fy, fw, fh], threshold: THRESHOLD, tiles: rows.length, min: measured[0] ?? -1, median, pass: below.length === 0, below, rows };
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(report, null, 1)}\n`);
console.log(`adapter: ${adapter} (${gpu})
leader luma (mean): ${luma.toFixed(3)}\ntiles: ${rows.length} min ${(report.min * 100).toFixed(1)} % median ${(median * 100).toFixed(1)} % below ${THRESHOLD * 100} %: ${below.length}${below.length ? ` → ${below.map((r) => `${r.x},${r.y} ${(r.seen * 100).toFixed(0)}%`).join('; ')}` : ''}`);
