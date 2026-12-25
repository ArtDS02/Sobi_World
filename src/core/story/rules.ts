// Which film is due, which one plays next, and the two actions that write it down (decision 108). Pure: the app says what
// happened and where the player is; a reward or progress never depends on a film.
import type { WorldSave } from '../save/world';
import type { ActionContext, ActionResultOf } from '../types';
import type { Cutscene } from './content';
import type { SceneEnd, StoryState } from './state';

/** How far the player has got, read off the save by the app (the core knows no Area). */
export interface StoryFacts {
  /** The zone trip under way and where the party stands (never the Rift); null at the camp. */
  trip: { zone: string; map: string; col: number } | null;
  /** Zones whose boss is beaten. */
  cleared: readonly string[];
  /** Zones and areas the party has ever walked in. */
  walkedZones: readonly string[];
  walkedMaps: readonly string[];
  /** Places whose first care (the act their film waits for) left a trace in the save. */
  cared: readonly string[];
}

export type StoryTrigger =
  | { kind: 'newWorld' }
  | { kind: 'arrive'; place: string }
  | { kind: 'event'; type: string }
  | { kind: 'progress'; facts: StoryFacts };

export type StoryEvent =
  | { type: 'STORY_DUE'; scenes: string[] }
  | { type: 'STORY_TOLD'; sceneId: string; end: SceneEnd };

function matches(s: Cutscene, t: StoryTrigger): boolean {
  const w = s.when;
  switch (w.kind) {
    case 'newWorld':
      return t.kind === 'newWorld';
    case 'arrive':
      return t.kind === 'arrive' && t.place === s.place;
    case 'event':
      return t.kind === 'event' && w.types.includes(t.type);
  }
  if (t.kind !== 'progress') return false;
  const { trip, cleared } = t.facts;
  if (w.kind === 'campAfter') return !trip && cleared.length >= w.cleared;
  if (w.kind === 'zoneCleared') return cleared.includes(w.zone);
  // An entry film never follows its zone's boss: a zone already freed keeps it for the list of films.
  if (trip?.zone !== w.zone || cleared.includes(w.zone)) return false;
  const wait = w.waitFor;
  return !wait || wait.orOn.includes(trip.map) || (trip.map === wait.map && trip.col >= wait.fromCol);
}

/** The moment of this film is already behind the player: asked when a save is opened, so that nothing old is played. */
export function hasPassed(s: Cutscene, f: StoryFacts): boolean {
  const w = s.when;
  switch (w.kind) {
    case 'newWorld':
    case 'arrive':
      return false; // settled by the save migration (state.ts)
    case 'event':
      return f.cared.includes(s.place);
    case 'enterZone':
      return f.cleared.includes(w.zone) || (w.waitFor ? w.waitFor.orOn.some((m) => f.walkedMaps.includes(m)) : f.walkedZones.includes(w.zone));
    case 'zoneCleared':
      return f.cleared.includes(w.zone);
    case 'campAfter':
      return !f.trip && f.cleared.length >= w.cleared;
  }
}

const untold = (story: StoryState, s: Cutscene): boolean => !story.due.includes(s.id) && !(s.id in story.told);

/** The films `trigger` makes due that are neither waiting nor told. */
export const newlyDue = (story: StoryState, scenes: readonly Cutscene[], trigger: StoryTrigger): string[] =>
  scenes.filter((s) => matches(s, trigger) && untold(story, s)).map((s) => s.id);

const pastEntries = (ids: readonly string[], at: number): StoryState['told'] => Object.fromEntries(ids.map((id) => [id, { at, end: 'past' as const }]));

/**
 * Several camp films at once (zones freed one after another without going home): only the earliest plays by itself, the rest are
 * written as past.
 */
export function makeDue(world: WorldSave, args: { scenes: readonly Cutscene[]; trigger: StoryTrigger }, ctx: ActionContext): ActionResultOf<WorldSave, StoryEvent> {
  const ids = newlyDue(world.story, args.scenes, args.trigger);
  if (ids.length === 0) return { ok: true, state: world, events: [] };
  const later = args.scenes.filter((s) => s.when.kind === 'campAfter' && ids.includes(s.id)).slice(1).map((s) => s.id);
  const due = ids.filter((id) => !later.includes(id));
  return {
    ok: true,
    state: { ...world, story: { due: [...world.story.due, ...due], told: { ...world.story.told, ...pastEntries(later, ctx.now) } } },
    events: [{ type: 'STORY_DUE', scenes: due }],
  };
}

/** Writes every film whose moment is behind the player as `past`. Run once when a world is opened, before the player does anything. */
export function markPast(world: WorldSave, args: { scenes: readonly Cutscene[]; facts: StoryFacts }, ctx: ActionContext): ActionResultOf<WorldSave, StoryEvent> {
  const ids = args.scenes.filter((s) => untold(world.story, s) && hasPassed(s, args.facts)).map((s) => s.id);
  if (ids.length === 0) return { ok: true, state: world, events: [] };
  return { ok: true, state: { ...world, story: { ...world.story, told: { ...world.story.told, ...pastEntries(ids, ctx.now) } } }, events: [] };
}

/** The oldest waiting film of this place. */
export const nextFilm = (story: StoryState, scenes: readonly Cutscene[], place: string): Cutscene | null => {
  for (const id of story.due) {
    const scene = scenes.find((s) => s.id === id && s.place === place);
    if (scene) return scene;
  }
  return null;
};

/** How a film is told now: the variant whose earlier film the player already knows, or null for the plain telling. */
export const variantNow = (story: StoryState, scene: Cutscene): string | null => scene.variants?.find((v) => v.after in story.told)?.id ?? null;

/** The film ended (watched, or passed over): it never comes back by itself. */
export function tellScene(world: WorldSave, args: { sceneId: string; end: SceneEnd }, ctx: ActionContext): ActionResultOf<WorldSave, StoryEvent> {
  const { due, told } = world.story;
  if (!due.includes(args.sceneId)) return { ok: false, error: 'INVALID_REQUEST' };
  return {
    ok: true,
    state: { ...world, story: { due: due.filter((id) => id !== args.sceneId), told: { ...told, [args.sceneId]: { at: ctx.now, end: args.end } } } },
    events: [{ type: 'STORY_TOLD', sceneId: args.sceneId, end: args.end }],
  };
}
