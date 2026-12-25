// Dev-only pilot of the layered 2D map (`npm run dev` + ?dev&map2d; start.ts imports it behind import.meta.env.DEV, so
// a build has none of it). On a trip, F8 opens a pack (?pack=<path>) over the sleeping Adventure scene and closes it
// again; it also closes by itself when the walk ends. While it is open the walk's HUD is hidden (H shows it again).
// Nothing here reaches the store, the save or the settings.
// window.map2dPilot lets a script drive and read it.
import type * as Phaser from 'phaser';
import { ADVENTURE_SCENE_KEY } from '../areas/adventure/scene/AdventureScene';
import { packTextures, removePackTextures } from '../areas/adventure/scene/map2d/packView';
import { PILOT_SCENE_KEY, PilotScene, type PilotDeps } from '../areas/adventure/scene/map2d/pilotScene';
import type { ControlInput } from '../ui/world/controlInput';
import { packFiles, parsePack, type PackResult } from '../areas/adventure/logic/map2d/pack';

const DEFAULT_PACK = '/art_inbox/.codex/map-2d/game-thu';

/** The walk's HUD: wallet and level pills, the party cluster, the coin chip and the compass (its glass, map and name). Its three round buttons and the Menu's list stay: the way out of the pilot. */
const WALK_HUD_CSS =
  '.adventure-ui .a-hud__pills, .adventure-ui .adventure-explore__top, .adventure-ui .adventure-ui__coin-chip { visibility: hidden !important; } ' +
  '.adventure-ui .adventure-explore__where { visibility: hidden !important; background: none !important; border-color: transparent !important; box-shadow: none !important; } ' +
  '.adventure-ui .adventure-explore__where .adventure-explore__buttons, .adventure-ui .adventure-explore__where .adventure-explore__menu { visibility: visible !important; }';

type Deps = Pick<PilotDeps, 'read' | 'paused' | 'reduceMotion'> & { input: Pick<ControlInput, 'held' | 'onPress'> };

/** The pilot is open: it owns the key that hides the HUD (the control `dock`, H by default) and the Adventure's own hide key stands down. */
let pilotOpen = false;
export const pilotIsOpen = (): boolean => pilotOpen;

/** The pack's scene.json. A missing file comes back as the dev server's HTML page; the check says what is wrong with it. */
async function loadPack(base: string): Promise<PackResult> {
  try {
    const text = await (await fetch(`${base}/scene.json`)).text();
    let raw: unknown = text;
    try {
      raw = JSON.parse(text);
    } catch {
      // Not JSON: parsePack names the wrong shape.
    }
    return parsePack(raw);
  } catch (e) {
    return { ok: false, reason: `scene.json: ${(e as Error).message}` };
  }
}

