// Measures how much of each Adventure monster's picture is really drawn, for the size ranks (docs/decisions/090).
//   npx tsx scripts/assets/extents.ts           writes content/adventure/art_extents.json
// Run it again after any monster picture or rig changes; tests/unit/artExtents.test.ts fails while the file is out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PNG } from 'pngjs';

/** Alpha above this counts as drawn (the diorama trims its cards at the same value). */
const SOLID = 40;
/** A battle picture without a rig is fitted into a square of this many rig units. */
const CANVAS = 512;
const OUT = 'content/adventure/art_extents.json';

export interface Extent {
  /** Map picture, px: its own size, the drawn width and height, and the empty rows under the drawing. */
  map: [number, number, number, number, number];
  /** Battle drawing, rig units: drawn width and height, and how high its top is above the feet. */
  battle: [number, number, number];
}
export interface Extents {
  /** The mean size (square root of drawn width x height, rig units) of the pigs' battle rigs: the unit of the battle ranks. */
  pig: number;
  arts: Record<string, Extent>;
}

const json = (path: string) => JSON.parse(readFileSync(path, 'utf8')) as unknown;
const round = (n: number) => Math.round(n * 10) / 10;

export function measureExtents(root = '.'): Extents {
  const manifest = json(join(root, 'public/assets/manifest/assets.json')) as Record<string, unknown>;
  const rows = Object.values(manifest).flatMap((v) => (Array.isArray(v) ? (v as { id: string; asset: string }[]) : []));
  const paths = new Map(rows.filter((r) => r.asset?.endsWith('.png')).map((r) => [r.id, join(root, 'public/assets', r.asset)]));

  function drawn(id: string) {
    const path = paths.get(id);
    if (!path) throw new Error(`no manifest row for ${id}`);
    const png = PNG.sync.read(readFileSync(path));
    let [x0, y0, x1, y1] = [png.width, png.height, -1, -1];
    for (let y = 0; y < png.height; y += 1)
      for (let x = 0; x < png.width; x += 1) {
        if (png.data[(y * png.width + x) * 4 + 3]! <= SOLID) continue;
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
    if (x1 < 0) throw new Error(`${id} is empty`);
    return { w: png.width, h: png.height, x0, y0, x1: x1 + 1, y1: y1 + 1 };
  }

  /** The idle drawing of a rig in rig units, or null when the art has no rig. */
  function rigDrawing(art: string): [number, number, number] | null {
    let rig: { skin?: { part: string }; parts: Record<string, { img: string; box: [number, number, number, number] }> };
    try {
      rig = json(join(root, `content/anim/rigs/${art}.json`)) as typeof rig;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
      throw e;
    }
    const part = rig.parts[rig.skin?.part ?? 'skin'];
    if (!part) return null;
    const p = drawn(part.img);
    const [, by, bw, bh] = part.box;
    return [round(((p.x1 - p.x0) / p.w) * bw), round(((p.y1 - p.y0) / p.h) * bh), round(-(by + (p.y0 / p.h) * bh))];
  }

  /** A picture fitted into the square canvas, standing on its feet (how a fighter without a rig is drawn). */
  function fitted(id: string): [number, number, number] {
    const p = drawn(id);
    const k = CANVAS / Math.max(p.w, p.h);
    return [round((p.x1 - p.x0) * k), round((p.y1 - p.y0) * k), round((p.h - p.y0) * k)];
  }

  const enemies = (json(join(root, 'content/adventure/enemies.json')) as { enemies: { art: string }[] }).enemies;
  const arts: Record<string, Extent> = {};
  // A boss's later phases are drawn in its place in battle: measured too, for how high each one reaches.
  const fx = json(join(root, 'content/adventure/battle_fx.json')) as { creatures: Record<string, { phases?: string[] }> };
  const drawnArts = enemies.flatMap((e) => [e.art, ...(fx.creatures[e.art]?.phases ?? [])]);
  for (const art of [...new Set(drawnArts)].sort()) {
    const m = drawn(art);
    const battle = rigDrawing(art) ?? fitted(paths.has(`cb_${art}_idle`) ? `cb_${art}_idle` : art);
    arts[art] = { map: [m.w, m.h, m.x1 - m.x0, m.y1 - m.y0, m.h - m.y1], battle };
  }

  const pigs: number[] = [];
  for (const id of paths.keys()) {
    const found = /^rig_(pig_[a-z]+)_skin$/.exec(id);
    const body = found ? rigDrawing(found[1]!) : null;
    if (body) pigs.push(Math.sqrt(body[0] * body[1]));
  }
  if (!pigs.length) throw new Error('no pig rigs to measure');
  return { pig: round(pigs.reduce((a, b) => a + b, 0) / pigs.length), arts };
}

export const extentsText = (e: Extents): string =>
  `{\n  "pig": ${e.pig},\n  "arts": {\n${Object.entries(e.arts)
    .map(([art, x]) => `    ${JSON.stringify(art)}: { "map": [${x.map.join(', ')}], "battle": [${x.battle.join(', ')}] }`)
    .join(',\n')}\n  }\n}\n`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const e = measureExtents();
  writeFileSync(OUT, extentsText(e));
  console.log(`${OUT}: ${Object.keys(e.arts).length} monsters, pig ${e.pig}`);
}
