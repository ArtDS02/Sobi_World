// The Garden on screen (spec §8.2, GĐ14 on the owner's mock-up, decisions 027 and 028): a painted field (bg_garden) with
// one zone of plots on the lawn inside the path (GardenField), the mill and the composter at the left, the sprinkler at the right
// spraying while it works, and the fertiliser drone flying over newly fertilised plots. Draws and reports clicks only —
// what a click does, and every number, comes from the app through GardenSceneDeps (never the store or another Area). The zone on screen is the UI's choice (viewedZone).
import * as Phaser from 'phaser';
import type { WorldRect } from '../../../systems/layout/camera';
import { itemArtId } from '../../../core/config/assetIds';
import { fitCamera } from '../../../ui/world/fitCamera';
import { FALLBACK_PROP_KEY, textureKey } from '../../../ui/world/keys'; import { artKey, isLateArt } from '../../../ui/world/lateArt';
import { GARDEN_BACKDROP_ART } from '../logic/art';
import { CROPS, PLOTS_PER_ZONE } from '../logic/config/content';
import type { SceneState } from '../logic/derived';
import { onViewedZone, viewedZone } from '../viewedZone';
import { GardenDrone } from './gardenDrone';
import { GardenField } from './gardenField';
import { mist, ripenSparkle, sprayBurst } from './gardenFx';
import { GardenLife } from './gardenLife';
import { GardenEnv } from './gardenEnv';
import type { EnvState } from '../../../ui/world/env/envState';
import { watchHarvestCursor } from '../../../ui/world/harvestCursor';
import { harvestFly } from '../../../ui/world/harvestFly';
import { RankLook } from '../../../ui/world/rankLook';
import { skinBackdropArt, skinTheme } from '../../../core/config/plotSkins';
import { GardenWorkshops } from './gardenWorkshops';
import { paintBackdrop } from '../../../ui/world/skinBackdrop';
import { playUpgradeVfx } from '../../../ui/world/upgradeBurst';
import type { AreaVfx } from '../../../core/events';
import { GARDEN_DESIGN, GARDEN_FRAME, GARDEN_SCENERY, GARDEN_VIEW, plotIndex, type GardenPick } from './gardenView';

export const GARDEN_SCENE_KEY = 'garden';

export type { GardenPick } from './gardenView';
export interface GardenSceneDeps {
  /** The garden now (null before the world is loaded or while the Garden is closed). */
  read: () => SceneState | null;
  onPick: (pick: GardenPick) => void;
  reduceMotion: () => boolean;
  effects: () => 'off' | 'light' | 'full'; // the effects intensity (decision 057, B8)
  env: () => EnvState; // season, weather and the light of the hour (ui/world/env)
  /** A panel or dialog covers the world: clicks on the canvas are ignored. */
  paused: () => boolean;
}

type Img = Phaser.GameObjects.Image;
const KEY = (id: string, textures: Phaser.Textures.TextureManager) => (textures.exists(textureKey(id)) ? textureKey(id) : FALLBACK_PROP_KEY);

const HARVEST_FLY = { ...GARDEN_VIEW.harvestFly, fontFamily: GARDEN_VIEW.label.fontFamily, depth: GARDEN_VIEW.depth.badge - 3 };

export class GardenScene extends Phaser.Scene {
  private field!: GardenField;
  private workshops!: GardenWorkshops;
  /** The skin of the zone on screen (decision 056). */
  private zoneSkin: string | null = null;
  private backdrop!: Img;
  /** The part of the world the window shows. */
  private view: WorldRect = { x: 0, y: 0, width: GARDEN_DESIGN.width, height: GARDEN_DESIGN.height };
  private shown = '';
  /** The rank scenery of the zone on screen (decision 056). */
  private scenery!: RankLook;
  /** The zone drawn, and whether a zone change is playing. */
  private zone = 0;
  private moving = false;
  private drone!: GardenDrone;
  private env!: GardenEnv;
  private turn = 0;
  /** Images whose art is fixed: re-pointed when their texture arrives after the scene was built (slow first load). */
  private fixedArt: [Img, string][] = [];

  constructor(private readonly deps: GardenSceneDeps) {
    super(GARDEN_SCENE_KEY);
  }

