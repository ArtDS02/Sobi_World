// The layered 2D map as a MapRenderer (dev flag only, see map2dGate.ts): the pack's still picture under the game's own party,
// camera and walking rules. On `enter` it decodes the pack's pictures (PackPictures, fetched ahead) and hands them to Phaser
// (`ready` is false until they are all in), then warms the cover test's alpha masks a few ms per frame. It draws the
// ground, the layers and the see-through covers (PackView), the moving stream (WaterLayer) and, on a stage bigger than the picture, the
// ramp into the flat surround (EdgeFill); the camera never shows past the picture's edges (Map2dCamera). The foe
// groups, their tags and the chests' glint come from the game's state each frame (ObjectLayer); so do the chests, gates, exits and
// portal in the state they are in (StateLayer), and the hidden area opens under the game's own cover (coverUnder). It owns every `m2d:` texture and
// gives all of them back on `leave`. `window.map2dGame` lets a script place the party and read what is drawn.
import * as Phaser from 'phaser';
import type { AreaMap } from '../../logic/config/content';
import { waterKind } from '../../logic/map2d/fxPresets';
import { textureKey, type Pack } from '../../logic/map2d/pack';
import { coverUnder } from '../coverUnder';
import { fitZoom } from '../mapCamera';
import type { MapRenderer } from '../mapRenderer';
import { ExitSigns } from '../exitSigns';
import { cameraToCanvas } from '../sceneMarks';
import type { AdventureSceneState } from '../sceneState';
import type { Walker } from '../walker';
import { AirFx } from './airFx';
import { EdgeFill } from './edgeFill';
import { FrameProfile, type FrameSample } from './frameProfile';
import { Map2dCamera } from './map2dCamera';
import { middleOf, type Map2dDeps, type Map2dState } from './map2dState';
import { ensureFxTextures } from './fxTextures';
import { ObjectFx } from './objectFx';
import { ObjectLayer, type ObjectsReport } from './objectLayer';
import type { PackPictures } from './packPictures';
import { PACK_BACKGROUND, PackView, packTextures, removePackTextures } from './packView';
import { PurifyLayer } from './purifyLayer';
import { precompileShaders } from './shaderPrecompile';
import { StateLayer, type ThingReport } from './stateLayer';
import { WATER_DEPTH, WaterLayer, type WaterMode } from './waterLayer';

/** Ms per frame spent copying alpha masks ahead of the cover test (at least one mask per frame until all are in). */
const WARM_MS = 3;

export type { Map2dDeps, Map2dState } from './map2dState';

