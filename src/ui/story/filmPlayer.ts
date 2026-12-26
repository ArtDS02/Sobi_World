// The film screen (decision 108): a black page over the whole game with a 16:9 picture, subtitles, and pause / next / skip / sound.
// It is made hidden and still: the mist in front of it (app/storyScreen) unveils it, starts it, and takes it away again.
// The clock is the player's own; the music follows it, so a film also runs where sound is off, blocked or missing. A film that cannot
// load or draw tells its summary instead and gives the game back.
import type { Cutscene } from '../../core/story/content';
import { vi } from '../../i18n/vi';
import { el } from '../dom';
import { bandAt, captionAt, nextShot, titleAt, type FilmTexts } from './captions';
import { surface, type Art, type MakePainter, type Paint } from './painter';

/** The longest step of the film's clock: after a stall the film goes on from where it was. */
const MAX_STEP_MS = 100;
const MUSIC_DRIFT_S = 0.25;
const IDLE_MS = 2600;

export interface FilmDeps {
  scene: Cutscene;
  texts: FilmTexts;
  variant: string | null;
  painter: MakePainter | undefined;
  /** URL of a manifest reference (`id` or `id:state`); null when there is none. */
  url: (ref: string) => string | null;
  still: () => boolean;
  /** Whether the player's settings let it sound; the film's own button changes it for this film only. */
  sound: boolean;
  /** Loudness of its music, 0..1 (the player's volume sliders). */
  volume?: number;
  /** The button that gives the game back after the summary, when it does not lead into the game. */
  goOn?: string;
  onError: (error: unknown) => void;
  onEnd: (end: 'seen' | 'skipped') => void;
}

export interface Film {
  root: HTMLElement;
  /** Its first picture is drawn (or it has given up and shows its summary). */
  ready: Promise<void>;
  /** Shows the page, still on its first picture. */
  unveil(): void;
  /** The clock and the music start. */
  start(): void;
  /** It has been unveiled. */
  seen(): boolean;
  close(): void;
}

/** The music comes in and goes out with the mist. */
const MUSIC_IN_S = 1.4;
const MUSIC_OUT_MS = 560;

const loadPicture = async (name: string, url: string | null): Promise<[string, HTMLImageElement]> => {
  if (!url) throw new Error(`film picture ${name} has no file`);
  const img = new Image();
  img.src = url;
  await img.decode();
  return [name, img];
};

