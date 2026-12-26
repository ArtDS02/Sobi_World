// When the story films become due (decision 108, reworked in 1.1): only by the act that just happened, and what a save that is opened
// writes down as past instead of playing.
import { describe, expect, it } from 'vitest';
import { MAPS, ZONES } from '../../src/areas/adventure/logic/config/content';
import { initialAdventure } from '../../src/areas/adventure/logic/state';
import { storyFacts } from '../../src/app/storyFacts';
import { SAVE_CODEC } from '../../src/app/saveCodec';
import { mulberry32 } from '../../src/core/rng';
import type { WorldSave } from '../../src/core/save/world';
import { CUTSCENES } from '../../src/core/story/content';
import { CAMP_GAP_MS, FILM_GAP_MS, filmFor, gapOver, hasPassed, MAX_WAITING, newlyDue, noteMoment, openStory, type StoryFacts, type StoryMoment } from '../../src/core/story/rules';
import { emptyStory, type StoryState } from '../../src/core/story/state';
import { at, facts, moment } from './storyKit';

const ctx = { now: 9_000_000, rng: mulberry32(1), dayOffsetMs: 0 };
const fresh = (): WorldSave => SAVE_CODEC.newWorld(ctx, { reduceMotion: false });
const due = (m: StoryMoment, story: StoryState = emptyStory()) => newlyDue(story, CUTSCENES, m);
const told = (...ids: string[]): StoryState => ({ due: [], told: Object.fromEntries(ids.map((id) => [id, { at: 1, end: 'seen' as const }])) });
const scene = (id: string) => CUTSCENES.find((c) => c.id === id)!;
const ALL = Object.keys(ZONES);
const ORDER = ['zone_forest', 'zone_mountain', 'zone_coast', 'zone_ruins', 'zone_turtle', 'zone_storm', 'zone_sleepless', 'zone_darklamp'];

describe('the first care of each place', () => {
  it.each([
    ['B01', 'PIG_FED', 'sobi_farm'], ['B02', 'GARDEN_WATERED', 'sobi_garden'], ['B02', 'GARDEN_HARVESTED', 'sobi_garden'], ['B03', 'AQUARIUM_RELEASED', 'sobi_aquarium'],
    ['B03', 'AQUARIUM_FISH_FED', 'sobi_aquarium'], ['B04', 'CLOUD_WATER_COLLECTED', 'sobi_cloud'], ['B04', 'CLOUD_WATERED', 'sobi_cloud'],
  ])('%s after %s, not for a player who cared for it before', (id, type, place) => {
    expect(due(moment({ place, events: [type], after: { cared: [place] } }))).toEqual([id]);
    expect(due(moment({ place, events: [type], before: { cared: [place] } }))).toEqual([]);
    expect(due(moment({ place, arrived: true }))).toEqual([]);
  });
});