export class Map2dRenderer implements MapRenderer {
  /** Maps whose pictures did not load: the switch does not ask for them again. */
  readonly failedIds = new Set<string>();
  private view: PackView | null = null;
  private edges: EdgeFill | null = null;
  private objects: ObjectLayer | null = null;
  private things: StateLayer | null = null;
  private signs: ExitSigns | null = null;
  private water: WaterLayer | null = null;
  private fx: ObjectFx | null = null;
  private air: AirFx | null = null;
  private purify: PurifyLayer | null = null;
  /** Dev: the motes, the foes' breathing and the covers stand still (a script compares two pictures), at this clock. */
  private held: number | null = null;
  /** Dev: state a script puts over the game's own, to look at a lit portal or an open gate. */
  private forced: Partial<AdventureSceneState> | null = null;
  /** Dev: the covers' clock runs at this share of real time (a script catches a 500 ms fade in many pictures). */
  private pace = 1;
  private map: AreaMap | null = null;
  private loading = false; private hidden = false;
  /** Dev: the whole picture on screen (a script's overview). */
  private whole = false; private wholeZoom: number | null = null;
  /** Bumped by every `leave`: a load that finishes later knows it is no longer wanted. */
  private generation = 0;
  private lastTime = 0; private loadMs = 0;
  private buildMs = 0;
  private loadParts = { decodeMs: 0, uploadMs: 0, fetchMs: 0 };
  private warmLeft = -1;
  private readonly profile = new FrameProfile();
  private readonly camera: Map2dCamera;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly walker: Walker,
    private readonly deps: Map2dDeps,
    private readonly pack: Pack,
    private readonly pictures: PackPictures,
  ) {
    this.camera = new Map2dCamera(scene.cameras.main);
    const hook = {
      state: () => this.state(),
      place: (x: number, y: number, facing: 'up' | 'down' | 'left' | 'right' = 'right') => {
        this.walker.place({ x, y, facing });
        this.camera.snapNext();
      },
      objects: (): ObjectsReport => this.objects?.report() ?? { foes: [], hints: [] },
      things: (): ThingReport[] => this.things?.report() ?? [],
      signs: () => this.signs?.report() ?? [],
      revealed: (): number => this.view?.revealed ?? 0,
      profile: (since?: number): FrameSample[] => this.profile.since(since),
      pace: (k: number) => void (this.pace = k),
      water: (mode: WaterMode) => this.water?.setMode(mode),
      reenter: (): number => {
        const map = this.map;
        this.leave();
        const left = packTextures(this.scene.textures).length;
        if (map) this.enter(map);
        return left;
      },
      clearOver: (box: { x: number; y: number; w: number; h: number } | null) => void (this.view?.clearOver(box), this.things && (this.things.clearBox = box)),
      force: (patch: Partial<AdventureSceneState> | null) => void (this.forced = patch),
      hold: (on: boolean, at = this.lastTime) => void (this.held = on ? at : null),
      show: (layer: 'foes' | 'air', on: boolean) => (layer === 'foes' ? this.objects : this.air)?.setVisible(on),
      overview: (on: boolean, zoom?: number) => {
        this.whole = on;
        this.wholeZoom = zoom ?? null;
        this.camera.reset();
      },
    };
    (window as unknown as { map2dGame: typeof hook }).map2dGame = hook;
  }

  enter(map: AreaMap) {
    // The scene enters again when a texture is added (the party's pictures, this pack's own): the same map stays as it is.
    if (this.map?.id === map.id && (this.view || this.loading)) {
      this.show();
      return;
    }
    this.leave();
    this.map = map;
    this.hidden = false;
    this.walker.setSpritesVisible(true);
    this.scene.cameras.main.setBackgroundColor(PACK_BACKGROUND);
    this.camera.reset();
    this.load(map);
  }

  private show() {
    this.hidden = false;
    this.setLayersVisible(true);
    this.walker.setSpritesVisible(true);
    this.scene.cameras.main.setBackgroundColor(PACK_BACKGROUND);
    this.camera.reset();
  }

  private load(map: AreaMap) {
    const generation = this.generation;
    const t0 = performance.now();
    this.loading = true;
    void Promise.all([this.pictures.decodeAll(), precompileShaders(this.scene.game)]).then(([{ pictures, missing }]) => {
      if (generation !== this.generation) {
        // Left while decoding: none of it reached Phaser.
        for (const bitmap of pictures.values()) bitmap.close();
        return;
      }
      if (missing.length > 0) {
        for (const bitmap of pictures.values()) bitmap.close();
        console.warn(`map2d: ${missing.length} picture(s) of the pack did not load (first: ${missing[0]}); '${map.id}' is drawn the classic way`);
        this.failedIds.add(map.id);
        this.leave();
        return;
      }
      const t1 = performance.now();
      // `loading` stays true: adding a texture enters the scene again, which must keep this map as it is.
      for (const [key, bitmap] of pictures) {
        if (this.scene.textures.exists(key)) bitmap.close();
        else this.scene.textures.addImage(key, bitmap as unknown as HTMLImageElement);
      }
      const t2 = performance.now();
      this.loadMs = Math.round(t2 - t0);
      this.loadParts = { decodeMs: Math.round(t1 - t0), uploadMs: Math.round(t2 - t1), fetchMs: this.pictures.fetchMs };
      ensureFxTextures(this.scene);
      this.view = new PackView(this.scene, this.pack, false, false);
      const water = this.pack.water;
      if (water) this.water = new WaterLayer(this.scene, textureKey(water.file), water, WATER_DEPTH, waterKind(map.id, water.cells.length));
      this.objects = new ObjectLayer(this.scene, map, this.pack);
      this.things = new StateLayer(this.scene, this.pack, map);
      this.signs = new ExitSigns(this.scene, map, (id) => this.pack.objects?.some((o) => o.kind === 'exit' && o.id === id) ?? false);
      this.fx = new ObjectFx(this.scene, this.pack, map);
      this.air = new AirFx(this.scene, this.pack, map);
      this.edges = new EdgeFill(this.scene, this.pack);
      this.purify = new PurifyLayer(this.scene, this.pack, map, this.view.stain);
      this.buildMs = Math.round(performance.now() - t2);
      this.loading = false;
      this.warmLeft = -1;
      this.profile.clear();
      if (this.hidden) this.setLayersVisible(false);
    });
  }

  private setLayersVisible(on: boolean) {
    for (const layer of [this.view, this.edges, this.objects, this.things, this.signs, this.water, this.fx, this.air, this.purify]) layer?.setVisible(on);
  }

  ready(): boolean {
    return this.view !== null;
  }

  frame(game: AdventureSceneState, walker: Walker, time: number, delta: number) {
    const s = this.forced ? { ...game, ...this.forced } : game;
    const { map, view } = this;
    if (!map || !view || this.hidden) return;
    const [t0, reads0, ms0] = [performance.now(), view.maskReads, view.maskMs];
    const pos = walker.position;
    walker.keepBelow(0);
    if (this.whole) {
      const { width, height } = this.pack;
      const zoom = this.wholeZoom ?? Math.min(this.scene.scale.width / width, this.scene.scale.height / height);
      this.scene.cameras.main.removeBounds().setZoom(zoom).centerOn(width / 2, height / 2);
    } else {
      this.camera.fit(fitZoom(this.scene.scale));
      this.camera.follow(pos, this.pack, delta, this.deps.reduceMotion());
    }
    const cam = this.scene.cameras.main;
    this.edges?.frame(cam.width / cam.zoom, cam.height / cam.zoom, this.pack);
    this.lastTime = time;
    const at = this.held ?? time;
    const dt = this.held === null ? Math.min(delta, 100) * this.pace : 0;
    view.frame(pos, walker.followerSpots(), dt, at, coverUnder(map, pos) ?? false);
    const still = this.deps.reduceMotion();
    this.objects?.frame(s, pos, at, still);
    this.things?.frame(s, view.party, dt);
    this.signs?.frame(s, pos, still ? 0 : at, dt);
    this.water?.frame(at, still);
    this.fx?.frame(s, still ? 0 : at, pos, this.things);
    this.air?.frame(s, still ? 0 : at, middleOf(pos, walker.followerSpots()));
    this.purify?.frame(s.corruption, dt, still, s.paused);
    if (this.warmLeft !== 0) this.warmLeft = view.warmMasks(pos, WARM_MS);
    this.profile.push(time, performance.now() - t0, view.maskMs - ms0, view.maskReads - reads0, this.warmLeft);
  }

  chestHint(id: string, k: number) {
    this.objects?.chestHint(id, k);
  }

  settled() {
    return this.ready();
  }

  screenOf(px: { x: number; y: number }) {
    return { x: px.x, y: px.y };
  }

  canvasOf(px: { x: number; y: number }) {
    return cameraToCanvas(this.scene.cameras.main, px);
  }

  overlayScale(): number | null {
    return null;
  }

  snapCamera() {
    this.camera.snapNext();
  }

  /** The camp or a battle is drawn over: the picture stays built (so the way back is at once) but is not shown. */
  hide() {
    this.hidden = true;
    this.setLayersVisible(false);
    this.walker.setSpritesVisible(false);
    this.camera.reset();
  }

  /** Asleep (the Adventure is left): the pictures go back to the GPU, and the map is entered again on waking. */
  suspend(): boolean {
    this.leave();
    return true;
  }

  leave() {
    this.generation += 1;
    this.loading = false;
    for (const layer of [this.view, this.edges, this.objects, this.things, this.signs, this.water, this.fx, this.air, this.purify]) layer?.dispose();
    this.view = this.edges = this.objects = this.things = this.signs = this.water = this.fx = this.air = this.purify = null;
    this.held = null;
    this.forced = null;
    this.map = null;
    this.whole = false;
    this.walker.keepBelow(null);
    removePackTextures(this.scene.textures);
  }

  dispose() {
    this.leave();
  }

  private state(): Map2dState {
    const cam = this.scene.cameras.main;
    const canvas = this.scene.game.canvas.getBoundingClientRect();
    const k = canvas.width / this.scene.scale.width;
    const faded = this.view?.faded() ?? [];
    return {
      active: this.view !== null && !this.hidden,
      mapId: this.map?.id ?? '',
      failed: [...this.failedIds],
      m2dTextures: packTextures(this.scene.textures).length,
      waterCells: this.water?.cells ?? 0,
      loadMs: this.loadMs,
      buildMs: this.buildMs,
      loadParts: this.loadParts,
      warmLeft: this.warmLeft,
      x: this.walker.position.x, y: this.walker.position.y, leaderTop: this.walker.leaderTop,
      faded: faded.map((p) => p.file ?? p.key),
      fadedKeys: faded.map((p) => p.key),
      view: { x: cam.worldView.x, y: cam.worldView.y, zoom: cam.zoom, left: canvas.left, top: canvas.top, width: canvas.width, height: canvas.height },
      screenPerPx: cam.zoom * k, arriving: document.querySelector('.map-curtain') !== null,
      followers: this.walker.followerSpots().map((f) => ({ x: f.x, y: f.y })),
    };
  }
}
