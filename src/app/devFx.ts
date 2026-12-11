// Dev-only hook of the fx-polish work (`npm run dev` + ?dev=1; start.ts imports it behind import.meta.env.DEV, so a build has none of it).
// URL: ?weather=sunny|rainy|foggy|snowy|rainbow ?effects=off|light|full ?still=1 ?fxseed=<n> ?phase=<phase>. The values are laid over the
// world snapshot the app reads (in memory only: the store, its saves and its actions never see them). window.__sobiFx lets a capture
// script freeze the frame loop, step it by fixed amounts, count the live particles and play a one-shot effect.
import type * as Phaser from 'phaser';
import type { EffectsMode } from '../systems/animation/rankAtmosphere';
import type { DayPhase } from '../core/config/dayNight';
import { DAY_NIGHT, DAY_PHASES } from '../core/config/dayNight';
import { mulberry32 } from '../core/rng';
import type { WorldSave } from '../core/save/world';
import type { AreaVfx } from '../core/events';
import type { GameStore, StoreSnapshot } from '../core/world/gameStore';
import { ripenSparkle } from '../areas/garden/scene/gardenFx';
import { bubbles, splash } from '../areas/cloud/scene/cloudFx';
import { cloudBarRect, cloudParts, gardenMillRect, withCloudSkin } from './devFxCloud';
import { upgradeVfx } from '../systems/animation/upgradeFx';
import { WEATHER_VALUES } from '../systems/weather/weather';
import { FX_TEXTURE_KEYS, ensureFxTextures } from '../ui/world/fxTextures';
import type { FarmView } from '../areas/farm/scene/farmView';
import { fxStats } from './devFxStats';
import { cutoutFarmWalk, cutoutFps, cutoutLoadProbe, cutoutSamples } from './devCutout';

export interface FxParams {
  weather: string | null;
  effects: EffectsMode | null;
  still: boolean;
  seed: number | null;
  phase: DayPhase | null;
  /** ?cloudskin=<id>: every Cloud tier wears this plot skin (memory only). */
  cloudSkin: string | null;
}

export function readFxParams(search: string): FxParams {
  const q = new URLSearchParams(search);
  const weather = q.get('weather');
  const effects = q.get('effects');
  const phase = q.get('phase') as DayPhase | null;
  const seed = q.get('fxseed');
  return {
    weather: weather && (WEATHER_VALUES as readonly string[]).includes(weather) ? weather : null,
    effects: effects === 'off' || effects === 'light' || effects === 'full' ? effects : null,
    still: q.get('still') === '1',
    seed: seed !== null && Number.isFinite(Number(seed)) ? Number(seed) : null,
    phase: phase && DAY_PHASES.includes(phase) ? phase : null,
    cloudSkin: /^[a-z_]+$/.test(q.get('cloudskin') ?? '') ? q.get('cloudskin') : null,
  };
}

/** The same save with the URL's weather / effects / still laid over it; one result per source save, so readers can compare references. */
function overlay(p: FxParams) {
  const cache = new WeakMap<WorldSave, WorldSave>();
  return (save: WorldSave | null): WorldSave | null => {
    if (!save) return save;
    let out = cache.get(save);
    if (!out) {
      out = {
        ...save,
        settings: { ...save.settings, ...(p.effects ? { effects: p.effects } : {}), ...(p.still ? { reduceMotion: true } : {}) },
        live: p.weather ? { ...save.live, dev: { ...save.live.dev, weather: p.weather } } : save.live,
        areas: p.cloudSkin ? withCloudSkin(save.areas, p.cloudSkin) : save.areas,
      };
      cache.set(save, out);
    }
    return out;
  };
}

/** The world store as the app reads it: snapshots carry the overlay. Writes (dispatch, persist) still go to the real store. */
export function wrapStore(world: GameStore, p: FxParams): GameStore {
  const lay = overlay(p);
  const seen = new WeakMap<StoreSnapshot, StoreSnapshot>();
  const view = (s: StoreSnapshot): StoreSnapshot => {
    let v = seen.get(s);
    if (!v) seen.set(s, (v = { ...s, save: lay(s.save) }));
    return v;
  };
  return { ...world, getSnapshot: () => view(world.getSnapshot()), subscribe: (fn) => world.subscribe((s) => fn(view(s))) };
}

