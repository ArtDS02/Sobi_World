// Kit sheets (docs/agent-loop/forest-3d/design4.md §A4 command 3; Admin `#/diorama-lab?kitsheet=1`, tools/admin/diorama/kitSheet.ts):
// per time of day `sheet_<id>_<time>.png` — each kind of the sheet a row (the picture's crops of that kind on the left at the same
// 64 px per tile, "—" when the picture has none; then every variant on the neutral ground, labelled `id v<n> · width×height (tiles)
// · triangles`), the combination cells last — and `sheet_<id>.json`: per cell its id, variant, size, triangles, box in the sheet and
// its pass files (`cells/`, `combos/`: picture, id mask, contact disc alone; for a combination also without the caster's shadow and
// the receiver alone with / without its contact shade), which scripts/art/forest3d/junction.py and kit_compare.py measure.
// The picture crops come from scripts/art/forest3d/kit_crops.py (`--refs-dir`, default art_inbox/agent-loop/forest-3d/D4) and the
// kinds' crop names from docs/agent-loop/forest-3d/kit_refs.json (`sheets.<id>.<kind>`). Tooling only (Playwright, the admin dev
// server); the report names the graphics adapter.
// Usage: npx tsx scripts/maps/kitSheet.ts --base http://localhost:5175 --gpu --sheet C1 --times day,golden,night --ppt 64
//        --palette edge --out <R>/sheet [--refs docs/agent-loop/forest-3d/kit_refs.json] [--refs-dir art_inbox/agent-loop/forest-3d/lookdev/crops]
//        [--pitch 38] (design5 §A7: a flatter camera for the comparison row against the lookdev pictures; the cells only, no combinations)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openBrowser } from '../anim-review/lib/session';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
const base = arg('base', 'http://localhost:5175');
const out = arg('out', 'art_inbox/kit_sheet');
const sheet = arg('sheet', 'C1');
const times = arg('times', 'day,golden').split(',');
const ppt = Number(arg('ppt', '64'));
const palette = arg('palette', 'edge');
const pitchArg = Number(arg('pitch', '0'));
const refsFile = arg('refs', 'docs/agent-loop/forest-3d/kit_refs.json');
const refsDir = arg('refs-dir', 'art_inbox/agent-loop/forest-3d/lookdev/crops');
for (const d of ['', 'cells', 'combos']) mkdirSync(join(out, d), { recursive: true });

type Cell = { kind: string; v: number; png: string; w: number; h: number; feet: [number, number][]; size: [number, number]; tris: number; mask: string; disc: string; discR: number; discDark: number; footReach: number };
type ComboShot = { name: string; png: string; w: number; h: number; feet: [number, number][]; items: { kind: string; v: number; x: number; z: number; ao: number; tris: number }[]; caster: number; receiver: number; front: number; back: number; id: string; nocast: string; alone: string; aloneNoAo: string };
type Row = { refs: { name: string; png: string }[]; cells: { png: string; label: string }[] };
type Win = {
  geoKitSheet?: {
    ready: boolean;
    kinds(s: string): string[];
    combos(s: string): string[];
    cell(k: string, v: number, t: string, p: number): Cell;
    combo(s: string, n: string, t: string, p: number): ComboShot;
    compose(title: string, rows: Row[]): Promise<{ png: string; boxes: [number, number, number, number][][] }>;
    gpu(): string;
    pitch(): number;
    setPitch(deg: number): void;
  };
};

const png = (url: string) => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
const dataUrl = (file: string) => `data:image/png;base64,${readFileSync(file).toString('base64')}`;
const refs = existsSync(refsFile) ? (JSON.parse(readFileSync(refsFile, 'utf8')) as { sheets?: Record<string, Record<string, string[]>> }) : {};
const refOf = (kind: string) => (refs.sheets?.[sheet]?.[kind] ?? []).filter((n) => existsSync(join(refsDir, `${n}.png`))).map((n) => ({ name: n, png: dataUrl(join(refsDir, `${n}.png`)) }));

