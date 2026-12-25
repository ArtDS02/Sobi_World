// Decision 107 joined 23 areas to the 18 released ones, which moved a few tiles and exits of the old areas: a save made before must
// load whole, and a party that was out there must be able to go on.
import { describe, expect, it } from 'vitest';
import { parseWorldSave } from '../../src/app/saveCodec';
import { startRun } from '../../src/areas/adventure/logic/actions/start';
import { MAPS, MAP_LIST, ZONE_LIST } from '../../src/areas/adventure/logic/config/content';
import { reachableTiles, tileCenter, walkableOf } from '../../src/areas/adventure/logic/maps';
import { settleWalker } from '../../src/areas/adventure/logic/simulate';
import { adventureOf, withAdventure } from '../../src/areas/adventure/logic/save/lens';
import { canStand } from '../../src/systems/character';
import { T0, adventureWorld, ctxAt, err, keys, ok, squad, strong } from './adventureKit';

const NEW = ['zone_darklamp', 'zone_sleepless', 'zone_storm', 'zone_turtle'];
/** One area of each new region that a gate of the story opens, and what has to be beaten first. */
const trip = (zoneId: string, cleared: Record<string, number>) => {
  const w = strong(adventureWorld(), 30);
  return startRun(withAdventure(w, { ...adventureOf(w), cleared }), { zoneId, keys, roster: squad }, ctxAt(T0));
};

describe('the regions opened by decision 107', () => {
  it('each opens after the region before it, and not sooner', () => {
    for (const id of NEW) {
      const zone = ZONE_LIST.find((z) => z.id === id)!;
      expect(err(trip(id, {})), id).toBe('ZONE_NOT_CLEARED');
      const run = adventureOf(ok(trip(id, { [zone.requiresCleared!]: 1 }))).run!;
      expect(run.mapId, id).toBe(zone.maps[0]);
    }
  });

  it('a party saved out on any tile of any area stands on good ground when the save is loaded', () => {
    const w = ok(startRun(strong(adventureWorld()), { zoneId: 'zone_forest', keys, roster: squad }, ctxAt(T0)));
    const a = adventureOf(w);
    for (const map of MAP_LIST) {
      const open = reachableTiles(map, map.spawn, new Set(map.gates.map((g) => g.id)));
      const walk = walkableOf(map);
      for (let i = 0; i < map.cols * map.rows; i += 5) {
        if (open.has(i)) continue;
        const run = { ...a.run!, zoneId: map.zoneId, mapId: map.id, ...tileCenter(map, i % map.cols, Math.floor(i / map.cols)) };
        const out = settleWalker({ ...a, run }).run!;
        if (out.x !== run.x || out.y !== run.y) expect(canStand({ x: out.x, y: out.y }, walk), `${map.id} ${i}`).toBe(true);
        else expect(canStand({ x: out.x, y: out.y }, walkableOf(map, new Set(map.gates.map((g) => g.id)))), `${map.id} ${i}`).toBe(true);
      }
    }
  });

  it('a trip under way in an old area survives saving and loading, with what was beaten', () => {
    for (const id of ['map_ruins_hall', 'map_ruins_sanctum', 'map_coast_reef', 'map_coast_cove', 'map_mountain_peak']) {
      const map = MAPS[id]!;
      const w = strong(adventureWorld());
      const cleared = { zone_forest: 2, zone_mountain: 1, zone_ruins: 1, zone_coast: 1 };
      const begun = ok(startRun(withAdventure(w, { ...adventureOf(w), cleared }), { zoneId: 'zone_forest', keys, roster: squad }, ctxAt(T0)));
      const a = adventureOf(begun);
      const saved = withAdventure(begun, { ...a, run: { ...a.run!, zoneId: map.zoneId, mapId: id, ...tileCenter(map, map.spawn.x, map.spawn.y) } });
      const back = parseWorldSave(JSON.stringify(saved));
      if (!back.ok) throw new Error(id);
      expect(back.repairedAreas, id).toBeFalsy();
      expect(adventureOf(back.save).cleared).toEqual(cleared);
      expect(adventureOf(back.save).run?.mapId).toBe(id);
    }
  });
});
