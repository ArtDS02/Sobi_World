// The review page numbers and colours every map by its arc: none may be left out, and none may cover another on the big sheet.
import { expect, it } from 'vitest';
import mapsFile from '../../content/adventure/maps.json';
import { mapOrder, numberOf, regionNamed, regionOf, regions, spots } from '../../tools/admin/adventureReview/arcs';

const MAPS = Object.fromEntries(mapsFile.maps.map((m) => [m.id, m]));

it('gives every map one number, a region and a place of its own size', () => {
  expect([...mapOrder].sort()).toEqual(Object.keys(MAPS).sort());
  expect(new Set(mapOrder).size).toBe(mapOrder.length);
  expect(numberOf('map_forest_edge')).toBe(1);
  expect(regionOf('map_storm_isles')?.arc).toBe(4);
  expect(spots.map((s) => s.id).sort()).toEqual([...mapOrder].sort());
  for (const s of spots) expect([s.id, s.cols, s.rows]).toEqual([s.id, MAPS[s.id]!.cols, MAPS[s.id]!.rows]);
});

it('keeps the maps apart on the sheet, and the colours of the regions distinct', () => {
  for (const [i, a] of spots.entries()) for (const b of spots.slice(i + 1)) {
    const apart = a.x + a.cols <= b.x || b.x + b.cols <= a.x || a.y + a.rows <= b.y || b.y + b.rows <= a.y;
    expect([a.id, b.id, apart]).toEqual([a.id, b.id, true]);
  }
  expect(new Set(regions.map((r) => r.color)).size).toBe(regions.length);
});

it('finds the region of a creature by its short name', () => {
  expect(['Rừng', 'Núi', 'Biển', 'Tàn Tích', 'Đảo Mai Rùa', 'Thành Đèn Tắt'].map((n) => regionNamed(n)?.zone)).toEqual(['zone_forest', 'zone_mountain', 'zone_coast', 'zone_ruins', 'zone_turtle', 'zone_darklamp']);
  expect(regionNamed('Hồi cuối')).toBeUndefined();
});
