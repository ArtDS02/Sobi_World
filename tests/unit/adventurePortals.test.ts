// Portals and ways out (owner, 1.1): a portal stands only beside a boss and sleeps until that boss falls; what an old save remembers of
// other portals does no harm; every way out leads to its counterpart, a step inside, facing in; the black sheet between two areas.
import { readFileSync } from 'node:fs';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { returnToCamp, startRun } from '../../src/areas/adventure/logic/actions/run';
import { canStartAt, portalArrival, portalLit } from '../../src/areas/adventure/logic/actions/trip';
import { AB, MAPS, MAP_LIST, ZONE_LIST } from '../../src/areas/adventure/logic/config/content';
import { exitSide, keeperOf } from '../../src/areas/adventure/logic/keeper';
import { distanceToThing, mapProblems, thingsOf, tileCenter, walkableOf } from '../../src/areas/adventure/logic/maps';
import { discovery } from '../../src/areas/adventure/logic/progress';
import { adventureOf, withAdventure } from '../../src/areas/adventure/logic/save/lens';
import { createMapCurtain, HOLD_MAX_MS } from '../../src/areas/adventure/ui/mapCurtain';
import { SHOTS, worldMapVm } from '../../src/areas/adventure/ui/worldMapVm';
import { canStand } from '../../src/systems/character';
import { trimPack, type RawPack } from '../../scripts/maps/trimPack';
import { installFakeDocument, type FakeEl } from './exploreHudDom';
import { T0, adventureWorld, ctxAt, err, keys, ok, squad, strong } from './adventureKit';

const key = (id: string) => `${id}/${keeperOf(MAPS[id]!)!.id}`;
const cleared = Object.fromEntries(ZONE_LIST.map((z) => [z.id, 1]));
const world = (over: object = {}) => {
  const w = strong(adventureWorld());
  return withAdventure(w, { ...adventureOf(w), ...over });
};

describe('portals', () => {
  it('stand in the areas with a boss and nowhere else, close to it', () => {
    for (const m of MAP_LIST) {
      const keeper = keeperOf(m);
      expect(!!m.portal, m.id).toBe(!!keeper);
      if (keeper) expect(Math.hypot(keeper.x - m.portal!.x - 0.5, keeper.y - m.portal!.y - 0.5), m.id).toBeLessThan(9);
    }
  });
  it('sleep until their keeper falls; the lists of an older save light nothing', () => {
    const old = world({ cleared, activePortals: MAP_LIST.map((m) => m.id) });
    for (const m of MAP_LIST) expect(portalLit(old, adventureOf(old), m.id), m.id).toBe(false);
    const w = world({ cleared, beaten: [key('map_forest_falls')] });
    expect(MAP_LIST.filter((m) => portalLit(w, adventureOf(w), m.id)).map((m) => m.id)).toEqual(['map_forest_falls']);
  });
  it('a trip starts at the entrance of an open region or at a lit portal, right in front of it', () => {
    const w = world({ cleared, beaten: MAP_LIST.filter((m) => m.portal).map((m) => key(m.id)) });
    for (const m of MAP_LIST) {
      const first = ZONE_LIST.some((z) => z.maps[0] === m.id);
      expect(canStartAt(w, adventureOf(w), m.id), m.id).toBe(first || !!m.portal);
      const go = startRun(w, { zoneId: m.zoneId, mapId: m.id, keys, roster: squad }, ctxAt(T0));
      if (!first && !m.portal) {
        expect(err(go)).toBe('PORTAL_INACTIVE');
        continue;
      }
      const run = adventureOf(ok(go)).run!;
      if (first) expect({ x: run.x, y: run.y }).toEqual(tileCenter(m, m.spawn.x, m.spawn.y));
      else expect(distanceToThing(m, run, thingsOf(m).find((t) => t.kind === 'portal')!), m.id).toBeLessThanOrEqual(AB.explore.reach);
      expect(canStand(portalArrival(m), walkableOf(m)), m.id).toBe(true);
      expect(adventureOf(ok(returnToCamp(ok(go), ctxAt(T0)))).run!.result).toBe('retreat'); // the way home needs no portal
    }
  });
  it('count in the discovery of an area that has one only', () => {
    const a = adventureOf(world({ beaten: [key('map_forest_heart')] }));
    const before = discovery({ ...a, beaten: [] }, ['map_forest_heart']);
    expect(discovery(a, ['map_forest_heart'])).toMatchObject({ total: before.total, found: before.found + 1 });
  });
  it('the area check wants the boss and the portal together', () => {
    const heart = MAPS.map_forest_heart!;
    expect(mapProblems({ ...heart, portal: undefined }).join()).toContain('keeps no portal');
    expect(mapProblems({ ...MAPS.map_forest_edge!, portal: heart.portal }).join()).toContain('no boss to keep it');
  });
});

