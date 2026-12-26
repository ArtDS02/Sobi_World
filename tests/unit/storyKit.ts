// What the tests of the story films share: a moment of the player built from the few facts that matter to it.
import type { StoryFacts, StoryMoment } from '../../src/core/story/rules';

export const NO_FACTS: StoryFacts = { fresh: false, trip: null, home: true, cleared: [], walkedZones: [], walkedMaps: [], farthest: {}, loreFound: [], cared: [], visited: [] };
export const facts = (f: Partial<StoryFacts> = {}): StoryFacts => ({ ...NO_FACTS, home: !f.trip, ...f });
export const at = (zone: string, map = `map_${zone}`, col = 0): StoryFacts['trip'] => ({ zone, map, col });

export const moment = (m: { place?: string; before?: Partial<StoryFacts>; after?: Partial<StoryFacts> } & Partial<Omit<StoryMoment, 'place' | 'before' | 'after'>> = {}): StoryMoment => ({
  place: 'sobi_adventure',
  arrived: false,
  events: [],
  freed: null,
  read: [],
  ...m,
  before: facts(m.before),
  after: facts(m.after ?? m.before),
});
