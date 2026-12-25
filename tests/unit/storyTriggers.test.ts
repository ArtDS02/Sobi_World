// When the films of the second wave and the later ones become due (decision 108): first care, first entry of a zone, first clear,
// back at the camp after n zones, and what an old save marks as past instead of playing.
import { describe, expect, it } from 'vitest';
import { cutscenesFileSchema } from '../../content/schemas/story/cutscenes';
import { MAPS, ZONES } from '../../src/areas/adventure/logic/config/content';
import { initialAdventure } from '../../src/areas/adventure/logic/state';
import { storyFacts } from '../../src/app/storyFlow';
import { SAVE_CODEC } from '../../src/app/saveCodec';
import { mulberry32 } from '../../src/core/rng';
import type { WorldSave } from '../../src/core/save/world';
import { CUTSCENES, type Cutscene } from '../../src/core/story/content';
import { hasPassed, makeDue, markPast, newlyDue, nextFilm, type StoryFacts, type StoryTrigger } from '../../src/core/story/rules';
import { emptyStory } from '../../src/core/story/state';

const ctx = { now: 9_000, rng: mulberry32(1), dayOffsetMs: 0 };
const fresh = (): WorldSave => SAVE_CODEC.newWorld(ctx, { reduceMotion: false });
const none: StoryFacts = { trip: null, cleared: [], walkedZones: [], walkedMaps: [], loreFound: [], cared: [] };
const progress = (facts: Partial<StoryFacts>): StoryTrigger => ({ kind: 'progress', facts: { ...none, ...facts } });
const due = (trigger: StoryTrigger, scenes: readonly Cutscene[] = CUTSCENES) => newlyDue(emptyStory(), scenes, trigger);
const inZone = (zone: string, map = `map_${zone}`, col = 0) => progress({ trip: { zone, map, col } });
/** A film that is not made yet, to pin the rules later batches use. */
const later = (id: string, when: Cutscene['when']): Cutscene => ({ ...CUTSCENES[1]!, id, place: 'sobi_adventure', when, variants: undefined });

describe('the first care of each place', () => {
  it.each([
    ['B02', 'GARDEN_WATERED'], ['B02', 'GARDEN_HARVESTED'], ['B03', 'AQUARIUM_RELEASED'], ['B03', 'AQUARIUM_FISH_FED'],
    ['B04', 'CLOUD_WATER_COLLECTED'], ['B04', 'CLOUD_WATERED'],
  ])('%s after %s', (id, type) => {
    expect(due({ kind: 'event', type })).toEqual([id]);
  });

  it('coming to the place starts nothing', () => {
    for (const place of ['sobi_garden', 'sobi_aquarium', 'sobi_cloud']) expect(due({ kind: 'arrive', place })).toEqual([]);
  });
});

describe('first entry of a zone', () => {
  it.each([['D02', 'zone_mountain'], ['D03', 'zone_coast'], ['D04', 'zone_ruins']])('%s in %s', (id, zone) => {
    expect(due(inZone(zone))).toEqual([id]);
    expect(due(progress({ trip: { zone, map: 'm', col: 0 }, cleared: [zone] }))).not.toContain(id);
  });

  it('D01 waits for the bridge of the Deep Forest, or for the Heart by another way', () => {
    expect(due(inZone('zone_forest', 'map_forest_edge', 60))).toEqual([]);
    expect(due(inZone('zone_forest', 'map_forest_deep', 24))).toEqual([]);
    expect(due(inZone('zone_forest', 'map_forest_deep', 29))).toEqual(['D01']);
    expect(due(inZone('zone_forest', 'map_forest_heart', 2))).toEqual(['D01']);
  });

  it('names real zones and maps, and its column lies just past the bridge', () => {
    for (const c of CUTSCENES) {
      if (c.when.kind !== 'enterZone') continue;
      expect(ZONES[c.when.zone], c.id).toBeDefined();
      const wait = c.when.waitFor;
      if (!wait) continue;
      for (const id of [wait.map, ...wait.orOn]) expect(MAPS[id]?.zoneId).toBe(c.when.zone);
      const rows = MAPS[wait.map]!.terrain;
      expect(rows.some((row) => row[wait.fromCol - 1] === '=')).toBe(true);
      expect(rows.some((row) => row[wait.fromCol] === '=')).toBe(false);
    }
  });
});

