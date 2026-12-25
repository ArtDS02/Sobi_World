// Turntable of the code-built object kit (docs/agent-loop/forest-3d/design.md §B U2; Admin `#/diorama-lab?turntable=1`,
// tools/admin/diorama/turntableLab.ts): one sheet per kind (8 columns yaw 0–315° × rows day / golden / night, 256 px cells, plus the
// chest open), `silhouettes.json` (per variant: triangles, height, IoU of the side silhouettes at yaw 0 ↔ 90, width / height at yaw 0
// and its band, mean brightness of the faces toward the sun over those away from it in day light), two wind frames 0.5 s apart of
// the oak, the fern and the grass with the shift of their top and foot, and a true-scale cluster under the game camera (and its
// middle cropped 2x). U2 v2 adds per kind: crown lumps seen and trunk share (trees), bright pixels under the foot, ink width, rock hue.
// Tooling only (Playwright, the admin dev server). The report names the graphics adapter the page drew with.
// design3-trees.md §A4: `--kinds a,b` only those kinds' sheets and measures; `--ppt N` instead of the sheets the true-scale shots
// (tools/admin/diorama/turntableScale.ts): N px per tile, `--cell` px wide (taller when needed), per `--variants`, `--yaws` (degrees)
// and `--times`, written as `<kind>_v<v>_y<yaw>_<time>.png` with `scale.json`.
// Usage: npx tsx scripts/maps/geoTurntable.ts --base http://localhost:5175 --out <dir> [--gpu] [--kinds oak,pine]
//        [--ppt 64 --cell 448 --yaws 0 --times day --variants 0,1,2,3]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openBrowser } from '../anim-review/lib/session';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
const base = arg('base', 'http://localhost:5175');
const out = arg('out', 'art_inbox/geo_turntable');
mkdirSync(out, { recursive: true });
const only = arg('kinds', '').split(',').filter(Boolean);
const ppt = Number(arg('ppt', '0'));
const cell = Number(arg('cell', '448'));
const yaws = arg('yaws', '0').split(',').map(Number);
const times = arg('times', 'day').split(',');
const variants = arg('variants', '0,1,2,3').split(',').map(Number);

type Measure = {
  kind: string;
  triangles: number[];
  budget: number;
  height: number[];
  iou: number[];
  aspect: number[];
  band: [number, number];
  litShade: number[];
  lumps: number[];
  trunk: number[];
  footGap: number[];
  inkPx: number;
  hueDiff: number[];
  hue: number[];
};
type Wind = { kind: string; t0: number; topPx: number; footPx: number; pxPerTile: number; frames: [string, string] };
type Shot = { png: string; mask: string; w: number; h: number; ppt: number };
type Win = {
  geoTurntable?: { ready: boolean; sheets: string[]; sheet(n: string): string; measure(k: string): Measure; wind(k: string): Wind; cluster(): { full: string; crop: string }; scale(k: string, v: number, yaw: number, time: string, ppt: number, cell: number): Shot; gpu(): string };
};

const png = (url: string) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');

