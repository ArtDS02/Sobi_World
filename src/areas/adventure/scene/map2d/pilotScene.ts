// Dev-only pilot of a layered map pack inside the game (src/app/devMap2d.ts opens it over a sleeping Adventure scene).
// The game's own party, walking rule and camera on the pack's grid and pictures. It gets no report channel and writes
// nothing: no content map, no store, no save, no settings. Keys: B seal, G blocked cells, F whole pack (H, the walk's HUD,
// is devMap2d's).
import * as Phaser from 'phaser';
import { inputVector, type Vec, type Walkable } from '../../../../systems/character';
import type { ControlInput } from '../../../../ui/world/controlInput';
import { nearestOpen, walkableOf } from '../../logic/map2d/grid';
import { textureKey, type Pack, type PackFile } from '../../logic/map2d/pack';
import { fitZoom, MapCamera } from '../mapCamera';
import type { AdventureSceneState } from '../sceneState';
import { Walker } from '../walker';
import { PACK_BACKGROUND, PackView } from './packView';

export const PILOT_SCENE_KEY = 'map2d-pilot';

const CAMERA_TILE = 40;
/** The shadow texture of walker.ts: not one of the party's pictures. */
const WALKER_SHADOW_KEY = 'advmap_shadow';
/** World px kept between the party and the frame's edge at the opening spot. */
const EDGE_MARGIN = 12;
const FRAME_WINDOW = 120;
const STEP_MS = 16;

export interface PilotDeps {
  pack: Pack;
  files: PackFile[];
  read(): AdventureSceneState | null;
  input: Pick<ControlInput, 'held'>;
  /** A panel of the shell covers the world (the walker stands still). */
  paused(): boolean;
  reduceMotion(): boolean;
  /** The pack is on screen. */
  ready(): void;
  /** Some picture of the pack did not load: the pilot cannot be shown. */
  failed(reason: string): void;
}

export class PilotScene extends Phaser.Scene {
  private walker: Walker | null = null;
  private view: PackView | null = null;
  private mapCamera!: MapCamera;
  private walks!: { closed: Walkable; open: Walkable };
  private broken = false;
  private whole = false;
  private frameTimes: number[] = [];
  /** The scene's own clock while a script steps it (null = it runs on the game loop). */
  private frozenAt: number | null = null;

  constructor(private readonly deps: PilotDeps) {
    super(PILOT_SCENE_KEY);
  }

  preload() {
    for (const f of this.deps.files) this.load.image(f.key, f.url);
  }

