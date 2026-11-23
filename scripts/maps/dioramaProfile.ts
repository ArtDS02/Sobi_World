// Draw-call / triangle / FPS profile of the diorama on each review spot of a map (Admin "Diorama map"). Tooling only.
// Usage: npx tsx scripts/maps/dioramaProfile.ts --base http://localhost:5193 [--map map_forest_edge] [--quality full|light] [--stage <px wide, default 1600>] [--gpu] [--geo]
//        [--spots x,y;x,y…  (tiles; instead of the map's review points, design4 §A4 command 7: frame A = 46,24)]
//        [--hold <ms per spot, default 3000>] [--ledger  (per spot the triangles by object name, camera pass + shadow pass, top 12)]
// Per spot: the mean FPS, and over the spot's hold (after it settled) the frame times: mean, 99th percentile and the slowest frame.
import { openBrowser } from '../anim-review/lib/session';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
type Win = { diorama?: { goto: (x: number, y: number) => void; ready: boolean; fps: number; mapId: string; stats: () => unknown; frameTimes: () => { n: number; mean: number; p99: number; max: number }; breakdown: () => Promise<Record<string, { main: number; shadow: number }>> } };
const { browser, gpu } = await openBrowser(process.argv.includes('--gpu'));
const page = await browser.newPage({
  viewport: { width: 1900, height: 1200 },
  deviceScaleFactor: 1,
});
await page.goto(`${arg('base', 'http://localhost:5175')}/admin.html#/diorama-lab${process.argv.includes('--geo') ? '?geo=1' : ''}`);
const sw = Number(arg('stage', '1600'));
await page.addStyleTag({
  content: `.dio__stage{width:${sw}px!important;height:${Math.round((sw * 9) / 16)}px!important;aspect-ratio:auto!important;flex:none}`,
});
await page.waitForSelector('[data-map]');
// The adapter the page really draws with (discrete, integrated or software).
const adapter = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  const ext = gl?.getExtension('WEBGL_debug_renderer_info');
  return gl && ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : 'unknown';
});
console.log(`adapter: ${adapter}`);
const map = arg('map', 'map_forest_edge');
await page.selectOption('[data-map]', map);
const built = () => page.waitForFunction((m) => (window as unknown as Win).diorama?.ready === true && (window as unknown as Win).diorama?.mapId === m, map, { timeout: 120_000 });
await built();
if (arg('quality', 'full') === 'light') {
  await page.click('[data-quality="light"]');
  await built();
}
const custom = arg('spots', '')
  .split(';')
  .filter(Boolean)
  .map((p) => p.split(',').map(Number) as [number, number]);
const n = custom.length || (await page.evaluate(() => document.querySelectorAll('[data-spot]').length));
console.log(`gpu: ${gpu}`);
for (let i = 0; i < n; i += 1) {
  if (custom.length) await page.evaluate(([x, y]) => (window as unknown as Win).diorama!.goto(x!, y!), custom[i]!);
  else await page.click(`[data-spot="${i}"]`);
  await page.waitForTimeout(500);
  await built();
  await page.waitForTimeout(800);
  await page.evaluate(() => (window as unknown as Win).diorama!.frameTimes());
  await page.waitForTimeout(Number(arg('hold', '3000')));
  const r = await page.evaluate(() => ({
    fps: (window as unknown as Win).diorama!.fps,
    s: (window as unknown as Win).diorama!.stats(),
    t: (window as unknown as Win).diorama!.frameTimes(),
  }));
  console.log(`spot ${custom.length ? custom[i]!.join(',') : i + 1}: ${Math.round(r.fps)} fps · frames ${r.t.n} mean ${r.t.mean.toFixed(1)} ms p99 ${r.t.p99.toFixed(1)} ms slowest ${r.t.max.toFixed(1)} ms ${JSON.stringify(r.s)}`);
  if (process.argv.includes('--ledger')) {
    const b = await page.evaluate(() => (window as unknown as Win).diorama!.breakdown());
    const rows = Object.entries(b).sort((x, y) => y[1].main + y[1].shadow - (x[1].main + x[1].shadow));
    const sum = rows.reduce((a, [, v]) => [a[0]! + v.main, a[1]! + v.shadow], [0, 0]);
    console.log(`  ledger: camera ${Math.round(sum[0]!)} + shadow ${Math.round(sum[1]!)} = ${Math.round(sum[0]! + sum[1]!)}; ${rows.slice(0, 12).map(([k, v]) => `${k} ${Math.round(v.main)}+${Math.round(v.shadow)}`).join(' · ')}`);
  }
}
await browser.close();
