// `npx tsx scripts/measure/cloudBuildings.ts [--spring x,y[,scale]] [--cauldron x,y[,scale]]`
// Where the Cloud's two buildings stand against the grass pads, on each of the ten skins (ui-update-01 U3): for every skin the
// foot point, the centre of the contact shadow (the columns of the art that touch the ground, as ui/world/contactShadow.ts bakes
// them), the pad's centre (scripts/measure/cloudPads.ts) and the difference; and how much of the contact line lies inside the pad's
// grass. Spots come from content/cloud/layout.json unless given. Also prints the spot that would put each skin's shadow on its pad.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { measure } from './cloudPads';

const SKINS = ['plain', 'verdant', 'pearl_sea', 'crystal', 'starry', 'blossom', 'dew', 'amber', 'moonlit', 'sunset'];
const ART = { spring: 'bld_cloud_spring', cauldron: 'bld_cauldron' } as const;
type Id = keyof typeof ART;
const REACH = 0.34; // the share of the height the scene passes to followContactShadow
const ALPHA_MIN = 150; // contactShadow's threshold
const SHADOW_DY = 1.5; // the shadow's rows run from 3 above to 7 below the contact row, weighted: its centre sits about here
const BACKDROP_X = 108; // design x + 108 = backdrop px
const GROW = 5; // the pad's grass has holes (flowers, stones): grow its mask this much before testing containment

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const layout = JSON.parse(readFileSync(join(process.cwd(), 'content', 'cloud', 'layout.json'), 'utf8')) as { views: { spots: Record<string, { x: number; y: number; scale?: number }> }[] };
const spot = (id: Id) => {
  const given = arg(id)?.split(',').map(Number);
  const base = layout.views[0]!.spots[id]!;
  return given ? { x: given[0]!, y: given[1]!, scale: given[2] ?? base.scale ?? 1 } : { x: base.x, y: base.y, scale: base.scale ?? 1 };
};

/** The contact columns of an art: [x, lowest opaque y] for the columns near the bottom, in texture px. */
function contact(art: string, skin: string) {
  const file = skin === 'plain' ? `${art}.png` : `${art}_${skin}.png`;
  const png = PNG.sync.read(readFileSync(join(process.cwd(), 'public', 'assets', 'buildings', file)));
  const low = Array.from({ length: png.width }, (_, x) => {
    for (let y = png.height - 1; y >= 0; y--) if (png.data[(y * png.width + x) * 4 + 3]! > ALPHA_MIN) return y;
    return -1;
  });
  const bottom = Math.max(...low);
  const cols = low.flatMap((l, x) => (l >= 0 && l >= bottom - png.height * REACH ? [[x, l] as const] : []));
  const xc = cols.reduce((a, c) => a + c[0], 0) / cols.length;
  const yc = cols.reduce((a, c) => a + c[1], 0) / cols.length;
  return { w: png.width, h: png.height, cols, xc, yc };
}

function grown(mask: Uint8Array, w: number, h: number): Uint8Array {
  const out = new Uint8Array(mask.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue;
      for (let dy = -GROW; dy <= GROW; dy++) for (let dx = -GROW; dx <= GROW; dx++) if (x + dx >= 0 && y + dy >= 0 && x + dx < w && y + dy < h) out[(y + dy) * w + x + dx] = 1;
    }
  return out;
}

const { rows, shots, plain } = measure();
const r1 = (n: number) => Math.round(n * 10) / 10;
const f = (n: number) => r1(n).toFixed(1).padStart(7);
for (const id of Object.keys(ART) as Id[]) {
  const at = spot(id);
  const w = plain.png.width;
  const pad = grown(plain.fills[id].raw, w, plain.png.height);
  const base = rows[0]![id];
  console.log(`\n${id}: foot (${at.x}, ${at.y}) scale ${at.scale}\nskin        foot.x  shadow(x,y)    pad(x,y)     d(x,y)   inside   spot for shadow on pad`);
  const ideals: { x: number; y: number }[] = [];
  SKINS.forEach((skin, i) => {
    const c = contact(ART[id], skin);
    const shadow = { x: at.x + (c.xc - c.w / 2) * at.scale, y: at.y + (c.yc + SHADOW_DY - c.h) * at.scale };
    const padC = rows[i]![id];
    const shift = { x: padC.x - base.x, y: padC.y - base.y }; // the plain pad's mask, moved to this skin's pad
    let inside = 0;
    for (const [x, l] of c.cols) {
      const bx = Math.round(at.x + (x - c.w / 2) * at.scale + BACKDROP_X - shift.x);
      const by = Math.round(at.y + (l - c.h) * at.scale - shift.y);
      if (pad[by * w + bx]) inside++;
    }
    const ideal = { x: padC.x - (c.xc - c.w / 2) * at.scale, y: padC.y - (c.yc + SHADOW_DY - c.h) * at.scale };
    ideals.push(ideal);
    console.log(`${skin.padEnd(10)} ${f(at.x)}  ${f(shadow.x)},${f(shadow.y)}  ${f(padC.x)},${f(padC.y)}  ${f(shadow.x - padC.x)},${f(shadow.y - padC.y)}   ${Math.round((100 * inside) / c.cols.length)}%    ${f(ideal.x)},${f(ideal.y)}`);
  });
  const xs = ideals.map((p) => p.x);
  const ys = ideals.map((p) => p.y);
  console.log(`ideal spot: x ${r1(Math.min(...xs))}..${r1(Math.max(...xs))}, y ${r1(Math.min(...ys))}..${r1(Math.max(...ys))}; middle (${r1((Math.min(...xs) + Math.max(...xs)) / 2)}, ${r1((Math.min(...ys) + Math.max(...ys)) / 2)})`);
}
void shots;