export function attach(game: Phaser.Game, deps: Deps) {
  const base = new URLSearchParams(location.search).get('pack') ?? DEFAULT_PACK;
  let phase: 'closed' | 'loading' | 'open' = 'closed';
  let scene: PilotScene | null = null;
  let packError = '';
  let closeAsked = false;
  /** Ends the wait of the `open()` under way. */
  let settle: () => void = () => {};

  /** Hidden by a style element of its own while the pilot is open, so removing it puts the HUD back as it was. */
  let hudStyle: HTMLStyleElement | null = null;
  const hideHud = (hide: boolean) => {
    if (hide && !hudStyle) {
      hudStyle = document.createElement('style');
      hudStyle.dataset.map2dHud = '';
      hudStyle.textContent = WALK_HUD_CSS;
      document.head.append(hudStyle);
    } else if (!hide) {
      hudStyle?.remove();
      hudStyle = null;
    }
  };

  /** On a trip, walking, with the Adventure on screen. */
  const walking = () => deps.read()?.mode === 'explore' && game.scene.isActive(ADVENTURE_SCENE_KEY);

  const drop = () => {
    if (scene) {
      scene.release();
      game.scene.stop(PILOT_SCENE_KEY);
      game.scene.remove(PILOT_SCENE_KEY);
      scene = null;
    }
    removePackTextures(game.textures);
    hideHud(false);
    phase = 'closed';
    pilotOpen = false;
    // Only while the player is still in the Adventure: after leaving the Area the shell wakes it on the next visit.
    if (deps.read() && game.scene.isSleeping(ADVENTURE_SCENE_KEY)) game.scene.wake(ADVENTURE_SCENE_KEY);
  };

  const close = () => {
    if (phase === 'open') drop();
    else if (phase === 'loading') closeAsked = true;
  };

  const fail = (reason: string) => {
    packError = reason;
    console.warn(`map2d pilot: ${reason}`);
  };

  const open = async (): Promise<void> => {
    if (phase !== 'closed' || !walking()) return;
    phase = 'loading';
    packError = '';
    closeAsked = false;
    const result = await loadPack(base);
    if (!result.ok || closeAsked || !walking()) {
      if (!result.ok) fail(result.reason);
      phase = 'closed';
      return;
    }
    await new Promise<void>((done) => {
      settle = done;
      const takeDown = () => setTimeout(() => (drop(), settle()));
      scene = new PilotScene({
        ...deps,
        pack: result.pack,
        files: packFiles(result.pack, base),
        // Both are called inside the scene's own start, so a scene that has to go is taken down on the next task.
        ready: () => {
          // The Adventure kept running while the pictures loaded; it sleeps only now that the pilot is on screen.
          if (closeAsked || !walking()) {
            takeDown();
            return;
          }
          phase = 'open';
          pilotOpen = true;
          hideHud(true);
          game.scene.sleep(ADVENTURE_SCENE_KEY);
          game.scene.bringToTop(PILOT_SCENE_KEY);
          settle();
        },
        failed: (reason) => {
          fail(reason);
          takeDown();
        },
      });
      game.scene.add(PILOT_SCENE_KEY, scene, true);
    });
  };

  // Watched from the game's loop: leaving the Area puts every scene to sleep, the pilot's too.
  game.events.on('prestep', () => {
    if (phase === 'open' && deps.read()?.mode !== 'explore') close();
  });
  // The control `dock` (H by default) shows and hides the walk's HUD while the pilot is open, the same key and the same press the Adventure's own hide uses.
  deps.input.onPress('dock', () => phase === 'open' && hideHud(!hudStyle));
  document.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code !== 'F8') return;
    e.preventDefault();
    if (phase === 'closed') void open();
    else close();
  });

  const hook = {
    open,
    close,
    place: (x: number, y: number) => scene?.place(x, y),
    run: (x: number, y: number, ms: number) => scene?.run({ x, y }, ms) ?? null,
    seal: (broken: boolean) => scene?.setSeal(broken),
    overview: (on: boolean) => scene?.setOverview(on),
    freeze: (on: boolean) => scene?.freeze(on),
    advance: (x: number, y: number, ms: number) => scene?.advance({ x, y }, ms),
    state: () => ({
      open: phase === 'open',
      ready: phase === 'open',
      x: 0,
      y: 0,
      revealed: 0,
      seal: false,
      faded: [] as string[],
      fadedKeys: [] as string[],
      fading: {} as Record<string, number>,
      followerSpots: [] as { x: number; y: number }[],
      hidden: { onlyOpen: [] as number[], cover: [] as number[] },
      followers: 0,
      fps: 0,
      worstMs: 0,
      leaderScreen: { x: 0, y: 0 },
      screenPerPx: 0,
      party: [] as { left: number; top: number; right: number; bottom: number }[],
      ...(phase === 'open' ? scene?.snapshot() : undefined),
      hudHidden: hudStyle !== null,
      packError,
      m2dTextures: packTextures(game.textures).length,
    }),
  };
  (window as unknown as { map2dPilot: typeof hook }).map2dPilot = hook;
}
