// The wiring of the films (app/storyFlow) on the real store with real time standing in: which films play by themselves for a save that
// was imported, restored or changed from outside (none), and for a new game (each once, at its own moment).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAPS, ZONES } from '../../src/areas/adventure/logic/config/content';
import { revealWalk } from '../../src/areas/adventure/logic/fog';
import { adventureOf, withAdventure } from '../../src/areas/adventure/logic/save/lens';
import { initialAdventure } from '../../src/areas/adventure/logic/state';
import { createGameStore } from '../../src/app/gameStore';
import { parseWorldSave, SAVE_CODEC } from '../../src/app/saveCodec';
import { boardUp } from '../../src/app/storyFacts';
import { createStoryFlow } from '../../src/app/storyFlow';
import type { EventBase } from '../../src/core/events';
import { mulberry32 } from '../../src/core/rng';
import type { WorldSave } from '../../src/core/save/world';
import { CUTSCENES } from '../../src/core/story/content';

const played: string[] = [];
/** Actions the world refused: a test that never really acted proves nothing. */
const errors: string[] = [];
/** The film on the screen; `end` gives the game back. */
let film: { end: () => void } | null = null;
vi.mock('../../src/app/storyScreen', () => ({
  showFilm: (_d: unknown, scene: { id: string }, _s: unknown, on: { ended: (e: 'seen') => void; back: () => void }) => {
    played.push(scene.id);
    film = { end: () => ((film = null), on.ended('seen'), on.back()) };
  },
}));

const T0 = 1_700_000_000_000;
const ctx = { now: T0, rng: mulberry32(1), dayOffsetMs: 0 };
const newWorld = (): WorldSave => {
  const w = SAVE_CODEC.newWorld(ctx, { reduceMotion: false });
  return { ...w, areas: { ...w.areas, sobi_adventure: initialAdventure(T0) } };
};
/** What the owner's save looked like: a late game whose films were never written down. */
const lateSave = (): WorldSave => {
  const w = newWorld();
  const maps = Object.values(MAPS).filter((m) => ['zone_forest', 'zone_mountain', 'zone_coast', 'zone_ruins'].includes(m.zoneId));
  const adventure = {
    ...initialAdventure(T0),
    cleared: { zone_forest: 1, zone_mountain: 1, zone_coast: 1, zone_ruins: 1 },
    explored: Object.fromEntries(maps.map((m) => [m.id, revealWalk(m, '', { x: 0, y: 0 }, { x: m.cols * m.tile, y: m.rows * m.tile })])),
    loreFound: maps.flatMap((m) => m.lore.map((l) => l.id)),
    battlesWon: 90,
  };
  return { ...w, story: { due: [], told: {} }, progression: { ...w.progression, areas: { sobi_farm: { xp: 9000 } }, stats: { cropsHarvested: 9, feeds: 9, potionsBrewed: 2 } }, areas: { ...w.areas, sobi_adventure: adventure } };
};

async function game(first: WorldSave | null) {
  let file = first ? JSON.stringify(first) : null;
  let changed = () => {};
  const store = createGameStore({
    storage: {
      load: async () => {
        if (file === null) return { kind: 'empty' };
        const r = parseWorldSave(file);
        return r.ok ? { kind: 'ok', save: r.save, source: 'primary', fromVersion: r.fromVersion } : { kind: 'recovery' };
      },
      save: async (s) => void (file = JSON.stringify(s)),
      onExternalChange: (fn) => void (changed = fn),
    },
    instanceGuard: { start: async () => true, isReadOnly: () => false, close: () => {} },
    reportError: (where, e) => errors.push(`${where}: ${String((e as Error).stack)}`), clock: { now: () => Date.now() }, every: () => 0, cancel: () => {}, page: null,
  });
  const rejected: string[] = [];
  store.onReject((e) => rejected.push(e));
  let place = 'plaza';
  let calm = true;
  const flow = createStoryFlow({
    game: {} as HTMLElement, world: store, now: () => Date.now(), place: () => place, calm: () => calm && !film, assetUrl: () => null,
    quiet: () => () => {}, logError: () => {}, enabled: true,
  });
  store.subscribe(() => flow.wake());
  await store.init();
  const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms);
  await pass(3000);
  return {
    store, flow, rejected, pass,
    story: () => store.getSnapshot().save!.story,
    setCalm: (on: boolean) => void (calm = on),
    go: async (to: string) => ((place = to), flow.arrived(to), await pass(3000)),
    act: async (change: (s: WorldSave) => WorldSave, ...events: (EventBase & Record<string, unknown>)[]) => {
      await store.dispatch((s) => ({ ok: true, state: change(s), events }));
      await pass(3000);
    },
    /** Another program writes the file while the game runs. */
    replaceFile: async (s: WorldSave) => ((file = JSON.stringify(s)), changed(), await pass(3000)),
  };
}
type Game = Awaited<ReturnType<typeof game>>;

