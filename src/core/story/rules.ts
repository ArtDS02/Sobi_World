// Which film is due and which one plays now (decision 108, reworked in 1.1). Pure: the app says what the player has just done.
//
// A film plays by itself only as the direct result of an act of this session (`StoryMoment`): what a save already holds when it is
// opened never starts one, its films go to the list quietly (`openStory`). One film per moment, a long gap between two of them; one
// that has to wait gets another chance at a later moment of its own kind, and what piles up goes to the list.
import type { WorldSave } from '../save/world';
import type { ActionContext, ActionResultOf } from '../types';
import type { Cutscene } from './content';
import type { SceneEnd, StoryState } from './state';

/** How far the player has got, read off the save by the app (the core knows no Area). */
export interface StoryFacts {
  /** Nothing has been done in this world yet. */
  fresh: boolean;
  /** The zone trip under way and where the party stands (never the Rift); null at the camp. */
  trip: { zone: string; map: string; col: number } | null;
  /** No trip of any kind is under way. */
  home: boolean;
  /** Zones whose boss is beaten. */
  cleared: readonly string[];
  /** Zones and areas the party has ever walked in. */
  walkedZones: readonly string[];
  walkedMaps: readonly string[];
  /** The column the party has certainly reached, for the areas an entry film waits in. */
  farthest: Readonly<Record<string, number>>;
  /** Lore stones the party has read. */
  loreFound: readonly string[];
  /** Places whose first care (the act their film waits for) left a trace in the save. */
  cared: readonly string[];
  /** Places the player has already done something in. */
  visited: readonly string[];
}

/** One act of the player, just now. */
export interface StoryMoment {
  place: string;
  /** The player came to `place` with this act. */
  arrived: boolean;
  /** Types of the game's events it caused. */
  events: readonly string[];
  /** The zone whose boss fell for the first time with this very act. */
  freed: string | null;
  /** The lore stones read with this very act. */
  read: readonly string[];
  before: StoryFacts;
  after: StoryFacts;
}

export type StoryEvent =
  | { type: 'STORY_DUE'; scenes: string[] }
  | { type: 'STORY_TOLD'; sceneId: string; end: SceneEnd };

type When<K extends Cutscene['when']['kind']> = Extract<Cutscene['when'], { kind: K }>;

/** Between the end of a film and the next one that starts by itself. The opening is part of starting a game: a short breath is enough. */
export const FILM_GAP_MS = 4 * 60_000;
export const OPENING_GAP_MS = 30_000;
/** The camp has its own moment, the return home: after a boss's film it only asks that the player has done something else meanwhile. */
export const CAMP_GAP_MS = 60_000;
/** Films waiting for another chance; the oldest beyond this go to the list. */
export const MAX_WAITING = 2;

/** Enough zones freed, and the named ones among them. */
const enough = (w: When<'campAfter'>, cleared: readonly string[]): boolean => cleared.length >= w.cleared && (w.zones ?? []).every((z) => cleared.includes(z));
const readOne = (w: When<'lore'>, stones: readonly string[]): boolean => w.loreIds.some((id) => stones.includes(id));
/** The party stands where the entry film of this zone belongs. */
function standsIn(w: When<'enterZone'>, trip: StoryFacts['trip']): boolean {
  if (trip?.zone !== w.zone) return false;
  const wait = w.waitFor;
  return !wait || wait.orOn.includes(trip.map) || (trip.map === wait.map && trip.col >= wait.fromCol);
}

/** The moment of this film is already behind the player. */
export function hasPassed(s: Cutscene, f: StoryFacts): boolean {
  const w = s.when;
  switch (w.kind) {
    case 'newWorld':
      return !f.fresh;
    case 'arrive':
      return f.visited.includes(s.place);
    case 'event':
      return f.cared.includes(s.place);
    case 'enterZone': {
      if (f.cleared.includes(w.zone)) return true;
      const wait = w.waitFor;
      return wait ? wait.orOn.some((m) => f.walkedMaps.includes(m)) || (f.farthest[wait.map] ?? -1) >= wait.fromCol : f.walkedZones.includes(w.zone);
    }
    case 'zoneCleared':
      return f.cleared.includes(w.zone);
    case 'lore':
      return f.cleared.includes(w.zone) && readOne(w, f.loreFound);
    case 'campAfter':
      return enough(w, f.cleared);
  }
}

