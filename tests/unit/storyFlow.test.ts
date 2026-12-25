// The wiring of the films (app/storyFlow): real actions of the game make their film due, an old world is settled first. Nothing is
// drawn: the game is never calm here.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { adventureOf, withAdventure } from '../../src/areas/adventure/logic/save/lens';
import { initialAdventure } from '../../src/areas/adventure/logic/state';
import { boardUp, createStoryFlow } from '../../src/app/storyFlow';
import { SAVE_CODEC } from '../../src/app/saveCodec';
import type { EventBase } from '../../src/core/events';
import { mulberry32 } from '../../src/core/rng';
import type { WorldSave } from '../../src/core/save/world';
import type { ActionContext, ActionResultOf } from '../../src/core/types';

const ctx: ActionContext = { now: 9_000, rng: mulberry32(1), dayOffsetMs: 0 };

function game(save: WorldSave, place: string) {
  let listener: (events: readonly EventBase[], origin: 'action') => void = () => {};
  const state = { save };
  const world = {
    getSnapshot: () => ({ status: 'ready', readOnly: false, save: state.save }),
    onEvents: (fn: typeof listener) => ((listener = fn), () => {}),
    dispatch: async (action: (w: WorldSave, c: ActionContext) => ActionResultOf<WorldSave, EventBase>) => {
      const r = action(state.save, ctx);
      if (r.ok) state.save = r.state;
      return r;
    },
  };
  const flow = createStoryFlow({
    game: {} as HTMLElement, world: world as never, place: () => place, calm: () => false, assetUrl: () => null,
    quiet: () => () => {}, logError: () => {}, enabled: true,
  });
  const act = async (change: (s: WorldSave) => WorldSave, ...types: string[]) => {
    state.save = change(state.save);
    listener(types.map((type) => ({ type })), 'action');
    await Promise.resolve();
    await Promise.resolve();
  };
  return { flow, act, state };
}

const start = (): WorldSave => {
  const w = SAVE_CODEC.newWorld(ctx, { reduceMotion: false });
  return { ...w, story: { due: [], told: {} }, areas: { ...w.areas, sobi_adventure: initialAdventure(0) } };
};
const trip = (mapId: string, x: number, rift = false) => (w: WorldSave): WorldSave =>
  withAdventure(w, { ...adventureOf(w), run: { zoneId: mapId.startsWith('map_forest') ? 'zone_forest' : 'zone_mountain', mapId, x, y: 0, rift: rift ? {} : null } as never });

beforeEach(() => vi.stubGlobal('window', { setTimeout: () => 1, clearTimeout: () => {} }));
afterEach(() => void vi.unstubAllGlobals());

describe('the films and the game', () => {
  it.each([['GARDEN_WATERED', 'B02'], ['AQUARIUM_FISH_FED', 'B03'], ['CLOUD_WATER_COLLECTED', 'B04']])('%s makes %s due', async (type, id) => {
    const g = game(start(), 'plaza');
    g.flow.wake();
    await g.act((s) => s, type);
    expect(g.state.save.story.due).toEqual([id]);
  });

  it('a trip brings its entry film, the Deep Forest only past the bridge', async () => {
    const g = game(start(), 'sobi_adventure');
    g.flow.wake();
    await g.act(trip('map_forest_edge', 2400), 'ADVENTURE_RUN_STARTED');
    await g.act(trip('map_forest_deep', 27 * 40), 'ADVENTURE_MOVED');
    expect(g.state.save.story.due).toEqual([]);
    await g.act(trip('map_forest_deep', 29 * 40 + 5), 'ADVENTURE_MOVED');
    expect(g.state.save.story.due).toEqual(['D01']);
    await g.act(trip('map_mountain_foot', 80), 'ADVENTURE_AREA_ENTERED');
    expect(g.state.save.story.due).toEqual(['D01', 'D02']);
  });

  it('an old world is settled before anything happens', async () => {
    const w = start();
    const old = { ...w, progression: { ...w.progression, stats: { cropsHarvested: 1 } } };
    const g = game(old, 'sobi_garden');
    g.flow.wake();
    await g.act((s) => s, 'GARDEN_WATERED');
    expect(g.state.save.story).toEqual({ due: [], told: { B02: { at: 9_000, end: 'past' } } });
  });

  it('a stone read before the boss waits for the boss', async () => {
    const g = game({ ...start(), story: { due: [], told: { D01: { at: 1, end: 'seen' }, E01: { at: 1, end: 'seen' } } } }, 'sobi_adventure');
    g.flow.wake();
    await g.act((w) => withAdventure(trip('map_forest_hollow', 0)(w), { ...adventureOf(trip('map_forest_hollow', 0)(w)), loreFound: ['lore_n1'] }), 'ADVENTURE_LORE_FOUND');
    expect(g.state.save.story.due).toEqual([]);
    await g.act((w) => withAdventure(w, { ...adventureOf(w), cleared: { zone_forest: 1 } }), 'ADVENTURE_ZONE_CLEARED');
    expect(g.state.save.story.due).toEqual(['F01']);
  });

  it('waits while a fight, its reward board or the trip result is on the screen', () => {
    const at = (run: object | null): WorldSave => {
      const w = start();
      return withAdventure(w, { ...adventureOf(w), run: run as never });
    };
    const run = { zoneId: 'zone_forest', mapId: 'map_forest_heart', x: 0, y: 0, rift: null, phase: 'explore', report: null };
    expect(boardUp(at(null))).toBe(false);
    expect(boardUp(at(run))).toBe(false);
    expect(boardUp(at({ ...run, report: { battle: null } }))).toBe(true);
    expect(boardUp(at({ ...run, phase: 'battle' }))).toBe(true);
    expect(boardUp(at({ ...run, phase: 'done' }))).toBe(true);
  });
});
