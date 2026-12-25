// Deep Forest after the terrain was redrawn from the 2D painting (docs/agent-loop/map-2d/design-u5.md §A, §B3): what can be reached
// from the spawn with the element gates shut or open, no problem left on the map, and the tiles that must match the painting.
import { describe, expect, it } from 'vitest';
import { MAPS, PROPS } from '../../src/areas/adventure/logic/config/content';
import { blockedTiles, mapIssues, reachableTiles, thingsOf, WALK_TILES, type Thing } from '../../src/areas/adventure/logic/maps';

const m = MAPS.map_forest_deep!;
const index = (x: number, y: number) => y * m.cols + x;
/** The element gates and the chest each one locks away. */
const LOCKS = { gate_f2_vines: 'chest_f2_vines', gate_f2_boulder: 'chest_f2_boulder' } as const;

type Box = Pick<Thing, 'x' | 'y' | 'w' | 'h'>;

/** A thing is usable from a reached tile beside it (no corners); an exit is also walked into. */
function usable(box: Box, reach: ReadonlySet<number>, walkedInto = false): boolean {
  for (let y = box.y - 1; y <= box.y + box.h; y += 1) {
    for (let x = box.x - 1; x <= box.x + box.w; x += 1) {
      const outX = x < box.x || x >= box.x + box.w;
      const outY = y < box.y || y >= box.y + box.h;
      if ((outX && outY) || (!outX && !outY && !walkedInto)) continue;
      if (x >= 0 && y >= 0 && x < m.cols && y < m.rows && reach.has(index(x, y))) return true;
    }
  }
  return false;
}

const thing = (id: string) => thingsOf(m).find((t) => t.id === id)!;

describe('Deep Forest layout', () => {
  it('has no map problem, arrivals from the other areas included', () => {
    expect(mapIssues(m)).toEqual([]);
  });

  it('reaches everything on the open ground with every gate shut, except the two locked chests', () => {
    const shut = reachableTiles(m, m.spawn);
    // Decision 103: five creatures more; those not on guard stand where the painting was approved with them.
    expect(m.groups).toHaveLength(17);
    const stood = 'g_f2_a@14,23 g_f2_b@19,13 g_f2_d@34,23 g_f2_f@49,10 g_f2_g@19,6 g_f2_h@57,20 g_f2_i@26,29 g_f2_sleep@44,25';
    expect(m.groups.filter((g) => !g.guard && stood.includes(`${g.id}@`)).map((g) => `${g.id}@${g.x},${g.y}`).join(' ')).toBe(stood);
    expect(m.groups.filter((g) => !shut.has(index(g.x, g.y))).map((g) => g.id)).toEqual([]);
    const locked: string[] = Object.values(LOCKS);
    const open = thingsOf(m).filter((t) => t.kind !== 'gate' && !locked.includes(t.id));
    expect(open.map((t) => t.id).sort()).toEqual(
      [
        'chest_f2_hidden',
        'exit_f2_east',
        'exit_f2_south',
        'exit_f2_west',
        'lore_f2_pond',
        'map_forest_deep',
        'npc_f2_shrine',
        'spring_f2',
      ].sort(),
    );
    expect(open.filter((t) => !usable(t, shut, t.kind === 'exit')).map((t) => t.id)).toEqual([]);
    expect(m.props.map((p) => p.prop)).toEqual(['prop_adv_lm_f2']);
    for (const p of m.props) expect(usable({ ...p, ...PROPS[p.prop]! }, shut), p.prop).toBe(true);
    for (const id of locked) expect(usable(thing(id), shut), id).toBe(false);
  });

  it('each gate, opened alone, gives its own chest and not the other', () => {
    for (const [gate, chest] of Object.entries(LOCKS)) {
      const reach = reachableTiles(m, m.spawn, new Set([gate]));
      for (const other of Object.values(LOCKS)) expect(usable(thing(other), reach), `${gate} / ${other}`).toBe(other === chest);
    }
  });

  it('leaves no walkable tile that nobody reaches with every gate open', () => {
    const all = new Set<string>(Object.keys(LOCKS));
    const reach = reachableTiles(m, m.spawn, all);
    const orphans = blockedTiles(m, all).flatMap((blocked, i) => (blocked || reach.has(i) ? [] : [`${i % m.cols},${Math.floor(i / m.cols)}`]));
    expect(orphans).toEqual([]);
  });

  it('matches the painting: footings and the stream block, the painted ground is walked, two objects stand where the picture has them', () => {
    const walkable = (at: string) => {
      const [x, y] = at.split(',').map(Number) as [number, number];
      return WALK_TILES.has(m.terrain[y]![x]!);
    };
    // Trunk and stone footings of the picture (the pinned tiles of terrain.py).
    const footings = '10,2 12,2 13,2 9,3 9,4 13,4 10,5 12,5 13,5 47,16 30,24 6,25 7,25 10,25 30,25 9,26 10,26 10,32'.split(' ');
    expect(footings.filter(walkable)).toEqual([]);
    // Painted water that the older layout let the walker cross, and painted earth that it blocked.
    expect('20,23 21,23 22,23 28,23 23,29 23,32'.split(' ').filter(walkable)).toEqual([]);
    expect('21,2 5,17 26,24 59,21 51,26 29,31'.split(' ').filter((at) => !walkable(at))).toEqual([]);
    expect(m.terrain.join('').split('').filter((c) => WALK_TILES.has(c))).toHaveLength(1144);
    expect([m.cols, m.rows, m.terrain.length]).toEqual([64, 36, 36]);
    expect(m.springs).toEqual([{ id: 'spring_f2', x: 6, y: 26 }]);
    expect(m.props).toEqual([{ prop: 'prop_adv_lm_f2', x: 10, y: 3 }]);
  });
});
