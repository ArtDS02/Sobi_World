// The frame time of the diorama lab with vsync and the frame-rate limit off (design5 §A2.10: the crowns' shader cost against an older
// build): the same page and spot as dioramaProfile.ts, Chrome on the real GPU with --disable-gpu-vsync --disable-frame-rate-limit, so
// a frame takes what the GPU needs instead of 16.7 ms. Run it against two labs (e.g. this tree and a worktree of the older commit).
// Usage: ANIM_GPU=high npx tsx scripts/maps/dioramaGpuMs.ts --base http://localhost:5175 [--map map_forest_edge] [--quality full|light]
//        [--stage 1600] [--spots "46,24"] [--hold 4000] [--geo]
import { chromium } from '@playwright/test';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
type Win = { diorama?: { goto: (x: number, y: number) => void; ready: boolean; mapId: string; stats: () => unknown; frameTimes: () => { n: number; mean: number; p99: number; max: number } } };
const args = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disk-cache-size=1', '--force-device-scale-factor=1', '--disable-gpu-vsync', '--disable-frame-rate-limit'];
if (process.env.ANIM_GPU === 'high') args.push('--force_high_performance_gpu');
if (process.env.ANIM_GPU === 'low') args.push('--force_low_power_gpu');
const browser = await chromium.launch({ channel: process.env.ANIM_BROWSER ?? 'chrome', headless: true, args });
const page = await browser.newPage({ viewport: { width: 1900, height: 1200 }, deviceScaleFactor: 1 });
await page.goto(`${arg('base', 'http://localhost:5175')}/admin.html#/diorama-lab${process.argv.includes('--geo') ? '?geo=1' : ''}`);
const sw = Number(arg('stage', '1600'));
await page.addStyleTag({ content: `.dio__stage{width:${sw}px!important;height:${Math.round((sw * 9) / 16)}px!important;aspect-ratio:auto!important;flex:none}` });
await page.waitForSelector('[data-map]');
const adapter = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2');
  const ext = gl?.getExtension('WEBGL_debug_renderer_info');
  return gl && ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : 'unknown';
});
console.log(`adapter: ${adapter} (vsync off)`);
const map = arg('map', 'map_forest_edge');
await page.selectOption('[data-map]', map);
const built = () => page.waitForFunction((m) => (window as unknown as Win).diorama?.ready === true && (window as unknown as Win).diorama?.mapId === m, map, { timeout: 120_000 });
await built();
if (arg('quality', 'full') === 'light') {
  await page.click('[data-quality="light"]');
  await built();
}
for (const s of arg('spots', '46,24').split(';').filter(Boolean)) {
  const [x, y] = s.split(',').map(Number) as [number, number];
  await page.evaluate(([a, b]) => (window as unknown as Win).diorama!.goto(a!, b!), [x, y]);
  await page.waitForTimeout(500);
  await built();
  await page.waitForTimeout(1500);
  await page.evaluate(() => (window as unknown as Win).diorama!.frameTimes());
  await page.waitForTimeout(Number(arg('hold', '4000')));
  const r = await page.evaluate(() => ({ s: (window as unknown as Win).diorama!.stats(), t: (window as unknown as Win).diorama!.frameTimes() }));
  console.log(`spot ${s}: frames ${r.t.n} mean ${r.t.mean.toFixed(2)} ms p99 ${r.t.p99.toFixed(2)} ms ${JSON.stringify(r.s)}`);
}
await browser.close();
