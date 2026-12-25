import { describe, expect, it } from 'vitest';
import { offEdge, standingShift, startTrail } from '../../src/areas/adventure/logic/partyTrail';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { walkableOf } from '../../src/areas/adventure/logic/maps';
import { canStand, type Walkable } from '../../src/systems/character';

const LONG = 3.5 * 52;
const bridge: Walkable = { bounds: { x: 0, y: 0, width: 400, height: 400 }, obstacles: [{ x: 0, y: 100, width: 180, height: 200 }, { x: 240, y: 100, width: 160, height: 200 }], halfW: 8, halfH: 5 };

describe('the companions stay on the way', () => {
  it('lays the first trail behind the leader, over free ground only', () => {
    const trail = startTrail({ x: 210, y: 350 }, 'down', LONG, bridge);
    expect(trail[0]).toEqual({ x: 210, y: 350 });
    expect(trail.at(-1)!.y).toBeLessThan(210); // up the bridge, behind its back
    for (const p of trail) expect(canStand(p, bridge)).toBe(true);
  });

  it('holds for every entrance and every portal of every map', () => {
    for (const map of Object.values(MAPS)) {
      const w = walkableOf(map);
      for (const s of map.spawns ?? []) {
        const at = { x: (s.x + 0.5) * map.tile, y: (s.y + 0.5) * map.tile };
        const trail = startTrail(at, s.facing ?? 'down', LONG, w);
        for (const p of trail.slice(1)) expect(canStand(p, w), `${map.id} ${s.id}`).toBe(true);
        expect(trail.length, `${map.id} ${s.id}`).toBeGreaterThan(10);
      }
    }
  });

  it('keeps a body off the edge, and in the middle of a way narrower than it', () => {
    expect(offEdge({ x: 188, y: 200 }, 26, bridge)).toBeCloseTo(18);
    expect(offEdge({ x: 232, y: 200 }, 26, bridge)).toBeCloseTo(-18);
    expect(offEdge({ x: 210, y: 200 }, 26, bridge)).toBeCloseTo(0);
    expect(offEdge({ x: 200, y: 200 }, 40, bridge)).toBeCloseTo(10);
    expect(offEdge({ x: 200, y: 350 }, 26, bridge)).toBeCloseTo(0);
    expect(standingShift({ x: 232, y: 200 }, 40, bridge)).toBe(0);
  });
});
