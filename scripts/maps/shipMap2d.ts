// `npx tsx scripts/maps/shipMap2d.ts`: puts the finished layered 2D maps into the game. For every map of the game it
// reads the reviewed web pack under art_inbox/ and writes public/assets/maps2d/<map id>/scene.json (the checked scene, minified) and
// pictures.bin (every picture the scene names, one after the other; the first line is the index [[file, bytes], …], as
// scene/map2d/packPictures.ts reads it). Run it again after `scripts/art/map2d/repack.py` changed a pack.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { bindPack } from '../../src/areas/adventure/logic/map2d/bind';
import { trimPack, type RawPack } from './trimPack';
import { packFiles, parsePack } from '../../src/areas/adventure/logic/map2d/pack';

const FROM = 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09';
const TO = 'public/assets/maps2d';
const write = (file: string, data: string | Buffer) => {
  if (!existsSync(file) || !readFileSync(file).equals(Buffer.from(data))) writeFileSync(file, data);
};

let total = 0;
for (const map of Object.values(MAPS)) {
  const folder = join(FROM, map.id, 'web');
  // The maps joined to one of the maps of decision 101 have their whole ground and exits in the second file.
  const scene = ['scene-review.json', 'scene.json'].map((n) => join(folder, n)).find(existsSync)!;
  const raw = trimPack(JSON.parse(readFileSync(scene, 'utf8')) as RawPack, map);
  const parsed = parsePack(raw);
  if (!parsed.ok) throw new Error(`${map.id}: ${parsed.reason}`);
  const bound = bindPack(parsed.pack, map);
  if (!bound.ok) throw new Error(`${map.id}: ${bound.reason}`);
  const names = [...new Set(packFiles(parsed.pack, '').map((f) => f.url.slice(1)))].sort();
  const data = names.map((n) => readFileSync(join(folder, n)));
  const index = Buffer.from(`${JSON.stringify(names.map((n, i) => [n, data[i]!.length]))}\n`);
  if (index.length > 65536) throw new Error(`${map.id}: the index is too long for the loader`);
  const out = join(TO, map.id);
  mkdirSync(out, { recursive: true });
  const bin = Buffer.concat([index, ...data]);
  write(join(out, 'scene.json'), `${JSON.stringify(raw)}\n`);
  write(join(out, 'pictures.bin'), bin);
  total += bin.length;
  console.log(`${map.id}: ${names.length} pictures, ${(bin.length / 1e6).toFixed(1)} MB`);
}
console.log(`total ${(total / 1e6).toFixed(1)} MB`);