describe('every zone has its films', () => {
  const zones = ['zone_forest', 'zone_mountain', 'zone_coast', 'zone_ruins', 'zone_turtle', 'zone_storm', 'zone_sleepless', 'zone_darklamp'];
  const ids = (prefix: string) => zones.map((zone, i) => [`${prefix}0${i + 1}`, zone] as const);

  it('names all zones of the game', () => expect([...zones].sort()).toEqual(Object.keys(ZONES).sort()));

  it.each(ids('D').slice(4))('%s on the first entry of %s', (id, zone) => {
    expect(due(inZone(zone))).toEqual([id]);
    expect(due(progress({ walkedZones: [zone] }))).toEqual([]);
  });

  it.each(ids('E'))('%s when the boss of %s falls, and as past for a save that already beat it', (id, zone) => {
    expect(due(progress({ trip: { zone, map: 'm', col: 0 }, cleared: [zone] }))).toContain(id);
    const facts = { ...none, cleared: [zone] };
    expect(CUTSCENES.filter((c) => c.id[0] === 'E' && hasPassed(c, facts)).map((c) => c.id)).toEqual([id]);
  });
});

describe('memories: a stone read and its zone freed', () => {
  const films = CUTSCENES.filter((c) => c.when.kind === 'lore');

  it('eight films, each on real stones of one side area of its zone', () => {
    expect(films.map((c) => c.id)).toEqual(['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08']);
    for (const c of films) {
      if (c.when.kind !== 'lore') continue;
      const { zone, loreIds } = c.when;
      const map = Object.values(MAPS).find((m) => m.lore.some((l) => l.id === loreIds[0]))!;
      expect([map.zoneId, (ZONES[zone]!.branches ?? []).includes(map.id)], c.id).toEqual([zone, true]);
      for (const id of loreIds) expect(map.lore.some((l) => l.id === id), id).toBe(true);
    }
  });

  it.each(CUTSCENES.flatMap((c) => (c.when.kind === 'lore' ? [[c.id, c.when.zone, c.when.loreIds] as const] : [])))('%s needs both, in any order', (id, zone, stones) => {
    const trip = { zone, map: 'm', col: 0 };
    for (const stone of stones) {
      expect(due(progress({ trip, loreFound: [stone] }))).not.toContain(id);
      expect(due(progress({ trip, cleared: [zone] }))).not.toContain(id);
      expect(due(progress({ trip, cleared: [zone], loreFound: [stone] }))).toContain(id);
      expect(hasPassed(CUTSCENES.find((c) => c.id === id)!, { ...none, cleared: [zone], loreFound: [stone] })).toBe(true);
    }
  });
});

describe('the camp', () => {
  const all = Object.keys(ZONES);
  const told = (...ids: string[]) => ({ due: [], told: Object.fromEntries(ids.map((id) => [id, { at: 1, end: 'seen' as const }])) });

  it.each(['G01', 'G02', 'G03', 'G04', 'G05', 'G06', 'G07', 'G08'].map((id, i) => [id, i + 1] as const))('%s after %i zones, once home', (id, n) => {
    const order = ['zone_forest', 'zone_mountain', 'zone_ruins', 'zone_darklamp', 'zone_coast', 'zone_storm', 'zone_turtle', 'zone_sleepless'];
    const cleared = order.slice(0, n);
    const earlier = ['G01', 'G02', 'G03', 'G04', 'G05', 'G06', 'G07'].slice(0, n - 1);
    const camp = (facts: Partial<StoryFacts>) => newlyDue(told(...earlier), CUTSCENES.filter((c) => c.id[0] === 'G'), progress(facts));
    expect(camp({ cleared })).toEqual([id]);
    expect(camp({ cleared, trip: { zone: cleared[n - 1]!, map: 'm', col: 0 } })).toEqual([]);
  });

  it('H01 needs the valley and the city, and lets the camp film of the same return go first', () => {
    expect(due(progress({ cleared: all.filter((z) => z !== 'zone_darklamp') }))).not.toContain('H01');
    expect(due(progress({ cleared: all.filter((z) => z !== 'zone_sleepless') }))).not.toContain('H01');
    const w = { ...fresh(), story: told('G01', 'G02', 'G03', 'G04', 'G05', 'G06', 'G07', ...CUTSCENES.filter((c) => c.id[0] === 'E').map((c) => c.id)) };
    const r = makeDue(w, { scenes: CUTSCENES, trigger: progress({ cleared: all }) }, ctx);
    if (!r.ok) throw new Error(r.error);
    expect(r.state.story.due).toEqual(['G08', 'H01']);
    expect(nextFilm(r.state.story, CUTSCENES, 'sobi_adventure', true)?.id).toBe('G08');
    expect(nextFilm(r.state.story, CUTSCENES, 'sobi_adventure', false)).toBeNull();
  });

  it('a save that has done it all has nothing left to play, at home or out on a trip', () => {
    const facts: StoryFacts = { ...none, cleared: all, walkedZones: all, walkedMaps: Object.keys(MAPS), loreFound: Object.values(MAPS).flatMap((m) => m.lore.map((l) => l.id)), cared: ['sobi_garden', 'sobi_aquarium', 'sobi_cloud'] };
    const left = (f: StoryFacts) => CUTSCENES.filter((c) => !hasPassed(c, f)).map((c) => c.id);
    expect(left(facts)).toEqual(['A01', 'B01', 'C01']); // settled by the save migration
    expect(left({ ...facts, trip: { zone: 'zone_forest', map: 'm', col: 0 } })).toEqual(['A01', 'B01', 'C01', 'G08']);
  });
});