/** `now` for what the Areas draw (not the store's clock): shifted to the middle of the ?phase= when one is asked. */
export function shiftNow(now: number, p: FxParams): number {
  if (!p.phase) return now;
  const [h, m] = DAY_NIGHT.phases[p.phase].split(':').map(Number);
  const d = new Date(now);
  const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h ?? 12, (m ?? 0) + 20).getTime();
  return at;
}

interface FxContext {
  game: Phaser.Game;
  params: FxParams;
  burst(fx: string, pig: number): void;
  areaVfx(vfx: AreaVfx, still: boolean): void;
}

/** start.ts entry: wires the hook to the farm view (game, effects), the pig ids and the Areas' one-shot effects. */
export function attach(view: FarmView, params: FxParams, pigIds: () => string[], areaVfx: FxContext['areaVfx']) {
  attachHook({ game: view.game(), params, areaVfx, burst: (fx, i) => view.effects().burst(fx as never, i < 0 ? { kind: 'top' } : { kind: 'pig', pigId: pigIds()[i] ?? '' }, 0) });
}

/** Paints the nine shared textures on a grey and a dark ground, large, over the page (a look-at sheet; call again to hide it). */
function textureSheet(game: Phaser.Game) {
  const old = document.getElementById('sobi-fx-sheet');
  if (old) return old.remove();
  const scene = game.scene.getScenes(false)[0];
  if (!scene) return;
  ensureFxTextures(scene);
  const cell = 160;
  const canvas = document.createElement('canvas');
  canvas.id = 'sobi-fx-sheet';
  canvas.width = cell * FX_TEXTURE_KEYS.length;
  canvas.height = cell * 2;
  canvas.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;width:100vw;height:auto';
  const ctx = canvas.getContext('2d')!;
  ['#8a8a8a', '#1c1c24'].forEach((bg, row) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, row * cell, canvas.width, cell);
    FX_TEXTURE_KEYS.forEach((key, i) => {
      const img = scene.textures.get(key).getSourceImage() as CanvasImageSource & { width: number; height: number };
      const k = Math.min((cell - 24) / img.width, (cell - 24) / img.height, 3);
      ctx.drawImage(img, i * cell + (cell - img.width * k) / 2, row * cell + (cell - img.height * k) / 2, img.width * k, img.height * k);
    });
  });
  document.body.append(canvas);
}

/**
 * `ambient:<style>` (forest|mountain|ruins|coast|motes): the Adventure scene draws that battle air (and the zone's painting when it is
 * loaded) whatever the save's mode, so the air of each zone can be pictured without reaching a fight. Patches the scene instance only.
 */
function forceAmbient(adv: Phaser.Scene & Record<string, unknown>, style: string) {
  type Amb = { update(s: string | null, d: number, r: boolean, v: unknown): void; __orig?: Amb['update'] };
  const amb = adv.ambient as Amb;
  const orig = (amb.__orig ??= amb.update.bind(amb));
  amb.update = (_s, d, r, v) => orig(style, d, r, v);
  const backdrop = adv.backdrop as Phaser.GameObjects.Image;
  const key = `bg_adventure_${style}`;
  const paint = () => {
    const w = backdrop.displayWidth;
    backdrop.setTexture(key);
    backdrop.setDisplaySize(w, (w * backdrop.height) / Math.max(1, backdrop.width));
  };
  if (adv.textures.exists(key)) return paint();
  // The zone paintings load when needed: fetch this one by the scene's own manifest lookup and paint it once it is in.
  const url = (adv.deps as { image?: (id: string) => { url: string } | null }).image?.(key)?.url;
  if (!url) return;
  const img = new Image();
  img.onload = () => {
    if (!adv.textures.exists(key)) adv.textures.addImage(key, img);
    paint();
  };
  img.src = url;
}