const adv = (change: (a: ReturnType<typeof adventureOf>) => object) => (w: WorldSave): WorldSave => withAdventure(w, { ...adventureOf(w), ...change(adventureOf(w)) });
/** The party stands at a spot of an area, its ground seen. */
const stand = (mapId: string, col = 1) =>
  adv((a) => {
    const m = MAPS[mapId]!;
    const p = { x: col * m.tile + 1, y: (m.rows * m.tile) / 2 };
    return { run: { zoneId: m.zoneId, mapId, ...p, rift: null, phase: 'explore', report: null } as never, explored: { ...a.explored, [mapId]: revealWalk(m, a.explored[mapId] ?? '', p, p) } };
  });
const STARTED = { type: 'ADVENTURE_RUN_STARTED', zoneId: 'zone_forest', team: [], prep: [] };
const moved = { type: 'ADVENTURE_MOVED' };
const win = (g: Game, zoneId: string) => g.act(adv((a) => ({ cleared: { ...a.cleared, [zoneId]: 1 } })), { type: 'ADVENTURE_ZONE_CLEARED', zoneId, first: true });
const goHome = (g: Game) => g.act(adv(() => ({ run: null })), { type: 'ADVENTURE_RUN_CLOSED' });
const MIN = 60_000;

beforeEach(() => {
  vi.useFakeTimers({ now: T0 });
  vi.stubGlobal('window', globalThis);
  played.length = errors.length = 0;
  film = null;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  expect(errors).toEqual([]);
});

/** Everything a returning player does in a session: every place, every open area, a care in each. */
async function wander(g: Game) {
  for (const place of ['sobi_farm', 'sobi_garden', 'sobi_aquarium', 'sobi_cloud', 'plaza', 'sobi_adventure']) await g.go(place);
  for (const m of Object.values(MAPS).filter((x) => ['zone_forest', 'zone_mountain', 'zone_coast', 'zone_ruins'].includes(x.zoneId))) {
    await g.act(stand(m.id), { type: 'ADVENTURE_AREA_ENTERED', mapId: m.id });
    await g.act(stand(m.id, m.cols - 2), moved);
    await g.pass(5 * MIN);
  }
  await goHome(g);
  await g.go('plaza');
  await g.go('sobi_adventure');
}

describe('a save that is far already plays nothing by itself', () => {
  it('at launch', async () => {
    const g = await game(lateSave());
    await wander(g);
    expect([played, g.story().due]).toEqual([[], []]);
  });

  it('imported over a new game', async () => {
    const g = await game({ ...newWorld(), story: { due: [], told: {} } });
    await g.store.importSave(JSON.stringify(lateSave()));
    await g.pass(3000);
    await wander(g);
    expect(played).toEqual([]);
  });

  it('imported over the same world, less far', async () => {
    const early = { ...newWorld(), story: { due: [], told: {} } };
    const g = await game(early);
    await g.store.importSave(JSON.stringify({ ...lateSave(), meta: early.meta }));
    await g.pass(3000);
    await wander(g);
    expect(played).toEqual([]);
  });

  it('written by another program while the game runs, and no action is refused on the way', async () => {
    const g = await game({ ...newWorld(), story: { due: [], told: {} } });
    await g.go('sobi_adventure');
    played.length = 0;
    film?.end();
    await g.replaceFile(lateSave());
    await wander(g);
    expect([played, g.rejected]).toEqual([[], []]);
    expect(Object.keys(g.story().told).length).toBeGreaterThan(15);
  });

  it('raised by a tool in the middle of a session', async () => {
    const g = await game({ ...newWorld(), story: { due: [], told: { A01: { at: 1, end: 'past' }, C01: { at: 1, end: 'past' } } } });
    await g.act(() => ({ ...lateSave(), story: g.story() }), { type: 'DEV_FILL' });
    await wander(g);
    expect(played).toEqual([]);
  });

  it('with a film left waiting by the version before', async () => {
    const g = await game({ ...lateSave(), story: { due: ['G01'], told: {} } });
    await wander(g);
    expect(played).toEqual([]);
    expect(g.story().told.G01?.end).toBe('past');
  });

  it('but the next zone it really enters and frees has its films', async () => {
    const g = await game(lateSave());
    await g.go('sobi_adventure');
    const map = Object.values(MAPS).find((m) => m.zoneId === 'zone_turtle')!.id;
    await g.act(stand(map), STARTED);
    expect(played).toEqual(['D05']);
    film!.end();
    await g.pass(10 * MIN);
    await win(g, 'zone_turtle');
    film!.end();
    await g.pass(2 * MIN);
    await goHome(g);
    expect(played).toEqual(['D05', 'E05', 'G05']);
  });
});

