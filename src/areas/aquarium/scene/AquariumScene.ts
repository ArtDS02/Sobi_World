// The Aquarium on screen (spec V2 §8.3, GĐ14 on the owner's mock-ups, decision 030): one painted place per tank level
// (AquariumPlaces) brought to life by its water (water/AquariumWater.ts: hour, weather, season, dirt, light), its fish
// (aquariumShoal.ts), the rod at the fishing spot, the eggs and the pile of scales on the sand. Feeding drops pellets the fed fish
// chase, a water change pours fresh water in (aquariumFx.ts) — both read off the state (a new meal, the water rising), like the
// Garden's harvest. The place's name is a pill of the HUD (aquariumUi.ts). Draws and reports clicks only — what a click does, and
// every number, comes from the app through AquariumSceneDeps, so the scene never reaches the store or another Area.
import * as Phaser from 'phaser';
import type { WorldRect } from '../../../systems/layout/camera';
import { hashSeed, mulberry32 } from '../../../core/rng';
import type { EffectsMode } from '../../../systems/animation/rankAtmosphere';
import type { EnvState } from '../../../ui/world/env/envState';
import { fitCamera } from '../../../ui/world/fitCamera';
import { fxScale } from '../../../ui/world/fxLevel';
import { textureKey } from '../../../ui/world/keys';
import { artKey } from '../../../ui/world/lateArt';
import type { SceneState } from '../logic/derived';
import { AquariumBubbles } from './aquariumBubbles';
import { AquariumCare } from './aquariumCare';
import { backdropRect, fitPlace } from './aquariumFit';
import { AquariumFx } from './aquariumFx';
import { AquariumMoments } from './aquariumMoments';
import { AquariumProps } from './aquariumProps';
import { AquariumShoal } from './aquariumShoal';
import { nextLeg, scatterFrom } from './fishSwim';
import { AQUARIUM_DESIGN, AQUARIUM_VIEW, aquariumPlace, eggSpot, type AquariumPlace } from './aquariumView';
import { AquariumWater } from './water/AquariumWater';
import { dirtOf } from './water/waterLook';
import { waterPlace } from './water/waterPlaces';

export const AQUARIUM_SCENE_KEY = 'aquarium';

/** What a click on the canvas was on. */
export type AquariumPick = { kind: 'fish'; id: string } | { kind: 'dock' } | { kind: 'scales' } | { kind: 'shop' } | { kind: 'ground' };

export interface AquariumSceneDeps {
  /** The tank now (null before the world is loaded or while the Aquarium is closed). */
  read: () => SceneState | null;
  onPick: (pick: AquariumPick) => void;
  reduceMotion: () => boolean;
  /** A panel or dialog covers the world: clicks on the canvas are ignored. */
  paused: () => boolean;
  /** Art of what the rod just brought up (each leaps into the bag once the dialogs are closed). */
  catches?: () => string[];
  /** The effects level the player chose (decision 057): how many particles show. */
  effects?: () => EffectsMode;
  /** Season, weather and light of the hour (WorldHost.env). */
  env: () => EnvState;
}

export class AquariumScene extends Phaser.Scene {
  private shoal!: AquariumShoal;
  private backdrop!: Phaser.GameObjects.Image;
  private props!: AquariumProps;
  private water!: AquariumWater;
  private fx!: AquariumFx;
  private care!: AquariumCare;
  private moments!: AquariumMoments;
  private bubbles!: AquariumBubbles;
  /** The particles' scale: the effects level, with reduce motion (no twinkle). */
  private readonly fxLevel = () => fxScale(this.deps.effects?.() ?? 'full', this.deps.reduceMotion());
  /** Eggs drawn at the last look (-1 before the first): fewer now, with new fish, is a hatching. */
  private eggsShown = -1;
  /** A cast is ready (a fish bites now and then) and when it next bites. */
  private castReady = false;
  private biteAt = 0;
  private readonly biteRng = mulberry32(hashSeed('aquarium-bite'));
  private place: AquariumPlace = aquariumPlace(1);
  private level = 0;
  private shown = '';
  /** The world rect the screen shows, as fitCamera last reported it (the camera's worldView lags a frame). */
  private view: WorldRect = { x: 0, y: 0, ...AQUARIUM_DESIGN };

