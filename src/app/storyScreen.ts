// One film over the game, from the first wisp of mist to the last (decision 108, update 1.1): the game rests, mist covers it, the film's
// first picture comes out of the mist; at the end, or when it is passed over, the same way back, shorter.
import type { WorldSave } from '../core/save/world';
import type { Cutscene } from '../core/story/content';
import { variantNow } from '../core/story/rules';
import type { SceneEnd } from '../core/story/state';
import { vi } from '../i18n/vi';
import { createMistTransition } from '../ui/components/mistTransition';
import { playFilm } from '../ui/story/filmPlayer';
import { FILMS } from '../ui/story/films';

/** Into the film: the mist thickens, then the first picture comes out of it. */
const IN_MS = 1050;
const OUT_OF_MIST_MS = 1100;
/** Back to the game. */
const AWAY_MS = 620;
const BACK_MS = 700;
/** Pictures that take longer than this no longer hold the mist: the film's own waiting line shows. */
const PATIENCE_MS = 6000;

export interface StoryScreenDeps {
  /** The game's root: made inert under a film. */
  game: HTMLElement;
  assetUrl: (id: string, key?: string) => string | null;
  /** The game's keys and music rest until the returned function is called. */
  quiet: () => () => void;
  /** Whether a film's music sounds and how loud, from the player's volume sliders; absent = the save's music switch, full volume. */
  sound?: () => { on: boolean; volume: number };
  logError: (where: string, error: unknown) => void;
}

const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));

/** `ended` runs as soon as the film is over (so it is written down even if the game closes now), `back` once the game is clear again. */
export function showFilm(d: StoryScreenDeps, scene: Cutscene, save: WorldSave, on: { ended: (end: SceneEnd) => void; back: () => void; goOn?: string }): void {
  const { settings } = save;
  const release = d.quiet();
  const wasInert = d.game.inert;
  d.game.classList.add('is-under-film'); // stays in sight until the mist has closed (the loading screen hides an inert game)
  d.game.inert = true;
  const mist = createMistTransition({ tint: 'story', still: () => settings.reduceMotion || settings.effects === 'off' });
  let over = false;

  const film = playFilm({
    scene,
    texts: vi.story.scenes[scene.id as keyof typeof vi.story.scenes],
    variant: variantNow(save.story, scene),
    painter: FILMS[scene.id],
    url: (ref) => d.assetUrl(...(ref.split(':') as [string, string?])),
    still: () => settings.reduceMotion,
    sound: d.sound?.().on ?? settings.musicOn,
    volume: d.sound?.().volume ?? 1,
    ...(on.goOn ? { goOn: on.goOn } : {}),
    onError: (e) => d.logError(`story film ${scene.id}`, e),
    onEnd: (end) => {
      over = true;
      on.ended(end);
      void leave();
    },
  });
  d.game.after(film.root);

  async function enter() {
    await mist.cover(IN_MS);
    if (over) return;
    film.unveil();
    await Promise.race([film.ready, wait(PATIENCE_MS)]);
    if (over) return;
    film.start();
    await mist.reveal(OUT_OF_MIST_MS);
  }
  async function leave() {
    // Passed over before it was ever seen: the mist only thins out again.
    if (film.seen()) await mist.cover(AWAY_MS);
    film.close();
    d.game.inert = wasInert;
    d.game.classList.remove('is-under-film');
    await mist.reveal(BACK_MS);
    mist.dispose();
    release();
    on.back();
  }
  void enter();
}
