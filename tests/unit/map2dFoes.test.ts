import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { drawnFacing, mustFlip } from '../../src/areas/adventure/logic/map2d/foeFacing';
import { packFoeFor, speciesArt } from '../../src/areas/adventure/logic/map2d/foes';
import { parsePack, type Pack } from '../../src/areas/adventure/logic/map2d/pack';

const files = Object.fromEntries(['nen', 'bong-phong-an', 'tha-hoa', 'sang', 'toi-ria', 'quai-g1', 'bong-g1', 'quai-g2', 'bong-g2'].map((n) => [n, `${n}.png`]));
const piece = (key: string, monster: string) => ({ key, x: 30, y: 25, ax: 4, ay: 8, w: 8, h: 8, layer: 2, monster });
const pack = (): Pack => ({
  width: 40,
  height: 30,
  cell: 10,
  walk: ['1111', '1111', '1111'],
  walkOpen: ['1111', '1111', '1111'],
  hiddenArea: [],
  start: [5, 5],
  pieces: [piece('quai-g1', 'g1'), piece('quai-g2', 'g2')],
  monsters: [
    { id: 'g1', key: 'quai-g1', shadow: 'bong-g1', sx: 1, sy: 2, species: 'ember_fox' },
    { id: 'g2', key: 'quai-g2', shadow: 'bong-g2', sx: 3, sy: 4 },
  ],
  files,
});

describe('packFoeFor', () => {
  it('knows the art id of a species', () => {
    expect(speciesArt('ember_fox')).toBe('enemy_ember_fox');
  });

  it('gives the baked picture only for the group and the species baked there', () => {
    const p = pack();
    expect(packFoeFor(p, 'g1', 'enemy_ember_fox')?.piece.key).toBe('quai-g1');
    expect(packFoeFor(p, 'g1', 'enemy_forest_wolf')).toBeNull();
    expect(packFoeFor(p, 'g_other', 'enemy_ember_fox')).toBeNull();
  });

  it('draws the game art when the pack does not name the species', () => {
    expect(packFoeFor(pack(), 'g2', 'enemy_ember_fox')).toBeNull();
  });

  it('keeps the species through parsePack', () => {
    const r = parsePack(pack());
    expect(r.ok && r.pack.monsters[0]?.species).toBe('ember_fox');
  });
});

describe('map2d foes: which way a picture looks', () => {
  it('is declared for every species any group of any map can draw', () => {
    // The file itself: the game's own list leaves out the zones still under review.
    const { maps } = JSON.parse(readFileSync('content/adventure/maps.json', 'utf8')) as { maps: { groups: { pool: { enemies: string[] }[] }[] }[] };
    const arts = new Set(maps.flatMap((m) => m.groups.flatMap((g) => g.pool.flatMap((p) => p.enemies))));
    expect(arts.size).toBeGreaterThan(60);
    expect([...arts].filter((a) => drawnFacing(a) === null)).toEqual([]);
  });

  it('mirrors a picture only when it was drawn looking the other way', () => {
    expect(mustFlip('enemy_salt_gull', 'left')).toBe(false);
    expect(mustFlip('enemy_salt_gull', 'right')).toBe(true);
    expect(mustFlip('enemy_soot_cat', 'left')).toBe(true);
    expect(mustFlip('enemy_soot_cat', 'right')).toBe(false);
  });
});