/** This act, and nothing older, is what the film tells about. */
export function startsWith(s: Cutscene, m: StoryMoment): boolean {
  if (hasPassed(s, m.before)) return false;
  const w = s.when;
  switch (w.kind) {
    case 'newWorld':
      return false; // put into a world when it is made (`openingFilms`)
    case 'arrive':
      return m.arrived && m.place === s.place;
    case 'event':
      return w.types.some((type) => m.events.includes(type));
    case 'enterZone':
      return standsIn(w, m.after.trip) && !m.after.cleared.includes(w.zone);
    case 'zoneCleared':
      return m.freed === w.zone;
    case 'lore':
      return m.freed === w.zone ? readOne(w, m.after.loreFound) : m.after.cleared.includes(w.zone) && readOne(w, m.read);
    case 'campAfter':
      return m.freed !== null && enough(w, m.after.cleared); // told once the party is home
  }
}

/** The party has just come home, or the player to the camp. */
const homecoming = (m: StoryMoment): boolean => m.after.home && (m.arrived || !m.before.home);

/** A film that is due may start with this act: at its own moment, or, when it had to wait, at another calm one of the same kind. */
function fits(s: Cutscene, m: StoryMoment, isNew: boolean): boolean {
  if (s.place !== m.place) return false;
  const w = s.when;
  switch (w.kind) {
    case 'newWorld':
      return m.arrived;
    case 'arrive':
      return m.arrived;
    case 'event':
      return w.types.some((type) => m.events.includes(type));
    case 'enterZone':
      return standsIn(w, m.after.trip) && !m.after.cleared.includes(w.zone) && (isNew || m.before.trip?.map !== m.after.trip?.map);
    case 'zoneCleared':
    case 'lore':
      return isNew || homecoming(m);
    case 'campAfter':
      return homecoming(m);
  }
}

/** The place and the state a film that is about to start needs still hold (it may wait a little for a fight or a panel to close). */
export function stillFits(s: Cutscene, place: string, f: StoryFacts): boolean {
  if (s.place !== place) return false;
  if (s.when.kind === 'campAfter') return f.home;
  return s.when.kind !== 'enterZone' || (standsIn(s.when, f.trip) && !f.cleared.includes(s.when.zone));
}

/** Long enough since the last film that played by itself for `next` to start. `now`: the world's clock; one set back counts as a gap. */
export function gapOver(story: StoryState, scenes: readonly Cutscene[], next: Cutscene, now: number): boolean {
  const gap = next.when.kind === 'campAfter' ? CAMP_GAP_MS : FILM_GAP_MS;
  return scenes.every((s) => {
    const told = story.told[s.id];
    if (!told || told.end === 'past' || told.at > now) return true;
    return now - told.at >= (s.when.kind === 'newWorld' ? OPENING_GAP_MS : gap);
  });
}

const untold = (story: StoryState, s: Cutscene): boolean => !story.due.includes(s.id) && !(s.id in story.told);
const pastEntries = (ids: readonly string[], at: number): StoryState['told'] => Object.fromEntries(ids.map((id) => [id, { at, end: 'past' as const }]));

/** The films a world is made with. */
export const openingFilms = (scenes: readonly Cutscene[]): string[] => scenes.filter((s) => s.when.kind === 'newWorld').map((s) => s.id);

/** The films this act makes due that are neither waiting nor told. */
export const newlyDue = (story: StoryState, scenes: readonly Cutscene[], m: StoryMoment): string[] => scenes.filter((s) => untold(story, s) && startsWith(s, m)).map((s) => s.id);

/**
 * What an act does to the films: the ones it brings become due; whatever else is behind the player by now (a tool raised the save, too
 * many films waiting, a zone freed before its entry film found its moment) goes to the list. The unchanged world when nothing changes.
 * `keep`: the film that is about to start.
 */
