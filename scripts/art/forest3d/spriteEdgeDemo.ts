// Proof picture for the halo meter (docs/agent-loop/forest-3d/design.md §B U1.5, U1 v2): a kit picture shown the way the GPU shows a
// card far from the camera — its straight (not premultiplied) colours and alpha averaged down by `--down` (a mip level), cut at alpha
// 0.5 and laid on grass — once raw and once after the sprite clean-up (src/areas/adventure/scene/diorama/spriteEdge.ts). The raw one
// shows the grey the painter left in the clear pixels as a pale fringe; `halo_meter.py` must score it clearly above the clean one.
// Tooling only (pngjs). Usage: npx tsx scripts/art/forest3d/spriteEdgeDemo.ts --in <png> --out <dir> [--down 4]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { PNG } from 'pngjs';
import { cleanSpriteEdge } from '../../../src/areas/adventure/scene/diorama/spriteEdge';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
const src = PNG.sync.read(readFileSync(arg('in', '')));
const out = arg('out', '.');
const down = Number(arg('down', '4'));
const GRASS = [93, 138, 60];
const PAD = 12;

/** The picture averaged down by `down`, cut at alpha 0.5 and laid on grass (with a grass border). */
function shown(px: Uint8Array): PNG {
  const w = Math.floor(src.width / down);
  const h = Math.floor(src.height / down);
  const png = new PNG({ width: w + PAD * 2, height: h + PAD * 2 });
  for (let i = 0; i < png.width * png.height; i += 1) png.data.set([...GRASS, 255], i * 4);
  for (let y = 0; y < h; y += 1)
    for (let x = 0; x < w; x += 1) {
      const sum = [0, 0, 0, 0];
      for (let dy = 0; dy < down; dy += 1)
        for (let dx = 0; dx < down; dx += 1) {
          const o = ((y * down + dy) * src.width + x * down + dx) * 4;
          for (let c = 0; c < 4; c += 1) sum[c]! += px[o + c]!;
        }
      const n = down * down;
      if (sum[3]! / n < 128) continue;
      png.data.set([sum[0]! / n, sum[1]! / n, sum[2]! / n, 255].map(Math.round), ((y + PAD) * png.width + x + PAD) * 4);
    }
  return png;
}

mkdirSync(out, { recursive: true });
const name = basename(arg('in', ''), '.png');
const raw = new Uint8Array(src.data);
const clean = new Uint8Array(src.data);
cleanSpriteEdge(clean, src.width, src.height);
writeFileSync(join(out, `${name}_raw.png`), PNG.sync.write(shown(raw)));
writeFileSync(join(out, `${name}_clean.png`), PNG.sync.write(shown(clean)));
console.log(join(out, `${name}_raw.png`), join(out, `${name}_clean.png`));
