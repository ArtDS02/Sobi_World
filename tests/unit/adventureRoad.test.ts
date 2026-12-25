// The main road asks for the fights it always asked for (decisions 091, 103): the guardian where it locks the way on, the boss at the end
// of a zone, and never another creature on guard; and a guarded way is no crowd.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { MapGroup } from '../../src/areas/adventure/logic/config/content';

async function load(review: boolean) {
  vi.resetModules();
  if (review) (await import('../../src/areas/adventure/logic/config/reviewScope')).selectTrial('map_forest_edge');
  const { MAPS, MAP_LIST, ZONE_LIST } = await import('../../src/areas/adventure/logic/config/content');
  const { mustFight } = await import('../../scripts/maps/roadFights');
  return { MAPS, MAP_LIST, ZONE_LIST, mustFight };
}

/** The groups that hold touching tiles, together. */
function ways(guards: readonly MapGroup[]): MapGroup[][] {
  const left = [...guards];
  const out: MapGroup[][] = [];
  const touch = (a: MapGroup, b: MapGroup) => a.guard!.cells.some(([x, y]) => b.guard!.cells.some(([p, q]) => Math.max(Math.abs(x - p), Math.abs(y - q)) <= 1));
  while (left.length) {
    const run = [left.pop()!];
    for (const a of run) for (let i = left.length - 1; i >= 0; i -= 1) if (touch(a, left[i]!)) run.push(...left.splice(i, 1));
    out.push(run);
  }
  return out;
}

describe.each([['released', false], ['review', true]] as const)('the main road, %s world', (_name, review) => {
  let w: Awaited<ReturnType<typeof load>>;
  beforeAll(async () => {
    w = await load(review);
  }, 60_000);

  it('asks for no fight but the guardian that locks the way, or the boss', () => {
    for (const zone of w.ZONE_LIST)
      zone.maps.forEach((id, i) => {
        const map = w.MAPS[id]!;
        const to = zone.maps[i + 1] ?? null;
        const locked = !to || map.exits.find((e) => e.to === to)!.lock === 'guardian';
        const want = locked ? [map.groups.find((g) => g.kind === 'elite' || g.kind === 'boss')!.id] : [];
        expect(w.mustFight(map, to, w.MAPS[zone.maps[i - 1] ?? ''] ?? null), id).toEqual(want);
      });
  });

  it('makes the groups added to fill an area (`_w1`…) light: one creature, the lowest corruption', () => {
    const added = w.MAP_LIST.flatMap((m) => m.groups).filter((g) => /_w\d+$/.test(g.id));
    expect(added.length).toBeGreaterThan(20);
    for (const g of added) expect([g.kind, g.corruption, ...g.pool.map((p) => p.enemies.length)], g.id).toEqual(['normal', undefined, ...g.pool.map(() => 1)]);
  });

  it('puts at most three groups on one way to a chest', () => {
    for (const map of w.MAP_LIST)
      for (const c of map.chests) for (const run of ways(map.groups.filter((g) => g.guard?.of.includes(c.id)))) expect(run.length, `${map.id} ${c.id}`).toBeLessThanOrEqual(3);
  });
});

it('sees a guard that bars the road', async () => {
  const { MAPS, ZONE_LIST, mustFight } = await load(false);
  const zone = ZONE_LIST[0]!;
  const map = structuredClone(MAPS[zone.maps[0]!]!);
  const other = map.groups.find((g) => g.guard && g.kind === 'normal')!;
  const around: [number, number][] = [[0, -1], [-1, 0], [1, 0], [0, 1]].map(([dx, dy]) => [map.spawn.x + dx!, map.spawn.y + dy!]);
  other.guard = { cells: around, of: other.guard!.of };
  expect(mustFight(map, zone.maps[1]!, null)).toContain(other.id);
});