describe('first entry of a zone', () => {
  it('names all zones of the game', () => expect([...ORDER].sort()).toEqual([...ALL].sort()));

  it.each(ORDER.slice(1).map((zone, i) => [`D0${i + 2}`, zone] as const))('%s on the very first step into %s', (id, zone) => {
    expect(due(moment({ after: { trip: at(zone), walkedZones: [zone] } }))).toEqual([id]);
    expect(due(moment({ before: { walkedZones: [zone] }, after: { trip: at(zone), walkedZones: [zone] } }))).toEqual([]);
    expect(due(moment({ before: { cleared: [zone] }, after: { trip: at(zone), cleared: [zone] } }))).toEqual([]);
  });

  it('D01 waits for the bridge of the Deep Forest, or for the Heart by another way', () => {
    const forest = (map: string, col: number) => due(moment({ before: { trip: at('zone_forest', 'map_forest_edge') }, after: { trip: at('zone_forest', map, col) } }));
    expect(forest('map_forest_edge', 60)).toEqual([]);
    expect(forest('map_forest_deep', 24)).toEqual([]);
    expect(forest('map_forest_deep', 29)).toEqual(['D01']);
    expect(forest('map_forest_heart', 2)).toEqual(['D01']);
    const again = moment({ before: { farthest: { map_forest_deep: 31 } }, after: { trip: at('zone_forest', 'map_forest_deep', 30) } });
    expect(due(again)).toEqual([]);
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

describe('a zone freed', () => {
  const win = (zone: string, before: readonly string[] = []) => moment({ before: { trip: at(zone), cleared: before }, after: { trip: at(zone), cleared: [...before, zone] }, freed: zone });

  it.each(ORDER.map((zone, i) => [`E0${i + 1}`, zone] as const))('%s when the boss of %s falls now', (id, zone) => {
    expect(due(win(zone)).filter((x) => x[0] === 'E')).toEqual([id]);
    expect(due(moment({ before: { cleared: [zone] }, after: { cleared: [zone] } }))).toEqual([]);
  });

  it('zones that turn up freed without a victory bring no film and are written as past', () => {
    const m = moment({ after: { cleared: ['zone_forest', 'zone_coast'] } });
    expect(due(m)).toEqual([]);
    const r = noteMoment({ ...fresh(), story: emptyStory() }, { scenes: CUTSCENES, moment: m }, ctx);
    expect(r.ok && r.state.story.due).toEqual([]);
    expect(r.ok && Object.keys(r.state.story.told)).toEqual(expect.arrayContaining(['E01', 'E03', 'G01', 'G02']));
  });

  it.each(ORDER.map((_zone, i) => [`G0${i + 1}`, i + 1] as const))('%s is brought by the victory number %i alone', (id, n) => {
    const order = ['zone_forest', 'zone_mountain', 'zone_ruins', 'zone_darklamp', 'zone_coast', 'zone_storm', 'zone_turtle', 'zone_sleepless'];
    expect(due(win(order[n - 1]!, order.slice(0, n - 1))).filter((x) => x[0] === 'G')).toEqual([id]);
  });

  it('H01 needs the valley and the city', () => {
    const before = (missing: string[]) => ALL.filter((z) => !missing.includes(z));
    expect(due(win('zone_sleepless', before(['zone_darklamp', 'zone_sleepless'])))).not.toContain('H01');
    expect(due(win('zone_sleepless', before(['zone_sleepless'])))).toContain('H01');
    expect(due(win('zone_forest', before(['zone_forest'])))).not.toContain('H01');
  });
});

describe('memories: a stone read and its zone freed', () => {
  const films = CUTSCENES.flatMap((c) => (c.when.kind === 'lore' ? [[c.id, c.when.zone, c.when.loreIds] as const] : []));

  it('eight films, each on real stones of one side area of its zone', () => {
    expect(films.map(([id]) => id)).toEqual(['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08']);
    for (const [id, zone, stones] of films) {
      const map = Object.values(MAPS).find((m) => m.lore.some((l) => l.id === stones[0]))!;
      expect([map.zoneId, (ZONES[zone]!.branches ?? []).includes(map.id)], id).toEqual([zone, true]);
      for (const stone of stones) expect(map.lore.some((l) => l.id === stone), stone).toBe(true);
    }
  });

  it.each(films)('%s needs both, and the second of the two to happen now', (id, zone, stones) => {
    for (const stone of stones) {
      const trip = at(zone);
      expect(due(moment({ before: { trip }, after: { trip, loreFound: [stone] }, read: [stone] }))).not.toContain(id);
      expect(due(moment({ before: { trip, cleared: [zone] }, after: { trip, cleared: [zone], loreFound: [stone] }, read: [stone] }))).toEqual([id]);
      expect(due(moment({ before: { trip, loreFound: [stone] }, after: { trip, cleared: [zone], loreFound: [stone] }, freed: zone }))).toContain(id);
      expect(due(moment({ before: { trip, cleared: [zone], loreFound: [stone] }, after: { trip, cleared: [zone], loreFound: [stone] } }))).toEqual([]);
    }
  });
});

describe('one film at a time, far apart', () => {
  const home = moment({ before: { trip: at('zone_forest'), cleared: ['zone_forest'] }, after: { cleared: ['zone_forest'] } });
  const play = (story: StoryState, m: StoryMoment, isNew: string[] = [], now = ctx.now) => filmFor(story, CUTSCENES, m, isNew, now)?.id ?? null;

  it('the boss film goes first, its camp film on the way home, a memory on another return', () => {
    const win = moment({ before: { trip: at('zone_forest') }, after: { trip: at('zone_forest'), cleared: ['zone_forest'] }, freed: 'zone_forest' });
    const story = { due: ['E01', 'F01', 'G01'], told: {} };
    expect(play(story, win, ['E01', 'F01', 'G01'])).toBe('E01');
    const after = { due: ['F01', 'G01'], told: { E01: { at: ctx.now, end: 'seen' as const } } };
    expect(play(after, home, [], ctx.now + CAMP_GAP_MS - 1)).toBeNull();
    expect(play(after, home, [], ctx.now + CAMP_GAP_MS)).toBe('G01');
    const later = { due: ['F01'], told: { G01: { at: ctx.now, end: 'skipped' as const } } };
    expect(play(later, home, [], ctx.now + FILM_GAP_MS - 1)).toBeNull();
    expect(play(later, home, [], ctx.now + FILM_GAP_MS)).toBe('F01');
  });

  it('nothing that waits starts by a step, a fight or a panel', () => {
    const step = moment({ before: { trip: at('zone_forest'), cleared: ['zone_forest'] }, after: { trip: at('zone_forest', 'map_other'), cleared: ['zone_forest'] } });
    expect(play({ due: ['E01', 'F01', 'G01', 'G02'], told: {} }, step)).toBeNull();
    expect(play({ due: ['E01', 'G01'], told: {} }, moment({ after: { cleared: ['zone_forest'] } }))).toBeNull();
  });

  it('a film already past does not hold the next one back, and a clock set back does not lock them all', () => {
    expect(gapOver({ due: [], told: { E01: { at: ctx.now, end: 'past' } } }, CUTSCENES, scene('D02'), ctx.now)).toBe(true);
    expect(gapOver({ due: [], told: { E01: { at: ctx.now, end: 'seen' } } }, CUTSCENES, scene('D02'), ctx.now)).toBe(false);
    expect(gapOver({ due: [], told: { E01: { at: ctx.now, end: 'seen' } } }, CUTSCENES, scene('D02'), 1)).toBe(true);
  });

  it('what piles up goes to the list, but never the film that is about to start', () => {
    const w = { ...fresh(), story: { due: ['E01', 'F01', 'G01', 'F02'], told: told('G02').told } };
    const r = noteMoment(w, { scenes: CUTSCENES, moment: moment(), keep: 'E01' }, ctx);
    if (!r.ok) throw new Error(r.error);
    expect(r.state.story.due).toEqual(['E01', 'G01', 'F02']);
    expect(r.state.story.due.length).toBe(1 + MAX_WAITING);
    expect(r.state.story.told.F01?.end).toBe('past');
  });

  it('an entry film that never found its moment is past once the zone is free', () => {
    const w = { ...fresh(), story: { due: ['D02'], told: {} } };
    const r = noteMoment(w, { scenes: CUTSCENES, moment: moment({ before: { trip: at('zone_mountain') }, after: { trip: at('zone_mountain'), cleared: ['zone_mountain'] }, freed: 'zone_mountain' }) }, ctx);
    expect(r.ok && r.state.story.due).toEqual(['E02', 'G01']);
    expect(r.ok && r.state.story.told.D02?.end).toBe('past');
  });
});

describe('a save that is opened', () => {
  const veteran = (): WorldSave => {
    const w = fresh();
    const adventure = { ...initialAdventure(0), cleared: { zone_forest: 1 }, explored: { map_mountain_foot: '1', map_forest_edge: '1' } };
    return { ...w, story: emptyStory(), progression: { ...w.progression, stats: { cropsHarvested: 3, potionsBrewed: 1 } }, areas: { ...w.areas, sobi_adventure: adventure } };
  };
  const open = (w: WorldSave) => {
    const r = openStory(w, { scenes: CUTSCENES, facts: storyFacts(w) }, ctx);
    if (!r.ok) throw new Error(r.error);
    return r;
  };

  it('writes what is behind it as past, queues nothing and changes nothing else', () => {
    const w = veteran();
    const r = open(w);
    expect(Object.keys(r.state.story.told).sort()).toEqual(['A01', 'B02', 'B04', 'C01', 'D01', 'D02', 'E01', 'G01']);
    expect(Object.values(r.state.story.told).every((t) => t.end === 'past')).toBe(true);
    expect([r.state.story.due, r.events]).toEqual([[], []]);
    expect({ ...r.state, story: w.story }).toEqual(w);
  });

  it('what an earlier version left waiting does not burst out: it goes to the list', () => {
    const story: StoryState = { due: ['G01', 'D05', 'A01'], told: { E01: { at: 5, end: 'seen' } } };
    const r = open({ ...veteran(), story });
    expect(r.state.story.due).toEqual([]);
    expect(r.state.story.told).toMatchObject({ G01: { end: 'past' }, D05: { end: 'past' }, A01: { end: 'past' }, E01: { at: 5, end: 'seen' } });
  });

  it('a new world keeps its opening and has nothing behind it', () => {
    const w = fresh();
    expect(open(w).state).toBe(w);
    expect(CUTSCENES.filter((c) => hasPassed(c, storyFacts(w)))).toEqual([]);
  });

  it('a save that has done it all has nothing left', () => {
    const f: StoryFacts = facts({
      cleared: ALL, walkedZones: ALL, walkedMaps: Object.keys(MAPS), loreFound: Object.values(MAPS).flatMap((m) => m.lore.map((l) => l.id)),
      cared: ['sobi_farm', 'sobi_garden', 'sobi_aquarium', 'sobi_cloud'], visited: ['sobi_adventure'],
    });
    expect(CUTSCENES.filter((c) => !hasPassed(c, f))).toEqual([]);
  });
});