  create() {
    const missing = this.deps.files.filter((f) => !this.textures.exists(f.key));
    if (missing.length > 0) {
      this.deps.failed(`${missing.length} picture(s) did not load, first: ${missing[0]!.url}`);
      return;
    }
    const { pack } = this.deps;
    this.walks = { closed: walkableOf(pack, false), open: walkableOf(pack, true) };
    this.cameras.main.setBackgroundColor(PACK_BACKGROUND);
    this.mapCamera = new MapCamera(this.cameras.main);
    this.view = new PackView(this, pack);
    this.walker = new Walker(this);
    this.enter();
    const keyboard = this.input.keyboard;
    keyboard?.on('keydown-B', () => this.setSeal(!this.broken));
    keyboard?.on('keydown-G', () => this.view?.toggleMask());
    keyboard?.on('keydown-F', () => this.setOverview(!this.whole));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.release());
    this.deps.ready();
  }

  /** Gives the pack's pictures and textures back (safe to call more than once). */
  release() {
    this.view?.dispose();
    this.view = null;
    this.walker = null;
  }

  place(x: number, y: number) {
    this.walker?.place({ x, y, facing: 'right' });
    this.mapCamera.snapNext();
  }

  /**
   * The opening spot: the pack's start, moved right along the road just far enough that the followers, who line up
   * behind the leader, are all inside the pack (a start near the left edge would leave them outside the picture).
   */
  private enter() {
    const [x, y] = this.deps.pack.start;
    this.place(x, y);
    const s = this.deps.read();
    if (!s) return;
    this.walk(s, { x: 0, y: 0 }, 0);
    const short = EDGE_MARGIN - Math.min(...this.partyBounds().map((r) => r.left));
    const spot = short > 0 ? nearestOpen(this.deps.pack, x + short, y) : null;
    if (!spot) return;
    this.place(spot.x, spot.y);
    this.walk(s, { x: 0, y: 0 }, 0);
  }

  /** World rectangles of the leader and the followers: every picture here that is neither the pack's nor a shadow. */
  private partyBounds(): Phaser.Geom.Rectangle[] {
    return this.children.list
      .filter((o): o is Phaser.GameObjects.Image => o instanceof Phaser.GameObjects.Image && !o.texture.key.startsWith(textureKey('')) && o.texture.key !== WALKER_SHADOW_KEY)
      .map((img) => img.getBounds());
  }

  setSeal(broken: boolean) {
    this.broken = broken;
    this.view?.setSeal(broken);
  }

  setOverview(on: boolean) {
    this.whole = on;
    // Back from the whole pack, the next frame sets the zoom and the bounds again.
    this.mapCamera.reset();
  }

  /** Walks `ms` along `dir` in fixed steps without waiting for frames (the scripted checks). */
  run(dir: Vec, ms: number): Vec {
    const s = this.deps.read();
    if (!s) return this.position();
    for (let t = 0; t < ms; t += STEP_MS) this.walk(s, dir, STEP_MS);
    this.walk(s, { x: 0, y: 0 }, 100);
    return this.position();
  }

  position(): Vec {
    const p = this.walker?.position;
    return { x: p?.x ?? 0, y: p?.y ?? 0 };
  }

  private walk(s: AdventureSceneState, dir: Vec, dtMs: number) {
    this.walker?.setFollowers(s.followers);
    this.walker?.update(dir, dtMs, this.broken ? this.walks.open : this.walks.closed, s.leader === 'bi' ? 'chr_bi' : 'chr_so', !this.deps.reduceMotion());
  }

  override update(time: number, delta: number) {
    this.frameTimes.push(delta);
    if (this.frameTimes.length > FRAME_WINDOW) this.frameTimes.shift();
    if (this.frozenAt !== null) return;
    const s = this.deps.read();
    if (!s) return;
    const still = s.paused || this.deps.paused();
    this.tick(s, still ? { x: 0, y: 0 } : inputVector(this.deps.input.held()), Math.min(delta, 100), time);
  }

  private tick(s: AdventureSceneState, dir: Vec, dt: number, time: number) {
    if (!this.walker || !this.view) return;
    this.walk(s, dir, dt);
    const pos = this.walker.position;
    this.view.frame(pos, this.walker.followerSpots(), dt, time);
    this.moveCamera(pos, dt);
  }

  /**
   * Scripted strips of frames: frozen, the scene stops its own clock (it still draws) and `advance` moves walk, fades and
   * camera on in fixed steps, so frames taken between calls are evenly spaced however long a screenshot takes.
   */
  freeze(on: boolean) {
    this.frozenAt = on ? this.time.now : null;
  }

  advance(dir: Vec, ms: number) {
    const s = this.deps.read();
    if (!s || this.frozenAt === null) return;
    for (let t = 0; t < ms; t += STEP_MS) {
      this.frozenAt += STEP_MS;
      this.tick(s, dir, STEP_MS, this.frozenAt);
    }
  }

  private moveCamera(pos: Vec, dt: number) {
    const { width, height } = this.deps.pack;
    if (this.whole) {
      const zoom = Math.min(this.scale.width / width, this.scale.height / height);
      this.cameras.main.removeBounds().setZoom(zoom).centerOn(width / 2, height / 2);
      return;
    }
    this.mapCamera.fit({ cols: width / CAMERA_TILE, rows: height / CAMERA_TILE, tile: CAMERA_TILE }, fitZoom(this.scale));
    // The game keeps room past the area's edges for its HUD; a pack has nothing painted there, so the scroll stops at its edges.
    this.cameras.main.setBounds(0, 0, width, height);
    this.mapCamera.follow(pos, dt, this.deps.reduceMotion());
  }

  /** What the scripted checks read (`window.map2dPilot.state()`). */
  snapshot() {
    const pos = this.position();
    const view = this.cameras.main.worldView;
    const zoom = this.cameras.main.zoom;
    const canvas = this.game.canvas.getBoundingClientRect();
    const k = canvas.width / this.scale.width;
    const faded = this.view?.faded() ?? [];
    const screen = (x: number, y: number) => ({ x: Math.round(canvas.left + (x - view.x) * zoom * k), y: Math.round(canvas.top + (y - view.y) * zoom * k) });
    return {
      x: pos.x,
      y: pos.y,
      revealed: Number((this.view?.revealed ?? 0).toFixed(2)),
      seal: this.broken,
      faded: faded.map((p) => p.file ?? p.key),
      fadedKeys: faded.map((p) => p.key),
      /** Alpha of every piece that is not fully solid now, by key. */
      fading: this.view?.fading() ?? {},
      /** Where the followers stand (pack px), nearest first. */
      followerSpots: (this.walker?.followerSpots() ?? []).map((f) => ({ x: Math.round(f.x), y: Math.round(f.y) })),
      hidden: this.view?.hidden() ?? { onlyOpen: [], cover: [] },
      followers: this.walker?.followerSpots().length ?? 0,
      fps: Math.round(this.game.loop.actualFps),
      worstMs: Math.round(Math.max(0, ...this.frameTimes)),
      leaderScreen: screen(pos.x, pos.y),
      screenPerPx: zoom * k,
      /** Screen rectangles of the leader's and the followers' pictures (their transparent rims included). */
      party: this.partyBounds().map((r) => {
        const a = screen(r.left, r.top);
        const b = screen(r.right, r.bottom);
        return { left: a.x, top: a.y, right: b.x, bottom: b.y };
      }),
    };
  }
}