const { browser, gpu } = await openBrowser(process.argv.includes('--gpu'));
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
const errors: string[] = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') void Promise.all(m.args().map((x) => x.jsonValue().catch(() => ''))).then((v) => errors.push(v.map(String).join(' ').slice(0, 4000)));
});
await page.goto(`${base}/admin.html#/diorama-lab?kitsheet=1`);
await page.waitForFunction(() => (window as unknown as Win).geoKitSheet?.ready === true, undefined, { timeout: 120_000 });
const adapter = await page.evaluate(() => (window as unknown as Win).geoKitSheet!.gpu());
const kinds = await page.evaluate((s) => (window as unknown as Win).geoKitSheet!.kinds(s), sheet);
const comboNames = await page.evaluate((s) => (window as unknown as Win).geoKitSheet!.combos(s), sheet);
const report: string[] = [`gpu: ${gpu}`, `adapter: ${adapter}`, `sheet ${sheet} · palette ${palette} · ${ppt} px / tile`];
const VARIANTS = 4;
if (pitchArg > 0) await page.evaluate((d) => (window as unknown as Win).geoKitSheet!.setPitch(d), pitchArg);
const pitch = await page.evaluate(() => (window as unknown as Win).geoKitSheet!.pitch());
const json: Record<string, unknown> = { adapter, gpu, sheet, palette, ppt, pitch, times, idColors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00'], cells: [], combos: [] };
const cellsOut: Record<string, unknown>[] = [];
const combosOut: Record<string, unknown>[] = [];
const write = (rel: string, url: string) => {
  writeFileSync(join(out, rel), png(url));
  return rel.split('\\').join('/');
};

for (const time of times) {
  const rows: Row[] = [];
  const meta: Record<string, unknown>[][] = [];
  for (const kind of kinds) {
    const row: Row = { refs: refOf(kind), cells: [] };
    const m: Record<string, unknown>[] = [];
    for (let v = 0; v < VARIANTS; v += 1) {
      const c = await page.evaluate(([k, vv, t, p]) => (window as unknown as Win).geoKitSheet!.cell(k as string, vv as number, t as string, p as number), [kind, v, time, ppt] as const);
      const stem = `cells/${kind}_v${v}_${time}`;
      const files = { png: write(`${stem}.png`, c.png), mask: write(`${stem}_id.png`, c.mask), disc: write(`${stem}_disc.png`, c.disc) };
      const label = `${kind} v${v} · ${c.size[0]}×${c.size[1]} ô · ${c.tris} tam giác`;
      row.cells.push({ png: c.png, label });
      m.push({ id: kind, kind, v, time, size: c.size, tris: c.tris, w: c.w, h: c.h, feet: c.feet, discR: c.discR, discDark: c.discDark, footReach: c.footReach, files, refs: row.refs.map((r) => r.name) });
    }
    rows.push(row);
    meta.push(m);
  }
  const cm: Record<string, unknown>[] = [];
  const comboRow: Row = { refs: [], cells: [] };
  for (const name of pitchArg > 0 ? [] : comboNames) {
    const c = await page.evaluate(([s, n, t, p]) => (window as unknown as Win).geoKitSheet!.combo(s as string, n as string, t as string, p as number), [sheet, name, time, ppt] as const);
    const stem = `combos/${name.replace(/\+/g, '_')}_${time}`;
    const files = { png: write(`${stem}.png`, c.png), id: write(`${stem}_id.png`, c.id), nocast: write(`${stem}_nocast.png`, c.nocast), alone: write(`${stem}_alone.png`, c.alone), aloneNoAo: write(`${stem}_alone_noao.png`, c.aloneNoAo) };
    comboRow.cells.push({ png: c.png, label: `${name} (${c.items.map((it) => `${it.kind} v${it.v}`).join(' + ')})` });
    cm.push({ name, time, w: c.w, h: c.h, feet: c.feet, items: c.items, caster: c.caster, receiver: c.receiver, front: c.front, back: c.back, files });
  }
  // The combinations in rows of three (a sheet stays a readable width).
  for (let i = 0; i < comboRow.cells.length; i += 3) rows.push({ refs: [], cells: comboRow.cells.slice(i, i + 3) });
  const title = `Tờ ${sheet} · ${time} · ${ppt} px/ô · nền #b4b98c, lưới 1 ô · ${adapter}`;
  const done = await page.evaluate(([t, r]) => (window as unknown as Win).geoKitSheet!.compose(t as string, r as Row[]), [title, rows] as const);
  const file = `sheet_${sheet}_${time}.png`;
  writeFileSync(join(out, file), png(done.png));
  report.push(`${file}: ${kinds.length} rows × ${VARIANTS} variants + ${cm.length} combinations`);
  meta.forEach((m, ri) => m.forEach((c, ci) => cellsOut.push({ ...c, box: done.boxes[ri]![ci] })));
  cm.forEach((c, i) => combosOut.push({ ...c, box: done.boxes[kinds.length + Math.floor(i / 3)]![i % 3] }));
}
json.cells = cellsOut;
json.combos = combosOut;
writeFileSync(join(out, `sheet_${sheet}.json`), `${JSON.stringify(json, null, 1)}\n`);
if (errors.length) report.push(`page errors: ${errors.join(' | ')}`);
writeFileSync(join(out, 'report.txt'), `${report.join('\n')}\n`);
console.log(report.join('\n'));
await browser.close();
