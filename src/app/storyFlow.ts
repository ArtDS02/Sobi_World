// When a story film plays (decision 108): the rules (core/story) say which one is due, this waits for a calm moment in the film's own
// place, plays it over the game and writes down that it was told. Never more than one by itself before the player has done something
// again, never while a popup, a loading screen or another program holds the game.
import { MAPS } from '../areas/adventure/logic/config/content';
import { adventureOf, hasAdventure } from '../areas/adventure/logic/save/lens';
import { aquariumOf, hasAquarium } from '../areas/aquarium/logic/save/lens';
import type { WorldSave } from '../core/save/world';
import { CUTSCENES } from '../core/story/content';
import { hasPassed, makeDue, markPast, newlyDue, nextFilm, tellScene, variantNow, type StoryFacts, type StoryTrigger } from '../core/story/rules';
import type { EventBase } from '../core/events';
import type { GameStore } from '../core/world/gameStore';
import { vi } from '../i18n/vi';
import { isTold } from '../ui/story/library';
import { playFilm, type Film } from '../ui/story/filmPlayer';
import { FILMS } from '../ui/story/films';

const LOOK_MS = 250;
/** Looks in a row that must find the game calm: a popup that closes to open the next one is not a pause. */
const CALM_LOOKS = 3;

export interface StoryFlowDeps {
  /** The game's root: made inert under a film. */
  game: HTMLElement;
  world: Pick<GameStore, 'getSnapshot' | 'dispatch' | 'onEvents'>;
  place: () => string;
  /** Nothing else asks for the player's attention. */
  calm: () => boolean;
  assetUrl: (id: string, key?: string) => string | null;
  /** The game's keys and music rest until the returned function is called. */
  quiet: () => () => void;
  logError: (where: string, error: unknown) => void;
  /** Off for the disposable worlds of the dev tools. */
  enabled: boolean;
}

/** Films play by themselves for people: a driven browser (captures, measurements) gets them only when it asks (`?story=1`). */
export const filmsWanted = (query: string, driven: boolean): boolean => !driven || new URLSearchParams(query).has('story');

/** What the story rules need to know of a save. */
export function storyFacts(save: WorldSave): StoryFacts {
  const adventure = hasAdventure(save) ? adventureOf(save) : null;
  const run = adventure?.run && !adventure.run.rift ? adventure.run : null;
  const map = run ? MAPS[run.mapId] : undefined;
  const walkedMaps = Object.keys(adventure?.explored ?? {});
  const stat = (id: string) => (save.progression.stats[id] ?? 0) > 0;
  const cared = [
    ...(stat('cropsHarvested') ? ['sobi_garden'] : []),
    ...(hasAquarium(save) && aquariumOf(save).fish.some((f) => f.lastFedAt !== undefined) ? ['sobi_aquarium'] : []),
    ...(stat('flowersHarvested') || stat('potionsBrewed') ? ['sobi_cloud'] : []),
  ];
  return {
    trip: run && map ? { zone: run.zoneId, map: run.mapId, col: Math.floor(run.x / map.tile) } : null,
    cleared: Object.keys(adventure?.cleared ?? {}),
    walkedZones: [...new Set(walkedMaps.flatMap((id) => MAPS[id]?.zoneId ?? []))],
    walkedMaps,
    loreFound: adventure?.loreFound ?? [],
    cared,
  };
}

const onTrip = (save: WorldSave): boolean => hasAdventure(save) && adventureOf(save).run !== null;

/**
 * A fight, its reward board or the trip's result is still on the screen. A film never covers one (a quick fight has a board without a
 * battle stage, so the app's own "calm" cannot tell).
 */
export function boardUp(save: WorldSave): boolean {
  const run = hasAdventure(save) ? adventureOf(save).run : null;
  return !!run && (!!run.report || run.phase !== 'explore');
}