  constructor(private readonly deps: AquariumSceneDeps) {
    super(AQUARIUM_SCENE_KEY);
  }

  create() {
    const v = AQUARIUM_VIEW;
    const { width, height } = AQUARIUM_DESIGN;
    const bleed = width * 2;
    const g = this.add.graphics().setDepth(v.depth.sky);
    g.fillStyle(v.sky, 1).fillRect(-bleed, -bleed, width + bleed * 2, bleed + height * 0.35);
    g.fillStyle(v.sea, 1).fillRect(-bleed, height * 0.35, width + bleed * 2, height + bleed);
    this.level = 0;
    this.shown = '';
    this.backdrop = this.add.image(width / 2, height / 2, artKey(this, this.place.art)).setDepth(v.depth.ground);
    this.water = new AquariumWater(this, this.backdrop, { env: this.deps.env, motion: () => ({ mode: this.deps.effects?.() ?? 'full', still: this.deps.reduceMotion() }) });
    const pick = (p: AquariumPick) => !this.deps.paused() && this.deps.onPick(p);
    this.props = new AquariumProps(this, { onPick: pick, reduceMotion: () => this.deps.reduceMotion() });
    this.fx = new AquariumFx(this, mulberry32(hashSeed('aquarium-fx')), this.fxLevel);
    this.moments = new AquariumMoments(this);
    this.bubbles = new AquariumBubbles(this, this.fxLevel);
    this.shoal = new AquariumShoal(this, {
      fx: this.fx,
      place: () => this.place,
      still: () => this.deps.reduceMotion(),
      onTouch: (id) => this.touch(id),
      hatch: (at) => !this.deps.reduceMotion() && this.moments.hatch(at.x, at.y),
    });
    this.care = new AquariumCare(this, {
      fx: this.fx,
      water: this.water,
      swimmers: () => this.shoal.swimmers(),
      fish: (id) => this.shoal.get(id),
      place: () => this.place,
      view: () => this.view,
      reduceMotion: () => this.deps.reduceMotion(),
    });
    fitCamera(this, AQUARIUM_DESIGN, (view) => {
      this.view = view;
      this.layPlace();
      this.shoal.gather();
    });
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (this.deps.paused() || over.length > 0) return;
      // Empty water: the poke rings out and the fish nearby dart off, teased.
      const w = this.place.water;
      const at = { x: p.worldX, y: p.worldY };
      if (!this.deps.reduceMotion() && at.x >= w.left && at.x <= w.right && at.y >= w.top && at.y <= w.bottom) {
        this.fx.poke(at.x, at.y, w);
        scatterFrom(this.shoal.swimmers(), at, w, this.time.now);
      }
      this.deps.onPick({ kind: 'ground' });
    });
    // Pictures that arrive after the scene was built (slow first load) replace their fallback.
    const onTexture = (key: string) => {
      if (key === textureKey(this.place.art)) this.dressBackdrop();
      this.props.retexture(key);
      this.shoal.retexture(key);
    };
    this.textures.on(Phaser.Textures.Events.ADD, onTexture);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.textures.off(Phaser.Textures.Events.ADD, onTexture);
      this.water.destroy();
    });
    this.events.on(Phaser.Scenes.Events.WAKE, () => this.sync(true));
    this.events.on(Phaser.Scenes.Events.SLEEP, () => this.care.calmDown());
    this.sync(true);
  }

  override update(time: number, delta: number) {
    this.sync(false);
    this.water.glow(this.water.dark > 0.02 ? this.shoal.lights() : []);
    this.water.update(delta);
    if (this.deps.reduceMotion()) return this.shoal.still();
    const w = this.place.water;
    this.fx.update(time, delta, w);
    this.bubbles.update(delta, this.place.surface ? w.top : this.view.y - 30);
    if (!this.deps.paused()) for (const art of this.deps.catches?.() ?? []) this.leap(art);
    if (this.castReady && time >= this.biteAt) {
      const [lo, hi] = AQUARIUM_VIEW.bite.everyMs;
      this.biteAt = time + lo + this.biteRng.next() * (hi - lo);
      const spot = this.props.bite();
      if (spot) this.fx.bite(spot, w);
    }
    this.shoal.update(time, delta);
  }

  /** The painting covers whatever part of the world the screen shows; until it is loaded the plain sky and sea do. */
  private dressBackdrop() {
    const rect = backdropRect(this.view);
    const key = artKey(this, this.place.art);
    this.backdrop.setTexture(key).setVisible(key === textureKey(this.place.art));
    this.backdrop.setDisplaySize(rect.width, rect.height).setPosition(rect.x + rect.width / 2, rect.y + rect.height / 2);
  }

  /** Puts everything of the place where the painting has it on this screen. */
  private layPlace() {
    if (this.level === 0) return;
    this.place = fitPlace(aquariumPlace(this.level), this.view);
    this.dressBackdrop();
    this.water.enter(this.level, backdropRect(this.view));
    this.props.layout(this.place);
    this.shown = '';
  }

  /** Moves everything to the place of a tank level (on entry, and when the tank is upgraded). */
  private enterPlace(level: number) {
    this.level = level;
    this.layPlace();
    this.care.calmDown();
    this.eggsShown = -1;
    this.shoal.scatter();
  }

  /** Redraws what changed since the last call (the fish themselves move every frame, but who is there changes rarely). */
  private sync(force: boolean) {
    const state = this.deps.read();
    if (!state) return;
    if (state.level !== this.level) this.enterPlace(state.level);
    this.care.notice(state);
    this.castReady = state.castReady;
    const vents = this.deps.reduceMotion() ? [] : waterPlace(this.level).vents;
    this.bubbles.set(vents.map((at) => ({ x: this.water.worldX(at.x), y: this.water.worldY(at.y) })));
    const key = JSON.stringify([
      state.fish.map((f) => [f.id, f.species, Math.round(f.growth / 5), f.sick, f.hunger < 30]),
      Math.round(state.water / 2),
      state.scales,
      state.eggs,
      state.castReady,
      this.level,
    ]);
    if (!force && key === this.shown) return;
    this.shown = key;
    // While a water change is on its way or sweeps across, it owns the dirt.
    if (!this.care.dirtHeld) this.water.setDirt(dirtOf(state.water));
    this.props.show(state);
    const hatched = this.eggsShown > state.eggs ? [...Array(this.eggsShown - state.eggs).keys()].map((i) => eggSpot(this.place, state.eggs + i)) : [];
    this.eggsShown = state.eggs;
    this.shoal.sync(state, hatched);
  }

  /** A click on a fish: it startles and darts off, hearts float up if it is fond of you, then its card opens. */
  private touch(id: string) {
    if (this.deps.paused()) return;
    const s = this.shoal.get(id);
    if (s && !this.deps.reduceMotion()) {
      const m = AQUARIUM_VIEW.moments.startle;
      s.hurry(this.time.now, m.factor, m.ms);
      const leg = nextLeg(s.rng, s.m, this.place.water, s.mood);
      s.tx = leg.x;
      s.ty = leg.y;
      if (s.hearts > 0) this.moments.hearts(s.m.x, s.m.y - s.img.displayHeight * 0.5, Math.min(3, s.hearts));
      this.time.delayedCall(m.ms * 0.5, () => !this.deps.paused() && this.deps.onPick({ kind: 'fish', id }));
      return;
    }
    this.deps.onPick({ kind: 'fish', id });
  }

  /** A catch leaps out of the water by the fishing spot and into the bag (the HUD's button at the top right). */
  private leap(art: string) {
    const p = this.place;
    const from = p.surface ? { x: p.dock.x - 60, y: p.water.top + 6 } : { x: p.dock.x, y: p.dock.y + p.dock.height / 2 };
    const bag = { x: this.view.x + this.view.width - 90, y: this.view.y + 50 };
    this.moments.leap(art, from, bag, (x, y) => p.surface && this.fx.ripple(x, y, 120));
  }
}
