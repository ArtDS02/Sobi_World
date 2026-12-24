// The pictures of the creatures (decision 103): seen together they never lie over each other, and never hide what the party came for.
import { expect, it, vi } from 'vitest';

/** Pairs no chest or creature can mend: a niche one tile deep behind its gate, a portal beside a way out or a gate. */
const FIXED = [
  'map_forest_heart: chest_f3_root gate_f3_shadow',
  'map_mountain_mine: chest_m2_flooded gate_m2_water',
  'map_mountain_mine: chest_m2_niche gate_m2_lightning',
  'map_ruins_sanctum: map_ruins_sanctum exit_r3_west',
  'map_storm_landing: gate_s1_cable map_storm_landing',
];
/** Guards whose way is too narrow for all their feet: at most two tiles of the stance over the edge. */
const NARROW = ['g_t1_h'];

/** Chests left at their first place although the picture shows water or cliff there. */
const ON_PAINT = ['chest_c5_hidden', 'chest_l1_pocket', 'chest_n1_nook', 'chest_n1_ridge', 'chest_n3_island', 'chest_s3_a', 'chest_t2_a', 'chest_t3_hidden'];

it.each([['released', false, 18], ['review', true, 41]] as const)('%s world: no picture over another, no thing hidden', async (_name, review, count) => {
  vi.resetModules();
  if (review) (await import('../../src/areas/adventure/logic/config/reviewScope')).selectTrial('map_forest_edge');
  const { MAP_LIST } = await import('../../src/areas/adventure/logic/config/content');
  const { crowding, offGround, outside, MOST_OUT } = await import('../../scripts/maps/foeBoxes');
  expect(MAP_LIST).toHaveLength(count);
  expect(MAP_LIST.flatMap((m) => crowding(m).map((c) => `${m.id}: ${c.ids.join(' ')}`)).filter((c) => !FIXED.includes(c))).toEqual([]);
  // Every creature is whole inside the frame of the map, whichever its pool draws.
  expect(MAP_LIST.flatMap((m) => m.groups.filter((g) => outside(m, g, g, g.face ?? 'right') > MOST_OUT).map((g) => `${m.id}: ${g.id}`))).toEqual([]);
  // Nobody stands on what the picture shows as water, a fall, a cliff or cloud, though it can be walked on.
  const painted = (await import('../../scripts/maps/placeFoesPainted.json')).default as Record<string, number[][]>;
  const on = (m: { id: string }, p: { x: number; y: number }) => painted[m.id]!.some(([x, y]) => x === p.x && y === p.y);
  expect(MAP_LIST.flatMap((m) => m.groups.filter((g) => on(m, g)).map((g) => `${m.id}: ${g.id}`))).toEqual([]);
  // With all of its feet, not only the middle of it: the picture is that of the review world, the released one walls off a few of its tiles.
  const over = MAP_LIST.flatMap((m) => m.groups.map((g) => ({ id: g.id, n: offGround(m, g, g, g.face ?? 'right', (x, y) => on(m, { x, y })) }))).filter((o) => o.n);
  if (review) expect(over.filter((o) => !NARROW.includes(o.id) || o.n > 2)).toEqual([]);
  expect(MAP_LIST.flatMap((m) => m.chests.filter((c) => on(m, c)).map((c) => c.id)).filter((id) => !ON_PAINT.includes(id))).toEqual([]);
});

it('measures the pictures: side by side is fine, one behind the other is not, and the one in front is not hidden', async () => {
  const { foePic, hidden } = await import('../../scripts/maps/foeBoxes');
  const { MAP_LIST } = await import('../../src/areas/adventure/logic/config/content');
  const wolf = MAP_LIST.flatMap((m) => m.groups).find((g) => g.kind === 'normal' && !g.disguise)!;
  const boss = MAP_LIST.flatMap((m) => m.groups).find((g) => g.kind === 'boss')!;
  const at = (g: typeof wolf, x: number, y: number) => foePic(g, { x, y }, 'right');
  expect(hidden(at(wolf, 5, 5), at(wolf, 10, 5))).toBe(0);
  expect(hidden(at(wolf, 5, 5), at(wolf, 5, 6))).toBeGreaterThan(0.3);
  // Behind a boss a small one is lost; before it, it hides little of the boss.
  expect(hidden(at(wolf, 5, 5), at(boss, 5, 6))).toBeGreaterThan(0.8);
  expect(hidden(at(wolf, 5, 7), at(boss, 5, 6))).toBeLessThan(0.2);
});
