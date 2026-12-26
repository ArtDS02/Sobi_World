// The Cloud on screen (spec §8.4, decision 023): a painted sky island (bg_cloud) with one cloud tier of 5 × 3 flower plots
// at a time, the spring of pure water and the cauldron on the grass banks at the left (the tier's name and
// arrows are the HUD's pill). Motion is presentation only and stops with reduceMotion: flowers sway in
// a breeze, slow idle floating (never in step), light hover answers, the cloud bird and its caterpillars (cloudBird), and a
// pass through the clouds when the tier changes.
// Draws and reports clicks only — what a click does, and every number, comes from the app through CloudSceneDeps, so the
// scene never reaches the store or another Area.
import * as Phaser from 'phaser';
import { fitCamera } from '../../../ui/world/fitCamera';
import { FALLBACK_PROP_KEY, textureKey } from '../../../ui/world/keys';
import { artKey, isLateArt } from '../../../ui/world/lateArt';
import type { WorldRect } from '../../../systems/layout/camera';
import { CLOUD_BACKDROP_ART, CLOUD_PLOT_ART, FLOWER_STAGES, flowerArtId } from '../logic/art';
import { FLOWERS, PLOTS_PER_TIER, TIER_COUNT } from '../logic/config/content';
import type { SceneState } from '../logic/derived';
import { CloudBird } from './cloudBird';
import { coverBackdrop, ensureFxTextures, paintSky, makeCloudBed, makeDrifts, makeVeil, moveDrifts, paintCloudBed, playTierMove, setBright, type Drift } from './cloudFx';
import { liftCloudFlower, makeCloudFlower, paintCloudFlower, restFlowers, swayFlowers, type PlotSprites } from './cloudFlowers';
import { setTierStepper, setViewedTier } from '../viewedTier';
import { CloudBuildings } from './cloudBuildings';
import { CloudDrone } from './cloudDrone';
import { CloudEnv } from './cloudEnv';
import type { EnvState } from '../../../ui/world/env/envState';
import { CloudTierNote } from './cloudTierNote';
import { canHarvest, watchHarvestCursor } from '../../../ui/world/harvestCursor';
import { harvestFly } from '../../../ui/world/harvestFly';
import { itemArtId } from '../../../core/config/assetIds';
import { RankLook } from '../../../ui/world/rankLook';
import { playUpgradeVfx } from '../../../ui/world/upgradeBurst';
import { fxScale } from '../../../ui/world/fxLevel';
import type { AreaVfx } from '../../../core/events';
import { bedArt, paintBackdrop, skinBackdropArt, skinTheme, topOwnedTier, CLOUD_BACKDROP_REST, CLOUD_DESIGN, CLOUD_SAFE, CLOUD_FRAME, CLOUD_SCENERY, CLOUD_VIEW, flowerStageOf, pickedSlots, plotCentre, plotIndex, viewableTiers, type CloudPick } from './cloudView';

export const CLOUD_SCENE_KEY = 'cloud';

export type { CloudPick } from './cloudView';
export interface CloudSceneDeps {
  /** The cloud now (null before the world is loaded or while the Cloud is closed). */
  read: () => SceneState | null;
  onPick: (pick: CloudPick) => void;
  reduceMotion: () => boolean;
  effects: () => 'off' | 'light' | 'full'; // the effects intensity (decision 057, B8)
  env: () => EnvState; // season, weather and the light of the hour (ui/world/env)
  /** A panel or dialog covers the world: clicks on the canvas are ignored. */
  paused: () => boolean;
}

const KEY = (id: string, textures: Phaser.Textures.TextureManager) => (textures.exists(textureKey(id)) ? textureKey(id) : FALLBACK_PROP_KEY);

const HARVEST_FLY = { ...CLOUD_VIEW.harvestFly, fontFamily: CLOUD_VIEW.label.fontFamily, depth: CLOUD_VIEW.depth.sign };