export function noteMoment(world: WorldSave, args: { scenes: readonly Cutscene[]; moment: StoryMoment; keep?: string | null }, ctx: Pick<ActionContext, 'now'>): ActionResultOf<WorldSave, StoryEvent> {
  const { scenes, moment: m } = args;
  const { story } = world;
  const fresh = newlyDue(story, scenes, m);
  const late = (id: string) => {
    const w = scenes.find((s) => s.id === id)?.when;
    return w?.kind === 'enterZone' && m.after.cleared.includes(w.zone);
  };
  const waiting = [...story.due, ...fresh].filter((id) => id !== args.keep && !late(id));
  const room = Math.max(MAX_WAITING, fresh.length);
  const due = [...story.due.filter((id) => id === args.keep && !late(id)), ...waiting.slice(-room)];
  const passed = scenes.filter((s) => untold(story, s) && !fresh.includes(s.id) && hasPassed(s, m.after)).map((s) => s.id);
  const past = [...story.due.filter((id) => !due.includes(id)), ...passed];
  if (fresh.length === 0 && past.length === 0) return { ok: true, state: world, events: [] };
  return {
    ok: true,
    state: { ...world, story: { due, told: { ...story.told, ...pastEntries(past, ctx.now) } } },
    events: fresh.length > 0 ? [{ type: 'STORY_DUE', scenes: fresh }] : [],
  };
}

/** The one film that starts with this act, or null. `isNew`: the films the act itself brought; they go before the ones that waited. */
export function filmFor(story: StoryState, scenes: readonly Cutscene[], m: StoryMoment, isNew: readonly string[], now: number): Cutscene | null {
  const able = story.due.flatMap((id) => scenes.find((s) => s.id === id) ?? []).filter((s) => fits(s, m, isNew.includes(s.id)) && gapOver(story, scenes, s, now));
  // A camp film only ever fits a return home, and that is its one moment: it goes before the others that waited for one.
  return able.find((s) => isNew.includes(s.id)) ?? able.find((s) => s.when.kind === 'campAfter') ?? able[0] ?? null;
}

/**
 * A save was opened (launch, import, restored backup, a file changed from outside): every film whose moment is behind it is written as
 * past, and so is everything that was waiting. Only the opening of a world nothing was done in yet still waits.
 */
export function openStory(world: WorldSave, args: { scenes: readonly Cutscene[]; facts: StoryFacts }, ctx: Pick<ActionContext, 'now'>): ActionResultOf<WorldSave, StoryEvent> {
  const { story } = world;
  const opening = (id: string) => args.facts.fresh && args.scenes.find((s) => s.id === id)?.when.kind === 'newWorld';
  const due = story.due.filter(opening);
  const past = [...story.due.filter((id) => !opening(id)), ...args.scenes.filter((s) => untold(story, s) && hasPassed(s, args.facts)).map((s) => s.id)];
  if (past.length === 0) return { ok: true, state: world, events: [] };
  return { ok: true, state: { ...world, story: { due, told: { ...pastEntries(past, ctx.now), ...story.told } } }, events: [] };
}

/** How a film is told now: the variant whose earlier film the player already knows, or null for the plain telling. */
export const variantNow = (story: StoryState, scene: Cutscene): string | null => scene.variants?.find((v) => v.after in story.told)?.id ?? null;

/** The film ended (watched, or passed over): it never comes back by itself. */
export function tellScene(world: WorldSave, args: { sceneId: string; end: SceneEnd }, ctx: Pick<ActionContext, 'now'>): ActionResultOf<WorldSave, StoryEvent> {
  const { due, told } = world.story;
  if (!due.includes(args.sceneId)) return { ok: false, error: 'INVALID_REQUEST' };
  return {
    ok: true,
    state: { ...world, story: { due: due.filter((id) => id !== args.sceneId), told: { ...told, [args.sceneId]: { at: ctx.now, end: args.end } } } },
    events: [{ type: 'STORY_TOLD', sceneId: args.sceneId, end: args.end }],
  };
}
