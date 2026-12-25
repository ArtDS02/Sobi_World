// `npx tsx scripts/maps/foeHidden.ts --review --base "http://localhost:<port>/?dev&m2d" [--maps a,b] [--most 0.2] [--live] [--out <file.json>]`
// What hides what on the maps as the running game draws them (decision 103): for every creature (each species its pool may draw, those of
// night and rain too), chest and gate, the share of its picture that lies under whatever is drawn over it: other creatures, things and
// the standing pieces of the pack the server serves. A cover of a hidden place counts only over a creature beside the place. Places come from the content, sizes from the
// game's own rules (foeSizes.ts); `--live` also opens each map in the game and fails where a creature on screen is not where and as big
// as judged (four browsers, three to four minutes; without it all maps take well under one). Prints one line a target over the limit;
// exit code 1 if a creature or thing hides more than it may; what mostly scenery hides is printed as `canh`.
import './reviewFlag';
import { readFileSync, writeFileSync } from 'node:fs';
import type { Browser, Page } from '@playwright/test';
import { MAP_LIST, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { mapDrawing } from '../../src/areas/adventure/logic/foeSizes';
import { mustFlip } from '../../src/areas/adventure/logic/map2d/foeFacing';
import { openBrowser } from '../anim-review/lib/session';
import { waitInPage } from './map2dPilotKit';

const arg = (name: string) => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1] : undefined);
const BASE = arg('base')!;
const MOST = Number(arg('most') ?? 0.2);
const PACKS = arg('packs') ?? 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09';
const SHUT = ['closed', 'locked', 'off', 'default'];
/** Game px the creature layer stands lower than its tile's middle (objectLayer.ts). */
const LOW = 6;

interface Drawn { id: string; kind: string; group?: string; art?: string; src: string; left: number; top: number; w: number; h: number; flip: boolean; depth: number; target: boolean; cover?: boolean; hidden?: boolean }
interface Hit { id: string; kind: string; art?: string; share: number; by: { id: string; kind: string; group?: string; art?: string; share: number }[] }
interface Pack {
  pieces: { key: string; pic?: string; x: number; y: number; ax: number; ay: number; w: number; h: number; layer: number; file?: string; group?: string | null; order?: number; monster?: string; hiddenCover?: boolean; onlyOpen?: boolean }[];
  objects: { kind: string; id: string; state: string; file: string; chan: [number, number]; ax: number; ay: number; w: number; h: number; lop: number }[];
  monsters: { id: string; species: string; key: string }[];
  files: Record<string, string>;
}
interface Foe { id: string; x: number; y: number; visible: boolean; art: string; tall: number }