  create() {
    const v = GARDEN_VIEW;
    this.paintSky();
    this.backdrop = this.fixed(GARDEN_DESIGN.width / 2, GARDEN_DESIGN.height / 2, GARDEN_BACKDROP_ART).setDepth(v.depth.ground);
    fitCamera(this, GARDEN_DESIGN, (view) => this.coverView(view));
    this.scenery = new RankLook(this, GARDEN_SCENERY, (x, y, id) => this.fixed(x, y, id), { design: GARDEN_DESIGN, field: GARDEN_FRAME, depth: 3200, area: 'garden' });
    this.field = new GardenField(this, { paused: () => this.deps.paused(), onSlot: (slot) => this.pickSlot(slot) });
    this.drone = new GardenDrone(this, this.field, () => this.deps.reduceMotion());
    this.workshops = new GardenWorkshops(this, {
      fixed: (x, y, id) => this.fixed(x, y, id),
      paused: () => this.deps.paused(),
      reduceMotion: () => this.deps.reduceMotion(),
      onPick: (building) => this.deps.onPick({ kind: 'building', building }),
    });
    new GardenLife(this, () => this.deps.reduceMotion());
    this.env = new GardenEnv(this, {
      read: () => this.deps.env(),
      motion: () => ({ mode: this.deps.effects(), still: this.deps.reduceMotion() }),
      backdrop: this.backdrop,
      skin: () => this.zoneSkin,
      buildings: () => this.workshops.images(),
      field: this.field,
      busy: () => this.moving,
      mill: this.workshops.image('mill'),
    });
    this.env.kit.bright(...this.workshops.plates());
    this.workshops.place(this.backdrop, this.view);
    this.zone = Math.max(0, viewedZone());
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (_p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => void (!this.deps.paused() && over.length === 0 && this.deps.onPick({ kind: 'ground' })));
    // The harvest hand over a crop that can be picked (decision 057, B3).
    watchHarvestCursor(this, { blocked: () => this.deps.paused() || this.moving, targets: () => this.field.harvestable(this.zone, this.deps.read()?.plots ?? []) });
    const offZone = onViewedZone((zone, from) => this.changeZone(zone, from));
    const onTexture = (key: string) => {
      for (const [img, id] of this.fixedArt) if (textureKey(id) === key) img.setTexture(key);
      this.sync(true);
      if (isLateArt(key)) this.coverView(this.view);
    };
    this.textures.on(Phaser.Textures.Events.ADD, onTexture);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.textures.off(Phaser.Textures.Events.ADD, onTexture);
      offZone();
      this.env.destroy();
    });
    this.events.on(Phaser.Scenes.Events.WAKE, () => this.sync(true));
    this.events.on(Phaser.Scenes.Events.SLEEP, () => this.drone.reset());
    this.time.addEvent({ delay: v.spray.everyMs, loop: true, callback: () => this.spray() });
    this.time.addEvent({ delay: v.spray.mistEveryMs, loop: true, callback: () => this.mistPlots() });
    this.sync(true);
  }

  override update(time: number, delta: number) {
    this.sync(false);
    this.env.update(delta, this.view);
    const still = this.deps.reduceMotion();
    this.scenery.update(time, this.env.kit.lampLevel > 0.5, still, this.deps.effects());
    if (still) this.field.rest();
    else this.field.sway(this.env.kit.wind);
  }

  /** The upgrade effect of the FeedbackDirector on the zone on screen (decision 057, B6). */
  playVfx(vfx: AreaVfx, still: boolean) {
    if (!this.sys.isActive() || !this.field) return;
    this.sync(false);
    const owned = Math.min(PLOTS_PER_ZONE, Math.max(0, (this.deps.read()?.plots.length ?? 0) - this.zone * PLOTS_PER_ZONE));
    playUpgradeVfx(this, vfx, { area: 'garden', shown: this.moving ? -1 : this.zone, field: GARDEN_FRAME, plots: Array.from({ length: owned }, (_, slot) => this.field.centre(slot)), theme: skinTheme(this.deps.read()?.zoneSkins[this.zone]), mode: this.deps.effects(), still });
  }

  /** An image of fixed art (see fixedArt). */
  private fixed(x: number, y: number, id: string): Img {
    const img = this.add.image(x, y, artKey(this, id));
    this.fixedArt.push([img, id]);
    return img;
  }

  /** The flat sky behind the backdrop (seen only where the image does not reach). */
  private paintSky() {
    const { width, height } = GARDEN_DESIGN;
    const { sky, depth } = GARDEN_VIEW;
    const bleed = width * 2;
    const g = this.add.graphics().setDepth(depth.sky);
    g.fillStyle(sky.top, 1).fillRect(-bleed, -bleed, width + bleed * 2, height + bleed * 2);
    g.fillStyle(sky.bottom, 1).fillRect(-bleed, height * 0.55, width + bleed * 2, height + bleed);
  }

  /** The backdrop covers whatever part of the world the screen shows (wide screens see more of its sides). */
  private coverView(view: WorldRect) {
    this.view = view;
    const { width, height } = GARDEN_VIEW.backdrop;
    const s = Math.max(view.width / width, view.height / height, GARDEN_DESIGN.height / height);
    this.backdrop.setDisplaySize(width * s, height * s).setPosition(view.x + view.width / 2, view.y + view.height / 2);
    this.workshops?.place(this.backdrop, view);
  }

  private pickSlot(slot: number) {
    const state = this.deps.read();
    const index = plotIndex(this.zone, slot);
    this.deps.onPick(state && index < state.plots.length ? { kind: 'plot', index } : { kind: 'locked' });
  }

  /** The UI chose another zone: the field slides there (at once when motion is reduced or on first look). */
  private changeZone(zone: number, from: number) {
    this.drone.reset();
    this.field.forget();
    if (from < 0 || this.deps.reduceMotion() || this.moving) {
      this.zone = Math.max(0, zone);
      return void this.sync(true);
    }
    this.moving = true;
    this.field.slide(
      Math.sign(zone - from),
      () => {
        this.zone = zone;
        this.sync(true);
      },
      () => (this.moving = false),
    );
  }

  /** A burst from the sprinkler's head while it is built (it waters on its own). */
  private spray() {
    const state = this.deps.read();
    if (!state || state.sprinkler <= 0 || this.deps.reduceMotion() || !this.sys.isActive()) return;
    this.turn += 0.9;
    sprayBurst(this.workshops.image('sprinkler'), state.sprinkler, this.turn, this.deps.effects());
  }

  /** A light mist on a few plots of the zone on screen that the sprinkler keeps watered. */
  private mistPlots() {
    const state = this.deps.read();
    if (!state || this.deps.reduceMotion() || this.moving || !this.sys.isActive()) return;
    const first = this.zone * PLOTS_PER_ZONE;
    const covered = state.plots.slice(first, first + PLOTS_PER_ZONE).flatMap((p, slot) => (p.covered && p.stage === 'growing' ? [slot] : []));
    for (let k = 0; k < GARDEN_VIEW.spray.mistPlots && covered.length > 0; k += 1) {
      const slot = covered.splice(Phaser.Math.Between(0, covered.length - 1), 1)[0]!;
      const c = this.field.centre(slot);
      mist(this, c.x, c.y, this.deps.effects());
    }
  }

  /** Redraws what changed since the last call (the picture of a plot only changes now and then). */
  private sync(force: boolean) {
    const state = this.deps.read();
    if (!state) return;
    const first = this.zone * PLOTS_PER_ZONE;
    const key = JSON.stringify([
      this.zone,
      state.plots.length,
      state.plots.slice(first, first + PLOTS_PER_ZONE).map((p) => [p.stage, p.cropId, Math.floor(p.share * 8), p.watered, p.fertilized]),
      state.sprinkler,
      state.mill,
      state.composter,
      state.zoneRanks[this.zone],
      state.zoneSkins[this.zone],
      this.deps.env().weather === 'rainy',
    ]);
    if (!force && key === this.shown) return;
    this.shown = key;
    const calm = this.deps.reduceMotion() || this.moving;
    this.drone.check(state, this.zone, this.moving);
    const { harvested, ripened } = this.field.changes(this.zone, state.plots);
    this.field.draw(this.zone, state.plots, state.zoneSkins[this.zone] ?? null, this.deps.env().weather === 'rainy');
    const theme = skinTheme(state.zoneSkins[this.zone]);
    paintBackdrop(this.backdrop, GARDEN_BACKDROP_ART, skinBackdropArt(state.zoneSkins[this.zone], 'garden'), state.zoneSkins[this.zone], GARDEN_VIEW.zoneTints[this.zone] ?? 0xffffff, { group: this.zone, mode: this.deps.effects(), still: this.deps.reduceMotion() || this.moving });
    this.scenery.draw(this.zone, state.zoneRanks[this.zone] ?? 1, theme);
    if (!calm) this.celebrate(harvested, ripened);
    this.zoneSkin = state.zoneSkins[this.zone] ?? null;
    this.workshops.draw(state, this.zoneSkin);
    this.workshops.place(this.backdrop, this.view);
  }

  /** Harvested crops fly to the bag; crops that just ripened hop and sparkle. */
  private celebrate(harvested: { slot: number; cropId: string; amount: number }[], ripened: number[]) {
    for (const h of harvested) {
      const produce = CROPS[h.cropId]?.produceItem;
      if (produce) harvestFly(this, this.field.centre(h.slot), KEY(itemArtId(produce), this.textures), h.amount, HARVEST_FLY, this.deps.effects(), this.deps.reduceMotion());
    }
    for (const slot of ripened) {
      this.field.hop(slot);
      const c = this.field.centre(slot);
      ripenSparkle(this, c.x, c.y - 40);
    }
  }
}