describe('ways out', () => {
  it('land a step or a few inside the area they lead to, near a way back, on free ground, never on a portal', () => {
    for (const m of MAP_LIST)
      for (const e of m.exits) {
        const to = MAPS[e.to]!;
        const at = tileCenter(to, e.arriveX, e.arriveY);
        const near = Math.min(...to.exits.map((x) => distanceToThing(to, at, x)));
        expect(near, `${m.id} ${e.id}`).toBeLessThan(5 * to.tile);
        expect(to.exits.some((x) => distanceToThing(to, at, x) < to.tile * 0.3), `${m.id} ${e.id} bounces back`).toBe(false);
        if (to.portal) expect(distanceToThing(to, at, { ...to.portal, w: 2, h: 2 }), `${m.id} ${e.id}`).toBeGreaterThan(to.tile);
      }
  });
  it('lead off the nearest edge', () => {
    const map = { cols: 64, rows: 36 };
    expect([{ x: 63, y: 20, w: 1, h: 2 }, { x: 0, y: 20, w: 1, h: 3 }, { x: 36, y: 0, w: 2, h: 1 }, { x: 43, y: 35, w: 4, h: 1 }].map((e) => exitSide(map, e))).toEqual(['right', 'left', 'up', 'down']);
  });
  it('the shipped packs picture no doorway, and a portal only where the map has it', () => {
    for (const m of MAP_LIST) {
      const raw = JSON.parse(readFileSync(`public/assets/maps2d/${m.id}/scene.json`, 'utf8')) as RawPack;
      expect(raw.objects!.some((o) => o.kind === 'exit' && o.state === 'open'), m.id).toBe(false);
      expect(raw.objects!.filter((o) => o.kind === 'portal').map((o) => o.chan), m.id).toEqual(m.portal ? [0, 1].map(() => [(m.portal!.x + 1) * 40, (m.portal!.y + 2) * 40]) : []);
      expect(raw.pieces.some((p) => p.group === 'cong-vom'), m.id).toBe(false);
      expect(trimPack(raw, m)).toEqual(raw);
    }
  });
});

describe('the large map', () => {
  it('names only what was walked in, and lights only what one may go to', () => {
    const w = world({ cleared, beaten: [key('map_forest_heart')], explored: { map_forest_hollow: 'f' } });
    const run = adventureOf(ok(startRun(w, { zoneId: 'zone_forest', keys, roster: squad }, ctxAt(T0)))).run!;
    const v = worldMapVm(w, run);
    const areas = v.regions.flatMap((r) => [...r.road, ...r.sides]);
    expect(areas.filter((a) => a.name).map((a) => [a.id, a.portal, a.here])).toEqual([['map_forest_edge', 'none', true], ['map_forest_heart', 'lit', false], ['map_forest_hollow', 'asleep', false]]);
    expect(v.regions.filter((r) => r.name)).toHaveLength(1);
    expect(v.others).toBe(1);
    expect(MAP_LIST.length).toBeLessThanOrEqual(SHOTS.cols * SHOTS.rows);
  });
});

describe('the sheet between two areas', () => {
  beforeAll(installFakeDocument);
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());
  const make = () => {
    const host = document.createElement('div');
    const c = createMapCurtain({ host, reduce: () => false });
    return { c, sheet: () => (host as unknown as FakeEl).children[0]?.className ?? null };
  };
  it('comes in from the side walked to, moves the party behind it, waits for the pictures, slides away', async () => {
    const { c, sheet } = make();
    c.settled('a');
    const act = vi.fn(async () => 'b');
    void c.go('right', act);
    expect(sheet()).toBe('map-curtain is-in is-right');
    await vi.advanceTimersByTimeAsync(340);
    expect(act).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2000);
    expect(act).toHaveBeenCalledOnce();
    expect([sheet(), c.busy()]).toEqual(['map-curtain is-on is-right', true]);
    c.settled('b');
    await vi.advanceTimersByTimeAsync(40);
    expect([sheet(), c.busy()]).toEqual(['map-curtain is-out is-right', false]);
    await vi.advanceTimersByTimeAsync(400);
    expect(sheet()).toBeNull();
  });
  it('opens again when nothing changed, when the pictures never come, and at once when the place is left', async () => {
    const { c, sheet } = make();
    c.settled('a');
    void c.go('up', async () => 'a');
    await vi.advanceTimersByTimeAsync(900);
    expect(sheet()).toBeNull();
    c.cover('b');
    await vi.advanceTimersByTimeAsync(HOLD_MAX_MS + 900);
    expect(sheet()).toBeNull();
    c.cover('c');
    c.drop();
    expect([sheet(), c.busy()]).toEqual([null, false]);
  });
});