const props = Object.fromEntries((JSON.stringify(JSON.parse(readFileSync('public/assets/manifest/assets.json', 'utf8'))).match(/"id":"enemy_[a-z_]+"[^}]*?"asset":"[^"]+"/g) ?? []).map((m) => [/"id":"([^"]+)"/.exec(m)![1]!, /"asset":"([^"]+)"/.exec(m)![1]!]));
const over = (layer: number, y: number, order = 0) => (layer > 2 ? 1e6 * (layer - 2) : 0) + y + order * 0.01;

/** Everything of an area that stands, as the game draws it; a creature once for each species of its pool. */
function drawnOf(map: AreaMap, pack: Pack, shapes: Record<string, number>): Drawn[] {
  const t = map.tile;
  const file = (name: string) => `pack:${pack.files[name]!.split('/').pop()}`;
  const objects = new Set(pack.objects.map((o) => o.file));
  const out: Drawn[] = pack.pieces
    .filter((p) => p.layer >= 2 && !p.monster && !p.onlyOpen && !objects.has(p.key))
    .map((p) => ({ id: p.key, kind: 'canh', group: `${p.group}:${p.file?.split('__').pop()}`, src: file(p.pic ?? p.key), left: p.x - p.ax, top: p.y - p.ay, w: p.w, h: p.h, flip: false, depth: over(p.layer, p.y, p.order), target: false, cover: p.hiddenCover }));
  for (const o of pack.objects)
    if (SHUT.includes(o.state)) out.push({ id: o.id, kind: o.kind, src: file(o.file), left: o.chan[0] - o.ax, top: o.chan[1] - o.ay, w: o.w, h: o.h, flip: false, depth: over(o.lop, o.chan[1]), target: ['chest', 'gate', 'exit'].includes(o.kind) });
  for (const g of map.groups) {
    if (g.disguise) continue;
    const hidden = map.covers.some((c) => g.x >= c.x && g.x < c.x + c.w && g.y >= c.y && g.y < c.y + c.h);
    const [x, y] = [(g.x + 0.5) * t, (g.y + 0.5) * t];
    const baked = pack.monsters.find((m) => m.id === g.id);
    for (const art of new Set(g.pool.map((p) => p.enemies[0]!))) {
      const p = baked && art === `enemy_${baked.species}` ? pack.pieces.find((q) => q.key === baked.key) : undefined;
      if (p) {
        out.push({ id: g.id, kind: 'quai', art, src: file(p.key), left: x - p.ax, top: y + LOW - p.ay, w: p.w, h: p.h, flip: false, depth: y, target: true, hidden });
        continue;
      }
      const d = mapDrawing(art, g.kind);
      const [h, w] = [d.frameH * t, d.frameH * t * shapes[art]!];
      out.push({ id: g.id, kind: 'quai', art, src: `/assets/${props[art]}`, left: x - w / 2, top: y + LOW - h * (1 - d.foot), w, h, flip: mustFlip(art, g.face ?? 'right'), depth: y, target: true, hidden });
    }
  }
  return out;
}

/** Runs in the page: reads the pictures and counts, on half the game's px, what is drawn over each target. */
async function judge({ id, list }: { id: string; list: Drawn[] }): Promise<Hit[]> {
  const bundle = await (await fetch(`/__adventure/pack/${id}`)).blob();
  const head = new Uint8Array(await bundle.slice(0, 65536).arrayBuffer());
  const end = head.indexOf(10);
  const files = new Map<string, Blob>();
  let start = end + 1;
  for (const [name, length] of JSON.parse(new TextDecoder().decode(head.subarray(0, end))) as [string, number][]) {
    files.set(name, bundle.slice(start, start + length, 'image/webp'));
    start += length;
  }
  const pictures = new Map<string, Promise<ImageBitmap>>();
  const load = (src: string) => {
    if (!pictures.has(src)) pictures.set(src, (async () => createImageBitmap(src.startsWith('pack:') ? files.get(src.slice(5))! : await (await fetch(src)).blob()))());
    return pictures.get(src)!;
  };
  const board = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })!;
  const alpha = async (d: Drawn, at: Drawn): Promise<Uint8ClampedArray> => {
    const [w, h] = [Math.ceil(at.w / 2), Math.ceil(at.h / 2)];
    const img = await load(d.src);
    board.canvas.width = w;
    board.canvas.height = h;
    board.setTransform(d.flip ? -0.5 : 0.5, 0, 0, 0.5, (d.left - at.left + (d.flip ? d.w : 0)) / 2, (d.top - at.top) / 2);
    board.drawImage(img, 0, 0, d.w, d.h);
    return board.getImageData(0, 0, w, h).data;
  };
  const out: Hit[] = [];
  for (const at of list.filter((d) => d.target)) {
    const own = await alpha(at, at);
    const cells: number[] = [];
    for (let i = 3; i < own.length; i += 4) if (own[i]! > (at.kind === 'quai' ? 24 : 96)) cells.push(i); // a jellyfish's bell is thin, yet it is its body
    const hid = new Set<number>();
    const by = new Map<string, Hit['by'][number]>();
    for (const d of list) {
      if (d.id === at.id || (d.cover && (at.hidden || at.kind !== 'quai')) || d.depth <= at.depth || d.left >= at.left + at.w || d.left + d.w <= at.left || d.top >= at.top + at.h || d.top + d.h <= at.top) continue;
      const px = await alpha(d, at);
      let n = 0;
      for (const i of cells)
        if (px[i]! > 96) {
          n += 1;
          hid.add(i);
        }
      const share = n / cells.length;
      if (share > (by.get(d.id)?.share ?? 0.02)) by.set(d.id, { id: d.id, kind: d.kind, group: d.group, art: d.art, share });
    }
    out.push({ id: at.id, kind: at.kind, art: at.art, share: hid.size / cells.length, by: [...by.values()].sort((a, b) => b.share - a.share) });
  }
  return out;
}

const LIVE = process.argv.includes('--live');

