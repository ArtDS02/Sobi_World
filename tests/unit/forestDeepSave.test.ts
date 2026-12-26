// Old saves on a redrawn area (docs/agent-loop/map-2d/design-u5.md §A, §B4): a walker left on ground now blocked, or cut off from the
// spawn, is moved to the nearest good tile (within 3 tiles, else the spawn); a good spot, the explored ground and every saved id stay.
// All on copies in memory: no save file is read or written.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { startRun } from '../../src/areas/adventure/logic/actions/run';
import { AB, MAPS, MAP_LIST, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { revealWalk } from '../../src/areas/adventure/logic/fog';
import { reachFrom, type Reach } from '../../src/areas/adventure/logic/ground';
import { blockedTiles, reachableTiles, tileAt, tileCenter, walkableOf, WALK_TILES } from '../../src/areas/adventure/logic/maps';
import { adventureOf, withAdventure } from '../../src/areas/adventure/logic/save/lens';
import { advanceAdventureWorld, settleWalker } from '../../src/areas/adventure/logic/simulate';
import { adventureStateSchema, type AdventureState } from '../../src/areas/adventure/logic/state';
import { parseWorldSave } from '../../src/app/saveCodec';
import { canStand, stepCharacter, type CharacterState, type Vec } from '../../src/systems/character';
import { T0, adventureWorld, ctxAt, keys, migrateOn, ok, squad, strong } from './adventureKit';

const deep = MAPS.map_forest_deep!;
const started = ok(startRun(strong(adventureWorld()), { zoneId: 'zone_forest', keys, roster: squad }, ctxAt(T0)));

// The real module, with the builds of the reachable ground counted.
vi.mock('../../src/areas/adventure/logic/ground', async (original) => {
  const real = (await original()) as typeof import('../../src/areas/adventure/logic/ground');
  return { ...real, reachFrom: vi.fn(real.reachFrom) };
});

/** A copy of a trip standing at `at` on `map`. */
function standing(at: Vec, map: AreaMap = deep, openedGates: string[] = []): AdventureState {
  const a = structuredClone(adventureOf(started));
  return { ...a, openedGates, run: { ...a.run!, mapId: map.id, x: at.x, y: at.y, facing: 'left' } };
}

const reaches = new Map<AreaMap, Map<string, Reach>>();
/** Standable, and walkable from the spawn with these gates open. */
function good(map: AreaMap, p: Vec, opened: readonly string[] = []): boolean {
  let reach = reaches.get(map)?.get(opened.join());
  if (!reach) reaches.set(map, (reaches.get(map) ?? new Map<string, Reach>()).set(opened.join(), (reach = reachFrom(tileCenter(map, map.spawn.x, map.spawn.y), walkableOf(map, new Set(opened))))));
  return reach.has({ x: p.x, y: p.y });
}

/** A map with nothing on it but its ground ('#' wall, ',' floor). */
function bare(rows: string[], spawn: Vec): AreaMap {
  return {
    ...deep,
    id: 'map_test_pocket',
    cols: rows[0]!.length,
    rows: rows.length,
    terrain: rows,
    spawn,
    spawns: [],
    portal: { x: -9, y: -9 },
    shrine: undefined,
    exits: [],
    chests: [],
    nodes: [],
    gates: [],
    puzzles: [],
    springs: [],
    npcs: [],
    lore: [],
    props: [],
    scenery: [],
    covers: [],
    groups: [],
  };
}

/** Runs `body` with `map` known to the game, and takes it out again. */
function withMap(map: AreaMap, body: () => void) {
  MAPS[map.id] = map;
  try {
    body();
  } finally {
    delete MAPS[map.id];
  }
}

// The room spans x 1..6; x 9..12 is a pocket walled in on every side, two walls away from the room.
const POCKET = bare(
  [
    '##############',
    '#,,,,,,##,,,,#',
    '#,,,,,,##,,,,#',
    '#,,,,,,##,,,,#',
    '#,,,,,,##,,,,#',
    '#,,,,,,##,,,,#',
    '##############',
  ],
  { x: 2, y: 3 },
);

describe('an old save on a redrawn area', () => {
  it('1: a spot now blocked goes to reachable ground within 3 tiles, else to the spawn', () => {
    const spawn = tileCenter(deep, deep.spawn.x, deep.spawn.y);
    let near = 0;
    let home = 0;
    blockedTiles(deep).forEach((isBlocked, i) => {
      if (!isBlocked) return;
      const from = tileCenter(deep, i % deep.cols, Math.floor(i / deep.cols));
      const run = settleWalker(standing(from)).run!;
      expect(good(deep, run), `tile ${i}`).toBe(true);
      const moved = Math.hypot(run.x - from.x, run.y - from.y);
      if (moved <= 3 * deep.tile) near += 1;
      else {
        expect({ x: run.x, y: run.y }, `tile ${i}`).toEqual(spawn);
        home += 1;
      }
    });
    expect(near).toBeGreaterThan(0);
    expect(home).toBeGreaterThan(0);
    // Painted water the older layout let the walker cross: moved a little, not sent home, still facing the same way.
    const old = tileCenter(deep, 22, 23);
    expect(WALK_TILES.has(deep.terrain[23]![22]!)).toBe(false);
    const run = settleWalker(standing(old)).run!;
    expect(Math.hypot(run.x - old.x, run.y - old.y)).toBeLessThanOrEqual(3 * deep.tile);
    expect(run.facing).toBe('left');
  });

  it('1: of tiles equally near, the upper one wins; the same every time', () => {
    const map = bare(['#########', '#,,,,,,,#', '#,,,#,,,#', '#,,###,,#', '#,,,#,,,#', '#,,,,,,,#', '#########'], { x: 1, y: 1 });
    withMap(map, () => {
      // From the middle of the plus of walls the ground above and below is equally near.
      const a = standing(tileCenter(map, 4, 3), map);
      const run = settleWalker(a).run!;
      expect(run.y).toBeLessThan(a.run!.y);
      expect(good(map, run)).toBe(true);
      expect(settleWalker(a)).toEqual(settleWalker(a));
    });
  });

  it('1: a stranded walker is never put on an exit', () => {
    const map: AreaMap = {
      ...bare(['#######', '#,,,,,#', '#,,,#,#', '#,,,,,#', '#######'], { x: 1, y: 2 }),
      exits: [{ id: 'exit_t', x: 3, y: 1, w: 1, h: 3, to: 'map_forest_edge', arriveX: 1, arriveY: 1 }],
    };
    withMap(map, () => {
      const run = settleWalker(standing(tileCenter(map, 4, 2), map)).run!;
      expect(tileAt(map, run).x).not.toBe(3);
      expect(good(map, run)).toBe(true);
    });
  });

  it('2: a walker closed in a pocket comes out, to a standable tile joined to the spawn', () => {
    withMap(POCKET, () => {
      // Within 3 tiles of the room: the nearest tile of the room.
      const edge = tileCenter(POCKET, 9, 3);
      expect(canStand(edge, walkableOf(POCKET))).toBe(true);
      const near = settleWalker(standing(edge, POCKET));
      expect(good(POCKET, near.run!)).toBe(true);
      expect(near.run).toMatchObject({ x: 265, y: edge.y }); // right against the wall of the room
      // Deeper than 3 tiles: the spawn.
      const far = settleWalker(standing(tileCenter(POCKET, 12, 3), POCKET));
      expect(far.run).toMatchObject({ ...tileCenter(POCKET, 2, 3), facing: 'down' });
      expect(good(POCKET, far.run!)).toBe(true);
      expect(settleWalker(far)).toBe(far);
    });
  });

  it('2: a battle saved in a pocket is settled too, so the walk after it is not stuck; the Rift and finished trips are left', () => {
    withMap(POCKET, () => {
      const a = standing(tileCenter(POCKET, 9, 3), POCKET);
      const fight: AdventureState = { ...a, run: { ...a.run!, phase: 'battle', fighting: 'map_test_pocket/g' } };
      expect(settleWalker(fight).run).toEqual({ ...fight.run, x: 265, y: tileCenter(POCKET, 9, 3).y });
      const done: AdventureState = { ...a, run: { ...a.run!, phase: 'done' } };
      expect(settleWalker(done)).toBe(done);
      const rift: AdventureState = { ...a, run: { ...a.run!, rift: { floor: 0, ruleId: 'x' } } };
      expect(settleWalker(rift)).toBe(rift);
    });
  });

  it('3: standing behind an opened gate stays, the very same object; with the gate shut it is moved out', () => {
    const shut = reachableTiles(deep, deep.spawn);
    for (const gate of deep.gates) {
      const behind = [...reachableTiles(deep, deep.spawn, new Set([gate.id]))].filter((i) => {
        const x = i % deep.cols;
        const y = Math.floor(i / deep.cols);
        const onGate = x >= gate.x && x < gate.x + gate.w && y >= gate.y && y < gate.y + gate.h;
        return !shut.has(i) && !onGate && !good(deep, tileCenter(deep, x, y)) && good(deep, tileCenter(deep, x, y), [gate.id]);
      });
      expect(behind.length, gate.id).toBeGreaterThan(0);
      for (const i of behind) {
        const at = tileCenter(deep, i % deep.cols, Math.floor(i / deep.cols));
        const open = standing(at, deep, [gate.id]);
        expect(settleWalker(open), `${gate.id} ${i}`).toBe(open);
        const run = settleWalker(standing(at)).run!;
        expect(good(deep, run), `${gate.id} ${i}`).toBe(true);
        expect({ x: run.x, y: run.y }).not.toEqual(at);
      }
    }
  });

  it('4 + 5: a copy of a real old save walking Deep Forest loads; the explored ground and every id stay', () => {
    const fixture = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'fixtures', 'adventure-slice-v2-real.json'), 'utf8')) as { slice: Record<string, unknown> };
    const slice = adventureStateSchema.parse(migrateOn(2, fixture.slice));
    const stuck = tileCenter(deep, 40, 11);
    const mask = revealWalk(deep, '', tileCenter(deep, deep.spawn.x, deep.spawn.y), stuck);
    const old: AdventureState = { ...slice, explored: { map_forest_deep: mask }, run: standing(stuck).run };
    const loaded = parseWorldSave(JSON.stringify(withAdventure(started, old)));
    if (!loaded.ok) throw new Error('the save did not load');
    const before = adventureOf(loaded.save);
    expect(before.run!.mapId).toBe('map_forest_deep');
    expect(before.openedChests.length).toBeGreaterThan(0);
    const now = before.lastTickedAt + 1000;
    const after = adventureOf(advanceAdventureWorld(loaded.save, now).state);
    expect(good(deep, after.run!, after.openedGates)).toBe(true);
    expect({ x: after.run!.x, y: after.run!.y }).not.toEqual(stuck);
    const chunks = (hex: string) => [...hex].reduce((n, c) => n + parseInt(c, 16).toString(2).split('1').length - 1, 0);
    expect(chunks(mask)).toBeGreaterThan(0);
    expect(chunks(after.explored.map_forest_deep!)).toBe(chunks(mask));
    // Only where the party stands and the clock changed: explored and every list of ids are as loaded.
    expect(after).toEqual({ ...before, run: { ...before.run!, x: after.run!.x, y: after.run!.y }, lastTickedAt: now });
    expect(parseWorldSave(JSON.stringify(withAdventure(loaded.save, after))).ok).toBe(true);
  });
});