describe('later films', () => {
  const films = [
    later('E05', { kind: 'zoneCleared', zone: 'zone_turtle' }),
    later('G01', { kind: 'campAfter', cleared: 1 }),
    later('G02', { kind: 'campAfter', cleared: 2 }),
    later('D08', { kind: 'enterZone', zone: 'zone_darklamp' }),
  ];

  it('the first clear of a zone', () => {
    expect(due(progress({ trip: { zone: 'zone_turtle', map: 'm', col: 0 }, cleared: ['zone_turtle'] }), films)).toEqual(['E05']);
    expect(due(progress({ cleared: ['zone_storm'] }), [films[0]!])).toEqual([]);
  });

  it('camp films wait until the party is home', () => {
    expect(due(progress({ trip: { zone: 'zone_storm', map: 'm', col: 0 }, cleared: ['zone_forest'] }), films)).toEqual([]);
    expect(due(progress({ cleared: ['zone_forest'] }), films)).toEqual(['G01']);
  });

  it('two camp films at once: the earlier plays, the other is written down', () => {
    const r = makeDue({ ...fresh(), story: emptyStory() }, { scenes: films, trigger: progress({ cleared: ['zone_forest', 'zone_coast'] }) }, ctx);
    expect(r.ok && r.state.story).toEqual({ due: ['G01'], told: { G02: { at: 9_000, end: 'past' } } });
  });

  it('a file of them passes the schema', () => {
    expect(cutscenesFileSchema.safeParse({ scenes: films }).success).toBe(true);
  });

  it('a moment behind the player is past', () => {
    const facts = { ...none, cleared: ['zone_turtle', 'zone_forest'], walkedZones: ['zone_darklamp'] };
    expect(films.map((f) => hasPassed(f, facts))).toEqual([true, true, true, true]);
    expect(films.map((f) => hasPassed(f, none))).toEqual([false, false, false, false]);
    // Out on a trip: the zone under way may have been freed just now, its camp film still waits for the return.
    const out = { zone: 'zone_forest', map: 'm', col: 0 };
    expect([films[1]!, films[2]!].map((f) => hasPassed(f, { ...facts, trip: out }))).toEqual([true, false]);
  });
});

describe('a save from before these films', () => {
  const veteran = (): WorldSave => {
    const w = fresh();
    const adventure = { ...initialAdventure(0), cleared: { zone_forest: 1 }, explored: { map_mountain_foot: '1', map_forest_edge: '1' } };
    return {
      ...w,
      story: { due: [], told: {} },
      progression: { ...w.progression, stats: { cropsHarvested: 3, potionsBrewed: 1 } },
      areas: { ...w.areas, sobi_adventure: adventure },
    };
  };

  it('writes what is behind it as past and queues nothing', () => {
    const w = veteran();
    const r = markPast(w, { scenes: CUTSCENES, facts: storyFacts(w) }, ctx);
    if (!r.ok) throw new Error(r.error);
    expect(Object.keys(r.state.story.told).sort()).toEqual(['B02', 'B04', 'D01', 'D02', 'E01', 'G01']);
    expect(Object.values(r.state.story.told).every((t) => t.end === 'past')).toBe(true);
    expect(r.state.story.due).toEqual([]);
    expect({ ...r.state, story: w.story }).toEqual(w);
    expect(makeDue(r.state, { scenes: CUTSCENES, trigger: { kind: 'event', type: 'GARDEN_WATERED' } }, ctx)).toMatchObject({ events: [] });
  });

  it('leaves a waiting film waiting', () => {
    const w = { ...veteran(), story: { due: ['D02'], told: {} } };
    const r = markPast(w, { scenes: CUTSCENES, facts: storyFacts(w) }, ctx);
    expect(r.ok && r.state.story.due).toEqual(['D02']);
    expect(r.ok && r.state.story.told).not.toHaveProperty('D02');
  });

  it('a new world has nothing behind it', () => {
    expect(CUTSCENES.filter((c) => hasPassed(c, storyFacts(fresh())))).toEqual([]);
  });
});