/** The game open on the map: where it draws the creatures of this trip. */
async function foesOf(page: Page, id: string): Promise<Foe[]> {
  const drawn = async () => {
    await page.goto(`${BASE}&adventureReview=${id}`, { timeout: 90_000 });
    return waitInPage(page, 'window.map2dGame && window.map2dGame.state().active && window.map2dGame.objects().foes.length', 40_000);
  };
  // A page that got stuck loading is opened again.
  for (let k = 0; (await drawn()) === null; k += 1) if (k === 2) throw new Error(`${id} not drawn`);
  return ((await page.evaluate('window.map2dGame.objects()')) as { foes: Foe[] }).foes.filter((f) => f.visible);
}

async function audit(browser: Browser, map: AreaMap): Promise<{ hits: Hit[]; off: string[] }> {
  const pack = JSON.parse(readFileSync(`${PACKS}/${map.id}/web/scene.json`, 'utf8')) as Pack;
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  try {
    // tsx names functions through this helper, which the page does not have.
    await page.addInitScript('globalThis.__name = (f) => f');
    const arts = [...new Set(map.groups.flatMap((g) => g.pool.map((p) => p.enemies[0]!)))];
    const foes = LIVE ? await foesOf(page, map.id) : [];
    // Without the game any page of the server will do: a picture opens at once.
    if (!LIVE) await page.goto(new URL(`/assets/${props[arts[0]!]}`, BASE).href);
    const shapes = await page.evaluate(async (list) => Object.fromEntries(await Promise.all(list.map(async ([art, url]) => {
      const img = await createImageBitmap(await (await fetch(url!)).blob());
      return [art, img.width / img.height] as const;
    }))), arts.map((a) => [a, `/assets/${props[a]}`]));
    const list = drawnOf(map, pack, shapes);
    const off = foes.flatMap((f) => {
      const d = list.find((o) => o.id === f.id && o.art === f.art);
      const g = map.groups.find((o) => o.id === f.id)!;
      if (!d) return [];
      // A breath stretches it by a few hundredths; a flyer hangs a little over its spot.
      return Math.abs(f.tall / d.h - 1) < 0.08 && Math.abs(f.x - (g.x + 0.5) * map.tile) < 2 && Math.abs(f.y - (g.y + 0.5) * map.tile) < 14 ? [] : [`${map.id} ${f.id} ${f.art}: drawn ${Math.round(f.tall)} px tall at ${f.x},${Math.round(f.y)}, judged ${Math.round(d.h)}`];
    });
    return { hits: await page.evaluate(judge, { id: map.id, list }), off };
  } finally {
    await page.close();
  }
}

const only = arg('maps')?.split(',');
const maps = MAP_LIST.filter((m) => !only || only.includes(m.id));
const found: Record<string, Hit[]> = {};
let bad = 0;
// The heaviest pack first, while the others still start.
const todo = [...maps].sort((a, b) => Number(b.id === 'map_forest_deep') - Number(a.id === 'map_forest_deep'));
// A browser for each lane: the game rests in a page that is not in front.
await Promise.all(Array.from({ length: Math.min(4, maps.length) }, async () => {
  const { browser } = await openBrowser(true);
  try {
    for (let map = todo.shift(); map; map = todo.shift()) {
      const { hits, off } = await audit(browser, map);
      found[map.id] = hits;
      for (const o of off) console.log('CO SAI', o);
      bad += off.length;
    }
  } finally {
    await browser.close();
  }
}));
for (const map of maps)
  for (const h of found[map.id]!) {
    const foes = h.by.filter((b) => b.kind !== 'canh');
    const gate = h.kind === 'gate' || h.kind === 'exit';
    if (h.share <= MOST || (gate && !foes.some((b) => b.share > MOST))) continue;
    const own = foes.some((b) => b.share > MOST);
    bad += own ? 1 : 0;
    console.log(own ? 'VAT ' : 'canh', map.id, h.id, h.art ?? '', `${Math.round(h.share * 100)}%:`, h.by.slice(0, 4).map((b) => `${b.id}${b.group ? `[${b.group}]` : ''} ${Math.round(b.share * 100)}%`).join(', '));
  }
if (arg('out')) writeFileSync(arg('out')!, JSON.stringify(found));
if (bad) process.exitCode = 1;