describe('the ground is built once, not once a slice of a catch-up', () => {
  const builds = () => vi.mocked(reachFrom).mock.calls.length;
  /** A copy of Deep Forest nobody has asked about yet. */
  const fresh = () => structuredClone(deep);

  it('30 days away in 10-minute slices builds it once; other gates open build their own, and each is kept', () => {
    const map = { ...fresh(), id: 'map_test_pocket' };
    withMap(map, () => {
      let world = withAdventure(started, standing(tileCenter(map, map.spawn.x, map.spawn.y), map));
      const t0 = adventureOf(world).lastTickedAt;
      const before = builds();
      for (let i = 1; i <= 4320; i += 1) world = advanceAdventureWorld(world, t0 + i * 600_000).state;
      expect(builds() - before).toBe(1);
      const at = tileCenter(map, map.spawn.x, map.spawn.y);
      for (let i = 0; i < 10; i += 1) {
        settleWalker(standing(at, map, ['gate_f2_vines']));
        settleWalker(standing(at, map, ['gate_f2_boulder']));
        // Gates of other areas and the order they were opened in change nothing here.
        settleWalker(standing(at, map, ['gate_of_elsewhere']));
        settleWalker(standing(at, map, ['gate_f2_boulder', 'gate_f2_vines']));
        settleWalker(standing(at, map, ['gate_f2_vines', 'gate_f2_boulder']));
      }
      expect(builds() - before).toBe(4);
    });
  });

  it('two saves with different gates get their own ground, in either order; another area object under the same id too', () => {
    const map = fresh();
    const shut = reachableTiles(map, map.spawn);
    const gate = map.gates[0]!;
    const i = [...reachableTiles(map, map.spawn, new Set([gate.id]))].find((n) => {
      const x = n % map.cols;
      const y = Math.floor(n / map.cols);
      return !shut.has(n) && !(x >= gate.x && x < gate.x + gate.w && y >= gate.y && y < gate.y + gate.h);
    })!;
    const at = tileCenter(map, i % map.cols, Math.floor(i / map.cols));
    withMap({ ...map, id: 'map_test_pocket' }, () => {
      const here = MAPS.map_test_pocket!;
      const open = standing(at, here, [gate.id]);
      const closed = standing(at, here, [map.gates[1]!.id]);
      for (let n = 0; n < 2; n += 1) {
        expect(settleWalker(open)).toBe(open);
        expect(settleWalker(closed)).not.toBe(closed);
        expect(settleWalker(open)).toBe(open);
      }
    });
    withMap(POCKET, () => {
      const open = standing(at, POCKET, [gate.id]);
      expect(settleWalker(open)).not.toBe(open);
    });
  });
});

