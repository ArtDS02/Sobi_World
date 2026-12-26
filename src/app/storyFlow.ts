// When a story film plays (decision 108, reworked in 1.1). Only what the player does now, in this session, can start one: every act is
// compared with how the world stood just before it, and the rules (core/story) answer with at most one film. That film waits for a calm
// moment in its own place and plays over the game. A save that is opened, whatever it holds, starts nothing.
import type { EventBase } from '../core/events';
import { CUTSCENES } from '../core/story/content';
import { filmFor, newlyDue, noteMoment, openStory, stillFits, tellScene, type StoryFacts, type StoryMoment } from '../core/story/rules';
import type { GameStore } from '../core/world/gameStore';
import { vi } from '../i18n/vi';
import { isTold } from '../ui/story/library';
import { boardUp, storyFacts } from './storyFacts';
import { showFilm, type StoryScreenDeps } from './storyScreen';

const LOOK_MS = 250;
/** Looks in a row that must find the game calm: a popup that closes to open the next one is not a pause. */
const CALM_LOOKS = 3;
/** A film that finds no calm this long after its moment waits for another one, instead of jumping out of nowhere. */
const PATIENCE_LOOKS = 45_000 / LOOK_MS;

export interface StoryFlowDeps extends StoryScreenDeps {
  world: Pick<GameStore, 'getSnapshot' | 'dispatch' | 'onEvents'>;
  now: () => number;
  place: () => string;
  /** Nothing else asks for the player's attention. */
  calm: () => boolean;
  /** Off for the disposable worlds of the dev tools. */
  enabled: boolean;
}

/** Films play by themselves for people: a driven browser (captures, measurements) gets them only when it asks (`?story=1`). */
export const filmsWanted = (query: string, driven: boolean): boolean => !driven || new URLSearchParams(query).has('story');

type Act = Pick<StoryMoment, 'arrived' | 'events' | 'freed' | 'read'>;

/** What an act did, read off its events. */
function actOf(events: readonly EventBase[]): Act {
  const list = events as readonly (EventBase & { zoneId?: string; first?: boolean; loreId?: string })[];
  return {
    arrived: false,
    events: [...new Set(list.map((e) => e.type))],
    freed: list.find((e) => e.type === 'ADVENTURE_ZONE_CLEARED' && e.first)?.zoneId ?? null,
    read: list.flatMap((e) => (e.type === 'ADVENTURE_LORE_FOUND' && e.loreId ? [e.loreId] : [])),
  };
}

export function createStoryFlow(d: StoryFlowDeps) {
  let playing = false;
  let timer: number | undefined;
  let calmLooks = 0;
  let looks = 0;
  /** The film whose moment is now; it starts at the first calm. */
  let next: string | null = null;
  /** The opened save (`StoreSnapshot.opened`) whose films have been put in order, and how the world stood after the last act. */
  let settled: number | null = null;
  let opening: number | undefined;
  let before: StoryFacts | null = null;

  const snap = () => d.world.getSnapshot();
  const canPlay = () => d.enabled && snap().status === 'ready' && !!snap().save && !snap().readOnly;
  const sceneOf = (id: string | null) => CUTSCENES.find((c) => c.id === id) ?? null;

  function aim(id: string | null) {
    next = id;
    calmLooks = looks = 0;
    if (id !== null && timer === undefined && !playing) timer = window.setTimeout(look, LOOK_MS);
  }
  function look() {
    timer = undefined;
    const save = snap().save;
    const scene = sceneOf(next);
    if (!scene || !save || playing) return;
    if (!canPlay() || settled !== snap().opened || !save.story.due.includes(scene.id) || !stillFits(scene, d.place(), storyFacts(save))) return aim(null);
    const covered = scene.place === 'sobi_adventure' && boardUp(save);
    calmLooks = !covered && d.calm() ? calmLooks + 1 : 0;
    if (!covered && scene.when.kind !== 'newWorld') looks += 1;
    if (looks > PATIENCE_LOOKS) return aim(null);
    if (calmLooks < CALM_LOOKS) return void (timer = window.setTimeout(look, LOOK_MS));
    next = null;
    playing = true;
    showFilm(d, scene, save, {
      ended: (end) => void d.world.dispatch((w, c) => tellScene(w, { sceneId: scene.id, end }, c)),
      back: () => (playing = false),
    });
  }

  /**
   * A save was just opened: films whose moment is behind it go to the list. Until that is written nothing can play. Done a moment later:
   * the store takes no action while it is still reading a changed file.
   */
  function wake() {
    if (opening !== undefined || !canPlay() || settled === snap().opened) return;
    next = null;
    opening = window.setTimeout(() => {
      opening = undefined;
      const { save, opened } = snap();
      if (!save || !canPlay()) return;
      const facts = storyFacts(save);
      void d.world.dispatch((w, c) => openStory(w, { scenes: CUTSCENES, facts }, c)).then((r) => {
        if (!r.ok || snap().opened !== opened) return;
        settled = opened;
        before = storyFacts(snap().save!);
        const first = sceneOf(snap().save!.story.due[0] ?? null);
        if (first && first.place === d.place()) aim(first.id);
      });
    }, 0);
  }

  function happened(act: Act) {
    const { save, opened } = snap();
    if (!canPlay() || !save) return;
    if (settled !== opened || !before) return wake();
    const after = storyFacts(save);
    const moment: StoryMoment = { ...act, place: d.place(), before, after };
    before = after;
    const keep = playing ? null : next;
    const fresh = newlyDue(save.story, CUTSCENES, moment);
    const args = { scenes: CUTSCENES, moment, keep };
    const noted = noteMoment(save, args, { now: d.now() });
    if (noted.ok && noted.state !== save) void d.world.dispatch((w, c) => noteMoment(w, args, c));
    if (playing || keep !== null) return;
    const film = filmFor(snap().save!.story, CUTSCENES, moment, fresh, d.now());
    if (film) aim(film.id);
  }

  // Only what the player did counts: time passing, here or away, never starts a film.
  d.world.onEvents((events, origin) => {
    if (origin !== 'action') return;
    const own = events.filter((e) => !e.type.startsWith('STORY_'));
    if (own.length > 0) queueMicrotask(() => happened(actOf(own)));
  });

  return {
    /** The world changed: a save that was just opened is put in order first. */
    wake,
    /** A film the player already knows, once more (the list of films): nothing is written. */
    replay(id: string, onEnd: () => void) {
      const save = snap().save;
      const scene = sceneOf(id);
      if (!save || !scene || playing || !isTold(save.story, id)) return;
      playing = true;
      showFilm(d, scene, save, { ended: () => {}, back: () => ((playing = false), onEnd()), goOn: vi.story.library.back });
    },
    /** The player came to a place. */
    arrived(place: string) {
      if (next !== null && sceneOf(next)?.place !== place) aim(null);
      happened({ arrived: true, events: [], freed: null, read: [] });
    },
    /** FeedbackDirector: true when the event was a film's (it has no toast or sound of its own). */
    present: (event: EventBase): boolean => event.type.startsWith('STORY_'),
  };
}