export function createStoryFlow(d: StoryFlowDeps) {
  let film: Film | null = null;
  let timer: number | undefined;
  let calmLooks = 0;
  /** A film just gave the game back: the next one waits until the player has done something. */
  let resting = false;
  /** A camp film was told on this stay at the camp: the next one waits for another return. */
  let campTold = false;
  /** The world whose old moments have been written down (its creation time). */
  let settled: number | null = null;

  const save = () => d.world.getSnapshot().save;
  const canPlay = () => d.enabled && d.world.getSnapshot().status === 'ready' && !d.world.getSnapshot().readOnly;
  const waiting = () => {
    const s = save();
    return s && canPlay() ? nextFilm(s.story, CUTSCENES, d.place(), !campTold && !onTrip(s)) : null;
  };

  function play(id: string, onEnd: (end: 'seen' | 'skipped') => void, goOn?: string) {
    const scene = CUTSCENES.find((c) => c.id === id);
    const s = save();
    if (!scene || !s || film) return null;
    const release = d.quiet();
    const wasInert = d.game.inert;
    d.game.inert = true;
    const { settings } = s;
    film = playFilm({
      scene,
      texts: vi.story.scenes[scene.id as keyof typeof vi.story.scenes],
      variant: variantNow(s.story, scene),
      painter: FILMS[scene.id],
      url: (ref) => d.assetUrl(...(ref.split(':') as [string, string?])),
      still: () => save()?.settings.reduceMotion ?? false,
      sound: settings.musicOn,
      ...(goOn ? { goOn } : {}),
      onError: (e) => d.logError(`story film ${scene.id}`, e),
      onEnd: (end) => {
        film = null;
        d.game.inert = wasInert;
        release();
        resting = true;
        onEnd(end);
      },
    });
    d.game.after(film.root);
    film.root.focus();
    return film;
  }

  function look() {
    timer = undefined;
    const scene = film ? null : waiting();
    if (!scene) return;
    const now = save();
    const covered = scene.place === 'sobi_adventure' && !!now && boardUp(now);
    calmLooks = !covered && d.calm() ? calmLooks + 1 : 0;
    if (calmLooks < CALM_LOOKS) return void (timer = window.setTimeout(look, LOOK_MS));
    calmLooks = 0;
    play(scene.id, (end) => {
      if (scene.when.kind === 'campAfter') campTold = true;
      void d.world.dispatch((w, c) => tellScene(w, { sceneId: scene.id, end }, c));
    });
  }
  /** A save just opened: films whose moment is behind it go to the list, none of them plays by itself. */
  function settle() {
    const s = save();
    if (!s || !canPlay() || settled === s.meta.createdAt) return;
    settled = s.meta.createdAt;
    const facts = storyFacts(s);
    if (CUTSCENES.some((c) => !(c.id in s.story.told) && !s.story.due.includes(c.id) && hasPassed(c, facts))) {
      void d.world.dispatch((w, c) => markPast(w, { scenes: CUTSCENES, facts }, c));
    }
  }
  /** Something happened: if a film waits here, it plays at the next calm moment. */
  function wake() {
    settle();
    if (timer === undefined && !film && !resting && waiting()) look();
  }
  function happened(trigger: StoryTrigger) {
    const s = save();
    if (!s || !canPlay() || newlyDue(s.story, CUTSCENES, trigger).length === 0) return;
    void d.world.dispatch((w, c) => makeDue(w, { scenes: CUTSCENES, trigger }, c));
  }

  // Only what the player did counts: time passing, here or away, never starts a film.
  d.world.onEvents((events, origin) => {
    if (origin !== 'action') return;
    const types = new Set(events.map((e) => e.type).filter((type) => !type.startsWith('STORY_')));
    if (types.size > 0) resting = false;
    for (const type of types) queueMicrotask(() => happened({ kind: 'event', type }));
    if ([...types].some((type) => type.startsWith('ADVENTURE_'))) queueMicrotask(progressed);
  });
  function progressed() {
    const s = save();
    if (s && onTrip(s)) campTold = false;
    if (s) happened({ kind: 'progress', facts: storyFacts(s) });
  }

  return {
    wake,
    /** A film the player already knows, once more (the list of films): nothing is written, and the films that wait go on waiting as before. */
    replay(id: string, onEnd: () => void) {
      const s = save();
      const was = resting;
      if (s && isTold(s.story, id)) play(id, () => ((resting = was), onEnd()), vi.story.library.back);
    },
    /** The player came to a place. */
    arrived(place: string) {
      resting = campTold = false;
      settle();
      happened({ kind: 'arrive', place });
      progressed();
      wake();
    },
    /** FeedbackDirector: a film just became due. Silent itself; true when the event was a film's. */
    present(event: EventBase): boolean {
      if (event.type === 'STORY_DUE') wake();
      return event.type.startsWith('STORY_');
    },
  };
}