describe('the same rule on every area', () => {
  // Some areas have closed-off open tiles that no way in leads to: only a layout redrawn since a save can leave a walker there.
  it('every way in is joined to the spawn with the gates shut, so no walk starts on cut-off ground', () => {
    const stranded: string[] = [];
    for (const m of MAP_LIST) {
      const shut = reachableTiles(m, m.spawn);
      const arrivals = MAP_LIST.flatMap((o) => o.exits.filter((e) => e.to === m.id).map((e) => ({ x: e.arriveX, y: e.arriveY })));
      for (const p of [m.spawn, ...(m.spawns ?? []), ...arrivals]) if (!shut.has(p.y * m.cols + p.x)) stranded.push(`${m.id} arrival ${p.x},${p.y}`);
    }
    expect(stranded).toEqual([]);
  });

  // A walk moves one axis at a time in short steps and its feet cover the middle, so it only passes between tiles sharing a side.
  it('the walk cannot leave the tiles joined side by side: it never squeezes between two corners', () => {
    const map = bare(['#####', '#,###', '##,##', '#####'], { x: 1, y: 1 });
    const ground = walkableOf(map);
    let at = { ...tileCenter(map, 1, 1), facing: 'down' as const, moving: false } as CharacterState;
    for (let i = 0; i < 200; i += 1) at = stepCharacter(at, { x: 1, y: 1 }, 16 + (i % 7) * 12, AB.explore.speed, ground);
    expect(tileAt(map, at)).toEqual({ x: 1, y: 1 });
  });

  it('keeps the same object on every tile walked from the spawn of every area', () => {
    let checked = 0;
    for (const m of MAP_LIST) {
      const base = standing(tileCenter(m, m.spawn.x, m.spawn.y), m);
      // A tile of each 7th: the whole set takes minutes.
      for (const i of [...reachableTiles(m, m.spawn)].filter((_, n) => n % 7 === 0)) {
        if (!good(m, tileCenter(m, i % m.cols, Math.floor(i / m.cols)))) continue; // a rock or a tree drawn on the tile
        const a = { ...base, run: { ...base.run!, ...tileCenter(m, i % m.cols, Math.floor(i / m.cols)) } };
        expect(settleWalker(a) === a, `${m.id} tile ${i}`).toBe(true);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(MAP_LIST.length * 20);
  }, 60_000);
});