const { browser, gpu } = await openBrowser(process.argv.includes('--gpu'));
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
const errors: string[] = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(`${base}/admin.html#/diorama-lab?turntable=1`);
await page.waitForFunction(() => (window as unknown as Win).geoTurntable?.ready === true, undefined, { timeout: 120_000 });
const adapter = await page.evaluate(() => (window as unknown as Win).geoTurntable!.gpu());
const all = await page.evaluate(() => (window as unknown as Win).geoTurntable!.sheets);
const sheets = only.length ? all.filter((n) => only.includes(n)) : all;
const report: string[] = [`gpu: ${gpu}`, `adapter: ${adapter}`];
if (ppt > 0) {
  const shots: { file: string; kind: string; v: number; yaw: number; time: string; w: number; h: number; ppt: number }[] = [];
  for (const kind of sheets.filter((n) => n !== 'chestOpen'))
    for (const v of variants)
      for (const yaw of yaws)
        for (const time of times) {
          const s = await page.evaluate(([k, vv, y, t, p, c]) => (window as unknown as Win).geoTurntable!.scale(k as string, vv as number, y as number, t as string, p as number, c as number), [kind, v, yaw, time, ppt, cell] as const);
          const file = `${kind}_v${v}_y${yaw}_${time}.png`;
          writeFileSync(join(out, file), png(s.png));
          writeFileSync(join(out, file.replace('.png', '_mask.png')), png(s.mask));
          shots.push({ file, kind, v, yaw, time, w: s.w, h: s.h, ppt: s.ppt });
          report.push(`${file}: ${s.w}×${s.h} px at ${s.ppt} px / tile`);
        }
  writeFileSync(join(out, 'scale.json'), `${JSON.stringify({ adapter, gpu, ppt, cell, shots }, null, 1)}\n`);
  if (errors.length) report.push(`page errors: ${errors.join(' | ')}`);
  writeFileSync(join(out, 'report.txt'), `${report.join('\n')}\n`);
  console.log(report.join('\n'));
  await browser.close();
  process.exit(0);
}
for (const name of sheets) {
  const url = await page.evaluate((n) => (window as unknown as Win).geoTurntable!.sheet(n), name);
  writeFileSync(join(out, `${name}.png`), png(url));
  report.push(`sheet ${name}: ${join(out, `${name}.png`)}`);
}
const measures: Measure[] = [];
for (const kind of sheets.filter((s) => s !== 'chestOpen')) {
  const m = await page.evaluate((k) => (window as unknown as Win).geoTurntable!.measure(k), kind);
  measures.push(m);
  const extra = [m.lumps.length ? `lumps ${m.lumps.join('/')}` : '', m.trunk.length ? `trunk ${m.trunk.join('/')}` : '', `foot gap ${m.footGap.join('/')} px`, m.inkPx ? `ink ${m.inkPx} px` : '', m.hueDiff.length ? `hue Δ ${m.hueDiff.join('/')}° (day/palette ${m.hue.join('/')})` : ''].filter(Boolean);
  report.push(`${kind}: tris ${m.triangles.join('/')} (≤ ${m.budget}) · IoU ${m.iou.join('/')} · w/h ${m.aspect.join('/')} [${m.band.join('–')}] · lit/shade ${m.litShade.join('/')} · ${extra.join(' · ')}`);
}
const winds: Omit<Wind, 'frames'>[] = [];
for (const kind of ['oak', 'fern', 'grass'].filter((k) => !only.length || only.includes(k))) {
  const w = await page.evaluate((k) => (window as unknown as Win).geoTurntable!.wind(k), kind);
  w.frames.forEach((f, i) => writeFileSync(join(out, `wind_${kind}_${i ? 'b' : 'a'}.png`), png(f)));
  winds.push({ kind: w.kind, t0: w.t0, topPx: w.topPx, footPx: w.footPx, pxPerTile: w.pxPerTile });
  report.push(`wind ${kind}: t ${w.t0} s → +0.5 s · top ${w.topPx} px · foot ${w.footPx} px (${w.pxPerTile} px / tile)`);
}
const cl = await page.evaluate(() => (window as unknown as Win).geoTurntable!.cluster());
writeFileSync(join(out, 'cluster.png'), png(cl.full));
writeFileSync(join(out, 'cluster_crop2x.png'), png(cl.crop));
report.push(`cluster: ${join(out, 'cluster.png')} · crop 2x: ${join(out, 'cluster_crop2x.png')}`);
writeFileSync(join(out, 'silhouettes.json'), `${JSON.stringify({ adapter, gpu, kinds: measures, wind: winds }, null, 1)}\n`);
if (errors.length) report.push(`page errors: ${errors.join(' | ')}`);
writeFileSync(join(out, 'report.txt'), `${report.join('\n')}\n`);
console.log(report.join('\n'));
await browser.close();
