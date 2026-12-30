// Admin "Bản đồ › Adventure": moving a thing of a painted area (tools/admin/adventure{Spots,Rules,Ground}.ts) and what the game does with it.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ADVENTURE_CONTENT, MAPS, MAP_LIST, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { gridRows } from '../../src/areas/adventure/logic/ground';
import { objectKey } from '../../src/areas/adventure/logic/map2d/bind';
import { parsePack, type Pack } from '../../src/areas/adventure/logic/map2d/pack';
import { placeObjects } from '../../src/areas/adventure/logic/map2d/placeObjects';
import { besideThing } from '../../src/app/devAdventureLayout';
import { layoutPreview } from '../../src/app/devLayoutPreview';
import { cutProblems, gridWords, recut, thingCells, type Solid } from '../../tools/admin/adventureGround';
import { groundProblems, spotProblems } from '../../tools/admin/adventureRules';
import { isSpots, lockOf, movedKeys, sameThings, spotsOf, withSpots } from '../../tools/admin/adventureSpots';

const packOf = (id: string): Pack => {
  const read = parsePack(JSON.parse(readFileSync(`public/assets/maps2d/${id}/scene.json`, 'utf8')));
  if (!read.ok) throw new Error(read.reason);
  return read.pack;
};
const MAP = MAPS.map_forest_edge!;
const PACK = packOf(MAP.id);
const GRID = ADVENTURE_CONTENT.walk.maps[MAP.id]!;
const CHEST = 'chests:chest_f1_grove';
/** Every picture solid all over: enough to know where a foot is. */
const full: Solid = (_picture, w, h) => new Uint8Array(w * h).fill(1);
const to = (map: AreaMap, key: string, x: number, y: number) => withSpots(map, { ...spotsOf(map), [key]: [x, y] });

afterEach(() => vi.unstubAllGlobals());

describe('the positions of an area', () => {
  it('read and written back change nothing, on every map', () => {
    for (const map of MAP_LIST) expect(withSpots(map, spotsOf(map))).toEqual(map);
  });
  it('move one thing only', () => {
    const after = to(MAP, CHEST, 13, 32);
    expect(movedKeys(spotsOf(MAP), spotsOf(after))).toEqual([CHEST]);
    expect({ ...after, chests: 0 }).toEqual({ ...MAP, chests: 0 });
  });
  it('refuse a broken draft and a different set of things', () => {
    expect(isSpots({ [CHEST]: [1.5, 2] })).toBe(false);
    expect(isSpots({ 'gates:x': [1, 2] })).toBe(false);
    expect(sameThings(spotsOf(MAP), { ...spotsOf(MAP), 'chests:nope': [1, 1] })).toBe(false);
  });
  it('keep guards and bosses in place', () => {
    for (const map of MAP_LIST) {
      for (const g of map.groups.filter((x) => x.guard || x.kind === 'boss' || x.kind === 'elite')) expect(lockOf(map, { glows: [] }, `groups:${g.id}`)).not.toBeNull();
    }
    expect(lockOf(MAP, PACK, CHEST)).toBeNull();
  });
});

describe('the rules', () => {
  it('pass a good place', () => expect(spotProblems(MAP, to(MAP, CHEST, 13, 32), MAP_LIST)).toEqual([]));
  it('refuse a wall and a creature beside the way in', () => {
    const y = MAP.terrain.findIndex((r) => r.includes('#'));
    expect(spotProblems(MAP, to(MAP, CHEST, MAP.terrain[y]!.indexOf('#'), y), MAP_LIST)).not.toEqual([]);
    const free = MAP.groups.find((g) => !lockOf(MAP, PACK, `groups:${g.id}`))!;
    expect(spotProblems(MAP, to(MAP, `groups:${free.id}`, MAP.spawn.x + 1, MAP.spawn.y), MAP_LIST).join()).toContain('quá gần chỗ người chơi bước vào');
  });
  it('find a chest walled in on the cut ground', () => {
    const shut = { ...GRID, rows: gridWords(gridRows(GRID.rows).map((r) => '0'.repeat(r.length))) };
    expect(groundProblems(MAP, GRID, MAP, GRID, MAP_LIST)).toEqual([]);
    expect(groundProblems(MAP, GRID, MAP, shut, MAP_LIST).join()).toContain('không còn đường tới');
  });
});