export class CloudScene extends Phaser.Scene {
  private plots: PlotSprites[] = [];
  private buildings!: CloudBuildings;
  private drone!: CloudDrone;
  private env!: CloudEnv;
  private scenery!: RankLook; // the rank scenery of the tier on screen (decision 056)
  private sky!: Phaser.GameObjects.Graphics;
  private backdrop!: Phaser.GameObjects.Image;
  private field!: Phaser.GameObjects.Container;
  private veil: Phaser.GameObjects.Image[] = [];
  private drifts: Drift[] = [];
  private note!: CloudTierNote;
  private bird!: CloudBird;
  private view: WorldRect = { x: 0, y: 0, width: CLOUD_DESIGN.width, height: CLOUD_DESIGN.height };
  private skyNight: boolean | null = null;
  private last: SceneState | null = null; // the cloud as last drawn
  private shown = '';
  /** The tier on screen (0-based), the owned plot count it was chosen for, and whether a tier change is playing. */
  private tier = -1;
  private ownedSeen = 0;
  private moving = false;
  /** Images whose art is fixed: re-pointed when their texture arrives after the scene was built (slow first load). */
  private fixedArt: [Phaser.GameObjects.Image, string][] = [];

  constructor(private readonly deps: CloudSceneDeps) {
    super(CLOUD_SCENE_KEY);
  }

