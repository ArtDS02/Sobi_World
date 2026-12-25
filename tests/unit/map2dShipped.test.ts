// Decision 106: every map of the released world ships with a painted pack that fits it, and with all of its pictures.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { bindPack } from '../../src/areas/adventure/logic/map2d/bind';
import { packFiles, parsePack } from '../../src/areas/adventure/logic/map2d/pack';

const ROOT = 'public/assets/maps2d';

describe('the shipped painted maps', () => {
  it('has one pack per released map and no other', () => {
    expect(readdirSync(ROOT).sort()).toEqual(Object.keys(MAPS).sort());
  });

  it.each(Object.keys(MAPS))('%s: the pack fits the map and every picture is in the bundle', (id) => {
    const parsed = parsePack(JSON.parse(readFileSync(`${ROOT}/${id}/scene.json`, 'utf8')));
    if (!parsed.ok) throw new Error(parsed.reason);
    expect(bindPack(parsed.pack, MAPS[id]!)).toMatchObject({ ok: true });
    expect(existsSync(`${ROOT}/${id}/pictures.bin`)).toBe(true);
    const bin = readFileSync(`${ROOT}/${id}/pictures.bin`);
    const end = bin.indexOf(10);
    expect(end).toBeLessThan(65536); // the loader looks for the index in the first 64 KiB
    const index = JSON.parse(bin.subarray(0, end).toString('utf8')) as [string, number][];
    let at = end + 1;
    for (const [name, length] of index) {
      expect(bin.subarray(at + 8, at + 12).toString('latin1'), name).toBe('WEBP');
      at += length;
    }
    expect(at).toBe(bin.length);
    const have = new Set(index.map(([name]) => name));
    expect(packFiles(parsed.pack, '').filter((f) => !have.has(f.url.slice(1)))).toEqual([]);
  });
});