describe('a new game gets each film once, at its moment', () => {
  it('from the opening to the first return home', async () => {
    const g = await game(newWorld());
    expect(played).toEqual(['A01']);
    film!.end();
    await g.pass(MIN);
    await g.go('sobi_farm');
    expect(played).toHaveLength(1);
    const fed = (w: WorldSave) => ({ ...w, progression: { ...w.progression, stats: { ...w.progression.stats, feeds: 1 } } });
    await g.act(fed, { type: 'PIG_FED' });
    film!.end();
    await g.act(fed, { type: 'PIG_FED' });
    await g.pass(5 * MIN);
    await g.act(fed, { type: 'PIG_FED' });
    expect(played).toEqual(['A01', 'B01']);
    await g.pass(5 * MIN);
    await g.go('sobi_adventure');
    film!.end();
    await g.act(stand('map_forest_edge', 60), STARTED);
    await g.pass(5 * MIN);
    await g.act(stand('map_forest_deep', 27), moved);
    expect(played).toEqual(['A01', 'B01', 'C01']);
    await g.act(stand('map_forest_deep', 29), moved);
    expect(played.at(-1)).toBe('D01');
    film!.end();
    await g.pass(5 * MIN);
    await g.act(adv(() => ({ loreFound: ['lore_n1'] })), { type: 'ADVENTURE_LORE_FOUND', loreId: 'lore_n1' });
    await win(g, 'zone_forest');
    film!.end();
    await g.pass(2 * MIN);
    expect(played.slice(4)).toEqual(['E01']);
    await goHome(g);
    film!.end();
    expect(played.slice(4)).toEqual(['E01', 'G01']);
    // The memory waited for another return, long after.
    await g.act(stand('map_forest_edge'), STARTED);
    await g.pass(5 * MIN);
    expect(played).toHaveLength(6);
    await goHome(g);
    film!.end();
    expect(played.slice(4)).toEqual(['E01', 'G01', 'F01']);
    expect(new Set(played).size).toBe(played.length);
    expect(g.story().due).toEqual([]);
  });

  it('two that come close together: the second waits for the next moment of its kind', async () => {
    const g = await game({ ...newWorld(), story: { due: [], told: { A01: { at: T0 - 9 * MIN, end: 'seen' } } } });
    await g.go('sobi_garden');
    await g.act((w) => w, { type: 'GARDEN_WATERED' });
    film!.end();
    await g.go('sobi_cloud');
    await g.act((w) => w, { type: 'CLOUD_WATERED' });
    await g.pass(10 * MIN);
    expect(played).toEqual(['B02']); // time alone starts nothing
    await g.act((w) => w, { type: 'CLOUD_WATERED' });
    expect(played).toEqual(['B02', 'B04']);
  });

  it('a film that finds no calm does not jump out later', async () => {
    const g = await game({ ...newWorld(), story: { due: [], told: { A01: { at: 1, end: 'seen' } } } });
    await g.go('sobi_garden');
    g.setCalm(false);
    await g.act((w) => w, { type: 'GARDEN_WATERED' });
    await g.pass(2 * MIN);
    g.setCalm(true);
    await g.pass(2 * MIN);
    expect(played).toEqual([]);
    await g.act((w) => w, { type: 'GARDEN_WATERED' });
    expect(played).toEqual(['B02']);
  });
});

it('waits while a fight, its reward board or the trip result is on the screen', () => {
  const at = (run: object | null): WorldSave => withAdventure(newWorld(), { ...initialAdventure(0), run: run as never });
  const run = { zoneId: 'zone_forest', mapId: 'map_forest_heart', x: 0, y: 0, rift: null, phase: 'explore', report: null };
  expect([at(null), at(run)].map(boardUp)).toEqual([false, false]);
  expect([at({ ...run, report: { battle: null } }), at({ ...run, phase: 'battle' }), at({ ...run, phase: 'done' })].map(boardUp)).toEqual([true, true, true]);
});

it('knows every zone and film it speaks of', () => {
  expect(ZONES.zone_turtle).toBeDefined();
  expect(CUTSCENES).toHaveLength(39);
});