export function playFilm(d: FilmDeps): Film {
  const T = vi.story.player;
  const { scene, texts } = d;
  const { canvas, ctx } = surface();
  const who = el('span', { class: 'film__who' });
  const line = el('span', { class: 'film__line' });
  const words = el('p', { class: 'film__words', attrs: { 'aria-live': 'polite' } }, who, line);
  const band = el('div', { class: 'film__band' });
  const title = el('div', { class: 'film__title', attrs: { 'aria-hidden': 'true' } }, el('strong', { text: texts.title }), el('span', { text: texts.subtitle }));
  const waiting = el('p', { class: 'film__waiting', text: T.loading, attrs: { role: 'status' } });
  const button = (label: string, fn: () => void) => el('button', { class: 'film__btn', text: label, attrs: { type: 'button' }, on: { click: fn } });
  const pauseBtn = button(T.pause, () => setPaused(!paused));
  const soundBtn = button(d.sound ? T.mute : T.unmute, () => setSound(!sound));
  const skipBtn = button(T.skip, () => finish('skipped'));
  skipBtn.classList.add('film__btn--skip');
  skipBtn.append(el('kbd', { text: 'Esc', attrs: { 'aria-hidden': 'true' } }));
  const bar = el('div', { class: 'film__bar' }, pauseBtn, button(T.next, () => next()), soundBtn, skipBtn);
  const page = el('div', { class: 'film__page' }, canvas, band, words, title, waiting);
  const root = el('section', { class: 'film is-veiled', data: { film: scene.id }, attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': texts.subtitle, tabindex: '-1' } }, page, bar);

  let paint: Paint | null = null;
  let t = 0;
  let last: number | null = null;
  let raf = 0;
  let paused = false;
  let away = false; // the window is not in front
  let sound = d.sound;
  let started = false;
  let over = false; // only the summary is left
  let ending = false;
  let closed = false;
  let musicStartedAt = 0;
  let setReady = () => {};
  const ready = new Promise<void>((done) => (setReady = done));
  let idle = 0;
  const musicUrl = d.url(scene.music);
  const music = musicUrl ? new Audio(musicUrl) : null;
  const loud = d.volume ?? 1;
  if (music) Object.assign(music, { preload: 'auto', volume: 0 });

  const running = () => paint !== null && started && !paused && !away && !over && !closed;
  function tuneMusic() {
    if (!music) return;
    if (ending) return; // fading out
    if (!running() || !sound) return music.pause();
    music.volume = loud * Math.min(1, Math.max(0, (t - musicStartedAt) / MUSIC_IN_S));
    if (Math.abs(music.currentTime - t) > MUSIC_DRIFT_S) music.currentTime = t;
    if (music.paused && !music.ended) music.play().catch(() => (sound = false, (soundBtn.textContent = T.unmute))); // blocked: the film goes on without it
  }
  function show() {
    if (!paint) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    paint(t, d.still());
    const caption = captionAt(scene, texts, d.variant, t);
    const speaker = caption?.who ? vi.story.who[caption.who] : '';
    if (caption && line.textContent !== caption.text) line.textContent = caption.text;
    if (caption && who.textContent !== speaker) who.textContent = speaker;
    words.style.opacity = String(caption?.opacity ?? 0);
    band.style.opacity = String(bandAt(scene, t));
    title.style.opacity = String(titleAt(scene, t));
  }
  function step(now: number) {
    if (!running()) return;
    t = Math.min(scene.seconds, t + Math.min(MAX_STEP_MS, now - (last ?? now)) / 1000);
    last = now;
    try {
      show();
    } catch (e) {
      return fail(e);
    }
    if (t >= scene.seconds) return ending ? undefined : finish('seen');
    tuneMusic();
    raf = requestAnimationFrame(step);
  }
  function go() {
    cancelAnimationFrame(raf);
    last = null;
    tuneMusic();
    if (running()) raf = requestAnimationFrame(step);
  }
  function setPaused(on: boolean) {
    paused = on;
    pauseBtn.textContent = on ? T.play : T.pause;
    wakeBar();
    go();
  }
  function setSound(on: boolean) {
    sound = on;
    soundBtn.textContent = on ? T.mute : T.unmute;
    tuneMusic();
  }
  function next() {
    const at = nextShot(scene, t);
    if (at === null) return finish('seen');
    musicStartedAt += at - t; // a jump is no reason for a loud entry
    t = at;
    if (paused) setPaused(false);
    else go();
  }
  function wakeBar() {
    root.classList.remove('is-idle');
    window.clearTimeout(idle);
    if (!paused) idle = window.setTimeout(() => root.classList.add('is-idle'), IDLE_MS);
  }

  function finish(end: 'seen' | 'skipped') {
    if (closed || ending) return;
    ending = true;
    if (music) {
      const from = music.volume;
      const at = performance.now();
      const fade = () => {
        const left = Math.max(0, 1 - (performance.now() - at) / MUSIC_OUT_MS);
        music.volume = from * left;
        if (left > 0 && !closed) window.setTimeout(fade, 40);
        else music.pause();
      };
      fade();
    }
    d.onEnd(end);
  }
  /** It cannot be shown: one or two sentences instead, so the thread of the story is not lost. */
  function giveUp() {
    if (over) return;
    over = true;
    go();
    const done = button(d.goOn ?? T.goOn, () => finish('skipped'));
    root.classList.add('is-over');
    root.classList.remove('is-idle');
    bar.remove();
    root.append(el('div', { class: 'film__card' }, el('h2', { text: texts.subtitle }), el('p', { text: texts.summary }), done));
    done.focus();
  }
  function fail(e: unknown) {
    if (closed) return;
    d.onError(e);
    waiting.remove();
    if (!ending) giveUp();
    setReady();
  }

  // Capture: the game's own keys never see a press meant for the film.
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Tab') return;
    const onButton = e.target instanceof HTMLButtonElement && (e.code === 'Space' || e.code === 'Enter');
    e.stopPropagation();
    if (onButton || e.repeat || ending) return;
    if (e.code === 'Escape') finish('skipped');
    else if (over || !started) return;
    else if (e.code === 'Space') setPaused(!paused);
    else if (e.code === 'ArrowRight') next();
    else return;
    e.preventDefault();
  };
  const onAway = () => {
    away = document.hidden || !document.hasFocus();
    go();
  };
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('blur', onAway);
  window.addEventListener('focus', onAway);
  document.addEventListener('visibilitychange', onAway);
  root.addEventListener('pointermove', wakeBar);
  wakeBar();

  function close() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    window.clearTimeout(idle);
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('blur', onAway);
    window.removeEventListener('focus', onAway);
    document.removeEventListener('visibilitychange', onAway);
    if (music) {
      music.pause();
      music.removeAttribute('src'); // lets go of the file
    }
    paint = null;
    canvas.width = canvas.height = 0; // the pictures and this frame are free at once
    root.remove();
  }

  void (async () => {
    try {
      if (!d.painter) throw new Error(`no drawing code for film ${scene.id}`);
      const art: Art = Object.fromEntries(await Promise.all(Object.entries(scene.art).map(([name, ref]) => loadPicture(name, d.url(ref)))));
      if (closed || ending) return;
      paint = d.painter({ ctx, art, seconds: scene.seconds, variant: d.variant });
      waiting.remove();
      show();
      setReady();
      go();
    } catch (e) {
      fail(e);
    }
  })();

  return {
    root,
    ready,
    unveil() {
      root.classList.remove('is-veiled');
      (root.querySelector<HTMLElement>('.film__card button') ?? root).focus();
    },
    start() {
      started = true;
      go();
    },
    seen: () => !root.classList.contains('is-veiled'),
    close,
  };
}