  create() {
    const v = CLOUD_VIEW;
    ensureFxTextures(this);
    this.sky = this.add.graphics().setDepth(v.depth.sky);
    this.backdrop = this.fixed(CLOUD_DESIGN.width / 2, CLOUD_DESIGN.height / 2, CLOUD_BACKDROP_ART).setDepth(v.depth.ground);
    this.drifts = makeDrifts((x, y, art) => this.fixed(x, y, art));
    fitCamera(this, CLOUD_DESIGN, (view) => this.coverView(view), { safe: CLOUD_SAFE, art: CLOUD_BACKDROP_REST });
    // The field: beds first, then every flower above every bed; moved as one when the tier changes.
    this.field = this.add.container(0, 0).setDepth(v.depth.plot);
    const beds = Array.from({ length: PLOTS_PER_TIER }, (_, slot) => this.makeBed(slot));
    this.plots = beds.map((bed, slot) => this.makeFlower(bed, slot));
    this.buildings = new CloudBuildings(this, {
      fixed: (x, y, id) => this.fixed(x, y, id),
      paused: () => this.deps.paused(),
      reduceMotion: () => this.deps.reduceMotion(),
      effects: () => fxScale(this.deps.effects(), false),
      onPick: (building) => this.deps.onPick({ kind: 'building', building }),
    });
    this.note = new CloudTierNote(this, this.field, () => this.deps.paused(), () => this.deps.onPick({ kind: 'locked' }));
    setTierStepper((dir) => !this.deps.paused() && this.changeTier(dir));
    this.bird = new CloudBird(this, {
      fixed: (x, y, id) => this.fixed(x, y, id),
      reduceMotion: () => this.deps.reduceMotion(),
      busy: () => this.moving,
      flowers: () => this.plots,
    });
    this.scenery = new RankLook(this, CLOUD_SCENERY, (x, y, id) => this.fixed(x, y, id), { design: CLOUD_DESIGN, field: CLOUD_FRAME, depth: 3200, area: 'cloud' });
    this.buildings.place(this.backdrop, this.view);
    this.env = new CloudEnv(this, {
      read: () => this.deps.env(),
      motion: () => ({ mode: this.deps.effects(), still: this.deps.reduceMotion() }),
      state: () => this.last,
      skin: () => this.last?.skins[this.tier] ?? null,
      images: { backdrop: this.backdrop, spring: this.buildings.image('spring'), cauldron: this.buildings.image('cauldron') },
      flowers: () => this.plots,
    });
    this.env.kit.bright(...this.buildings.plates());
    this.veil = makeVeil((x, y, art) => this.fixed(x, y, art));
    this.drone = new CloudDrone(this, {
      centre: (slot) => ({ x: plotCentre(slot).x + this.field.x, y: plotCentre(slot).y + this.field.y }),
      reduceMotion: () => this.deps.reduceMotion(),
      show: (slot) => this.plots[slot]?.flower.setTint(0xf4ffd8),
    });
    this.events.on(Phaser.Scenes.Events.SLEEP, () => this.drone.reset());
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (_p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => void (!this.deps.paused() && over.length === 0 && this.deps.onPick({ kind: 'ground' })));
    // The harvest hand over a flower that can be picked (decision 057, B3).
    watchHarvestCursor(this, { blocked: () => this.deps.paused() || this.moving, targets: () => this.plots.flatMap((p, slot) => (canHarvest(this.deps.read()?.plots[plotIndex(this.tier, slot)]?.stage) ? [p.bed, p.flower] : [])) });
    this.events.on(Phaser.Scenes.Events.WAKE, () => this.sync(true));
    const onTexture = (key: string) => {
      for (const [img, id] of this.fixedArt) if (textureKey(id) === key) img.setTexture(key);
      this.sync(true);
      if (isLateArt(key)) this.coverView(this.view);
    };
    this.textures.on(Phaser.Textures.Events.ADD, onTexture);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.textures.off(Phaser.Textures.Events.ADD, onTexture);
      this.env.destroy();
      setTierStepper(null);
    });
    this.sync(true);
  }

  override update(time: number, delta: number) {
    this.sync(false);
    this.env.update(delta, this.view);
    const { wind, lampLevel } = this.env.kit;
    this.scenery.update(time, lampLevel > 0.5, this.deps.reduceMotion(), this.deps.effects());
    if (this.deps.reduceMotion()) return restFlowers(this.plots);
    swayFlowers(this.plots, wind, lampLevel);
    moveDrifts(this.drifts, this.view, wind.drift);
    this.bird.update(time, delta);
  }

  /** The upgrade effect of the FeedbackDirector on the tier on screen (decision 057, B6); a tier that was just opened is shown first. */
  playVfx(vfx: AreaVfx, still: boolean) {
    if (!this.sys.isActive() || this.plots.length === 0) return;
    this.sync(false);
    const owned = Math.max(0, (this.deps.read()?.plots.length ?? 0) - plotIndex(this.tier, 0));
    playUpgradeVfx(this, vfx, { area: 'cloud', shown: this.moving ? -1 : this.tier, field: CLOUD_FRAME, plots: this.plots.slice(0, owned).map((_, slot) => plotCentre(slot)), theme: skinTheme(this.deps.read()?.skins[this.tier]), mode: this.deps.effects(), still });
  }

  /** An image of fixed art (see fixedArt). */
  private fixed(x: number, y: number, id: string): Phaser.GameObjects.Image {
    const img = this.add.image(x, y, artKey(this, id));
    this.fixedArt.push([img, id]);
    return img;
  }

  private makeBed(slot: number): Phaser.GameObjects.Image {
    return makeCloudBed(this, this.field, slot, KEY(CLOUD_PLOT_ART, this.textures));
  }

  private makeFlower(bed: Phaser.GameObjects.Image, slot: number): PlotSprites {
    const sprites = makeCloudFlower(this, this.field, bed, FALLBACK_PROP_KEY);
    const raise = (on: boolean) => {
      setBright(sprites.bright, on);
      if (!this.deps.reduceMotion()) liftCloudFlower(sprites, on ? CLOUD_VIEW.hover.lift : 0);
    };
    bed.on(Phaser.Input.Events.POINTER_OVER, () => !this.deps.paused() && !this.moving && raise(true));
    bed.on(Phaser.Input.Events.POINTER_OUT, () => raise(false));
    bed.on(Phaser.Input.Events.POINTER_DOWN, () => {
      if (this.deps.paused() || this.moving) return;
      const state = this.deps.read();
      const index = plotIndex(this.tier, slot);
      this.deps.onPick(state && index < state.plots.length ? { kind: 'plot', index } : { kind: 'locked' });
    });
    return sprites;
  }

  /** The backdrop covers the whole visible view (wider or taller than the design frame), keeping its proportions. */
  private coverView(view: WorldRect) {
    this.view = view;
    coverBackdrop(this.backdrop, view);
    this.buildings?.place(this.backdrop, view);
  }

  /** Goes `step` tiers up (+1) or down (−1): the field passes through the clouds (instant when motion is reduced). */
  private changeTier(step: number) {
    const state = this.deps.read();
    if (!state || this.moving) return;
    const next = Math.min(Math.max(this.tier + step, 0), viewableTiers(state.plots.length, TIER_COUNT) - 1);
    if (next === this.tier) return;
    this.drone.reset();
    if (this.deps.reduceMotion()) {
      this.tier = next;
      return void this.sync(true);
    }
    this.moving = true;
    for (const p of this.plots) setBright(p.bright, false);
    this.bird.clearPests();
    playTierMove(this, {
      field: this.field,
      backdrop: this.backdrop,
      veil: this.veil,
      dir: Math.sign(next - this.tier),
      swap: () => {
        this.tier = next;
        this.sync(true);
      },
      done: () => (this.moving = false),
    });
  }

  /** Redraws what changed since the last call (the picture of a plot only changes now and then). */
  private sync(force: boolean) {
    const state = this.deps.read();
    if (!state) return;
    const before = this.last;
    this.last = state;
    const owned = state.plots.length;
    // First look: the highest owned tier. A newly opened tier: go there.
    if (this.tier < 0 || (owned > this.ownedSeen && this.ownedSeen > 0 && topOwnedTier(owned) > topOwnedTier(this.ownedSeen))) {
      this.tier = topOwnedTier(owned);
      force = true;
    }
    this.ownedSeen = owned;
    setViewedTier(this.tier);
    if (state.night !== this.skyNight) {
      this.skyNight = state.night;
      paintSky(this.sky, state.night);
    }
    const first = plotIndex(this.tier, 0);
    const key = JSON.stringify([
      this.tier,
      owned,
      state.plots.slice(first, first + PLOTS_PER_TIER).map((p) => [p.stage, p.flowerId, Math.floor(p.share * 8), p.watered, p.fertilized]),
      state.water,
      state.cauldron,
      state.ranks[this.tier],
      state.skins[this.tier],
    ]);
    if (!force && key === this.shown) return;
    this.shown = key;
    if (before && !force && !this.moving) this.celebrate(pickedSlots(this.tier, before.plots, state.plots));
    this.drone.check(state, this.tier, this.moving);
    this.drawTier(owned, state);
    this.plots.forEach((sprites, slot) => {
      const view = state.plots[plotIndex(this.tier, slot)];
      sprites.stage = null;
      sprites.footprint.setVisible(false);
      if (!view) {
        paintCloudBed(sprites.bed, KEY(CLOUD_PLOT_ART, this.textures), CLOUD_VIEW.unbuilt.tint, CLOUD_VIEW.unbuilt.alpha);
        sprites.flower.setVisible(false);
        return;
      }
      paintCloudBed(sprites.bed, KEY(bedArt(state.skins[this.tier]), this.textures), view.watered ? 0xdcecff : 0xffffff, 1, state.skins[this.tier]);
      const flower = view.flowerId ? FLOWERS[view.flowerId] : undefined;
      if (!flower) return void sprites.flower.setVisible(false);
      const stage = flowerStageOf(view);
      if (!FLOWER_STAGES.includes(stage)) return;
      sprites.stage = stage;
      paintCloudFlower(sprites, KEY(flowerArtId(flower, stage), this.textures), stage, state.skins[this.tier]);
      sprites.flower.setTint(view.fertilized && !this.drone.holding(slot) ? 0xf4ffd8 : 0xffffff);
    });
    this.buildings.draw(state, state.skins[this.tier]);
    this.bird.keepOnly(new Set(this.plots.flatMap((p, slot) => (p.stage === 'grow' || p.stage === 'ripe' ? [slot] : []))));
  }

  /** Picked flowers fly to the bag. */
  private celebrate(picked: ReturnType<typeof pickedSlots>) {
    for (const p of picked) {
      const produce = FLOWERS[p.flowerId]?.produceItem;
      if (produce) harvestFly(this, plotCentre(p.slot), KEY(itemArtId(produce), this.textures), p.amount, HARVEST_FLY, this.deps.effects(), this.deps.reduceMotion());
    }
  }

  /** The tier's scenery and notice, and its colour over the shared backdrop. */
  private drawTier(owned: number, state: SceneState) {
    const r = state.ranks[this.tier];
    this.scenery.draw(this.tier, r && plotIndex(this.tier, 0) < owned ? r.rank : 1, skinTheme(state.skins[this.tier]));
    this.note.draw(this.tier, owned);
    paintBackdrop(this.backdrop, CLOUD_BACKDROP_ART, skinBackdropArt(state.skins[this.tier], 'cloud'), state.skins[this.tier], CLOUD_VIEW.tierTints[this.tier] ?? 0xffffff, { group: this.tier, mode: this.deps.effects(), still: this.deps.reduceMotion() || this.moving });
  }
}