describe('the walk grid', () => {
  it('is written the way it was read, on every map', () => {
    for (const grid of Object.values(ADVENTURE_CONTENT.walk.maps)) expect(gridWords(gridRows(grid.rows))).toEqual(grid.rows);
  });
  it('blocks the new place of a chest and frees the old', () => {
    const after = to(MAP, CHEST, 13, 32);
    const next = recut(MAP, after, PACK, GRID, full);
    const cells = gridRows(next.rows).join('');
    const key = objectKey('chest', 'chest_f1_grove');
    const now = thingCells(after, PACK, full).get(key)!;
    expect(now.every((i) => cells[i] === '0')).toBe(true);
    expect(thingCells(MAP, PACK, full).get(key)!.filter((i) => !now.includes(i)).some((i) => cells[i] === '1')).toBe(true);
    expect(cutProblems(MAP, after, GRID, next)).toEqual([]);
    expect(cutProblems(MAP, after, GRID, GRID)).not.toEqual([]); // the new place still open
  });
  it('stays as it is when only a creature moved', () => {
    const free = MAP.groups.find((g) => !g.guard && g.kind === 'normal')!;
    expect(recut(MAP, to(MAP, `groups:${free.id}`, free.x + 1, free.y), PACK, GRID, full).rows).toEqual(GRID.rows);
  });
  it('may not change away from the moved thing', () => {
    const rows = gridRows(GRID.rows);
    const y = rows.findIndex((r) => r.includes('1'));
    const bad = { ...GRID, rows: gridWords(rows.map((r, i) => (i === y ? r.replace('1', '0') : r))) };
    expect(cutProblems(MAP, to(MAP, CHEST, 13, 32), GRID, bad).join()).toContain('không có vật nào dời');
  });
});

describe('in the game', () => {
  it('a pack is drawn as it was baked until a thing moves, then on its tile', () => {
    expect(placeObjects(PACK, MAP)).toBe(PACK);
    const moved = placeObjects(PACK, to(MAP, CHEST, 13, 32)).objects!.filter((o) => o.id === 'chest_f1_grove');
    expect(moved.length).toBeGreaterThan(0);
    expect(moved.every((o) => o.chan[0] === 540 && o.chan[1] === 1320)).toBe(true);
  });
  it('the trial replaces one area and its grid, and leaves the others', () => {
    const token = '11111111-1111-4111-8111-111111111111';
    const map = to(MAP, CHEST, 13, 32);
    const text = JSON.stringify({ area: 'adventure', value: { map, ground: { rows: ['x'], seams: {} }, near: [540, 1320] } });
    vi.stubGlobal('sessionStorage', { getItem: (k: string) => (k === `sobi-admin:layout-preview:${token}` ? text : null) });
    const got = layoutPreview(`?draft=${token}`);
    expect([got.area, got.map]).toEqual(['sobi_adventure', { id: MAP.id, near: [540, 1320] }]);
    const maps = got.files['adventure/maps.json']!({ maps: [{ id: 'other' }, { id: MAP.id }] }) as { maps: AreaMap[] };
    expect(maps.maps[0]).toEqual({ id: 'other' });
    expect(spotsOf(maps.maps[1]!)[CHEST]).toEqual([13, 32]);
    expect(got.files['adventure/walk.json']!({ cell: 10, maps: { other: 1, [MAP.id]: 2 } })).toEqual({ cell: 10, maps: { other: 1, [MAP.id]: { rows: ['x'], seams: {} } } });
  });
  it('the party is set down near the thing', () => {
    const p = besideThing(MAP, { x: 660, y: 1320 });
    expect(Math.hypot(p.x - 660, p.y - 1320)).toBeLessThan(200);
  });
});