function attachHook(c: FxContext) {
  const { game } = c;
  if (c.params.seed !== null) {
    const rng = mulberry32(c.params.seed);
    Math.random = () => rng.next();
  }
  let frozen = false;
  let virtual = 0;
  let readLoadProbe: ReturnType<typeof cutoutLoadProbe> | undefined;
  const hook = {
    freeze() {
      if (frozen) return;
      frozen = true;
      virtual = performance.now();
      game.loop.sleep();
      for (const a of document.getAnimations()) a.pause();
    },
    /** Runs `ms` of the world in fixed 1000/60 ms steps (the frame loop and the CSS animations stand still between calls). */
    step(ms: number) {
      if (!frozen) hook.freeze();
      const dt = 1000 / 60;
      for (let left = ms; left > 0; left -= dt) {
        virtual += dt;
        const replay = game.scene.getScene('adventure-battle')?.data?.get('cutoutReplay') as { now: number } | undefined;
        if (replay) replay.now += dt;
        game.step(virtual, dt);
      }
      for (const a of document.getAnimations()) {
        a.pause(); // an animation born after freeze() (a button's slide) starts running: hold it too
        a.currentTime = Number(a.currentTime ?? 0) + ms;
      }
    },
    resume() {
      if (!frozen) return;
      frozen = false;
      game.loop.wake();
      for (const a of document.getAnimations()) a.play();
    },
    stats: () => fxStats(game),
    textures: () => textureSheet(game),
    cutoutWalk: (slot: number, distance: number, start?: { x: number; y: number }) => cutoutFarmWalk(game, slot, distance, start),
    cutoutSamples: (masks = false, id?: string) => cutoutSamples(game, masks, id),
    cutoutBattle: () => game.scene.getScenes(true).find((s) => s.data.get('cutoutBattle'))?.data.get('cutoutBattle'),
    cutoutArmImpact: (actor: string) => game.scene.getScene('adventure-battle').data.set('cutoutImpactActor', actor),
    cutoutExactImpact: () => game.scene.getScene('adventure-battle').data.get('cutoutExactImpact'),
    cutoutReplay: (replay: { step: { at: number }; from: number; id: string; statuses?: string[] } | null) => {
      const now = performance.now();
      if (replay) replay.step.at = now - replay.from;
      game.scene.getScene('adventure-battle').data.set('cutoutReplay', replay ? { ...replay, now } : null);
    },
    cutoutFps: (ms: number, raw = false) => cutoutFps(game, ms, raw),
    cutoutLoadProbe: (art?: string) => art ? void (readLoadProbe = cutoutLoadProbe(game, art)) : readLoadProbe?.(),
    /** `burst:<fxId>` on pig #i (i < 0: the top of the scene, as LEVEL_UP), `vfx:<fxId>[@at]`, `upgrade:garden|cloud` (tier i), `secret`: through the same entry points the director uses. */
    play(kind: string, i = 0) {
      const [what, arg = ''] = kind.split(':');
      const scene = (key: string) => game.scene.getScene(key) as Phaser.Scene & Record<string, unknown>;
      const mid = (key: string) => scene(key).cameras.main.midPoint;
      if (what === 'burst') c.burst(arg, i);
      // The group of an upgrade is the zone / tier on screen (the scenes only play the effect for that one).
      else if (what === 'upgrade' && (arg === 'garden' || arg === 'cloud')) c.areaVfx(upgradeVfx({ area: arg, group: Number(scene(arg === 'garden' ? 'garden' : 'cloud')[arg === 'garden' ? 'zone' : 'tier'] ?? 0), rank: 1, opened: false }), c.params.still);
      else if (what === 'secret') c.areaVfx({ fx: 'fx_secret_found', at: null }, c.params.still);
      else if (what === 'ambient') forceAmbient(scene('adventure'), arg);
      else if (what === 'vfx') c.areaVfx({ fx: arg.split('@')[0]!, at: arg.split('@')[1] ?? null }, c.params.still);
      // The real effect functions of an Area, for what a hover or a state change triggers (not stable to click).
      else if (what === 'ripen') ripenSparkle(scene('garden'), mid('garden').x, mid('garden').y);
      else if (what === 'splash') splash(scene('cloud'), mid('cloud').x, mid('cloud').y);
      else if (what === 'bubbles') bubbles(scene('cloud'), mid('cloud').x, mid('cloud').y);
      // A private method of a scene, as its own input handler calls it (`call:cloud@changeTier`, argument i).
      else if (what === 'call') (scene(arg.split('@')[0]!)[arg.split('@')[1]!] as (n: number) => void).call(scene(arg.split('@')[0]!), i);
      else throw new Error(`unknown fx kind: ${kind}`);
    },
  };
  (window as unknown as { __sobiFx: typeof hook }).__sobiFx = hook;
  gameRef = game;
  frameStep = () => void (frozen && game.step(virtual, 0));
  (window as unknown as { __sobiUi: typeof uiHook }).__sobiUi = uiHook;
}

