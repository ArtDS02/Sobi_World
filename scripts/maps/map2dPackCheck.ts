// `npx tsx scripts/maps/map2dPackCheck.ts <folder of the packs> [map ...] [--review]` reads each map's web pack the way the game does
// (parsePack, bindPack) and says why the game would refuse it and quietly draw the classic map. Run it before the browser check,
// once as it is (the released maps) and once with `--review` (all maps, as the review page opens them).
import { REVIEW } from './reviewFlag';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { bindPack } from '../../src/areas/adventure/logic/map2d/bind';
import { parsePack } from '../../src/areas/adventure/logic/map2d/pack';

const [root, ...only] = process.argv.slice(2).filter((a) => a !== '--review');
if (!root) throw new Error('usage: map2dPackCheck.ts <folder of the packs> [map ...]');
let bad = 0;
const ids = only.length ? only : readdirSync(root).filter((d) => d.startsWith('map_'));
for (const id of ids) {
  const web = join(root, id, 'web');
  const map = MAPS[id];
  if (!map && !REVIEW) continue; // hidden from the released game
  const scene = REVIEW && existsSync(join(web, 'scene-review.json')) ? 'scene-review.json' : 'scene.json';
  const read = parsePack(JSON.parse(readFileSync(join(web, scene), 'utf8')));
  let problem = read.ok ? '' : read.reason;
  if (read.ok && !map) problem = 'no such map in the game';
  if (read.ok && map) {
    const bound = bindPack(read.pack, map);
    if (!bound.ok) problem = bound.reason;
    const lost = Object.values(read.pack.files).filter((f) => !existsSync(join(web, f)));
    if (lost.length) problem += ` ${lost.length} missing file(s), first ${lost[0]}`;
  }
  if (problem) bad += 1;
  console.log(`${problem ? 'FAIL' : 'PASS'} ${id} ${problem}`);
}
if (bad) process.exitCode = 1;