let gameRef: Phaser.Game | null = null;
/** Draws one frame of the frozen world without moving its clock (set while attached). */
let frameStep: (() => void) | null = null;

type Rect = { x: number; y: number; w: number; h: number };
/** The first match that is laid out: the Areas' overlays all exist at once and only the active one is displayed. */
const shown = (sel: string): Element | null => [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length > 0) ?? null;
const rectOf = (sel: string): Rect | null => {
  const e = shown(sel);
  if (!e) return null;
  const r = e.getBoundingClientRect();
  return { x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 };
};

/**
 * `window.__sobiUi` (ui-update-01 capture tool): screen rects in px of the HUD pieces, so a script can measure a frame instead of
 * guessing from a picture; `seek` holds every running animation at `ms` from its start (the clock of a slide that just began).
 * Read-only: it never touches the store or the save.
 */
const uiHook = {
  rects() {
    const open = shown('.a-docktgl__open');
    const dock = shown('.a-docktgl .a-dock');
    const active = document.activeElement;
    const cloud = gameRef ? cloudParts(gameRef) : null;
    return {
      vw: window.innerWidth,
      vh: window.innerHeight,
      open: rectOf('.a-docktgl__open'),
      dock: rectOf('.a-docktgl .a-dock'),
      close: rectOf('.a-docktgl__close'),
      pill: rectOf('.garden-ui__zones'),
      npc: rectOf('.npc-button'),
      cloudBar: cloudBarRect(cloud),
      cloud,
      mill: gameRef ? gardenMillRect(gameRef) : null,
      badge: rectOf('.a-docktgl__badge'),
      side: rectOf('.c-sidemenu__toggle'),
      canvas: rectOf('.app__stage canvas'),
      dot: rectOf('.a-docktgl__dot'),
      openOpacity: open ? Number(getComputedStyle(open).opacity) : null,
      openVisibility: open ? getComputedStyle(open).visibility : null,
      dockVisibility: dock ? getComputedStyle(dock).visibility : null,
      /** Animations on the dock and its content / on the frame that slides it. */
      dockAnimations: dock ? dock.getAnimations({ subtree: true }).length : null,
      frameAnimations: shown('.a-docktgl__frame')?.getAnimations().length ?? null,
      ariaExpanded: open?.getAttribute('aria-expanded') ?? null,
      focus: active instanceof HTMLElement ? `${active.tagName.toLowerCase()}.${active.className}` : null,
    };
  },
  seek(ms: number) {
    for (const a of document.getAnimations()) {
      // The place veil (a cream wash over an Area just entered) is not part of any strip: rewound, it would hide the frame.
      if ((a.effect as KeyframeEffect | null)?.target?.classList.contains('place-veil')) {
        a.cancel();
        continue;
      }
      a.pause();
      a.currentTime = ms;
    }
    frameStep?.(); // the canvas follows what the page's animations just did (the Cloud's tier bar rides the dock's slide)
  },
};
