// The Garden on screen (spec §8.2, GĐ14 on the owner's mock-up, decisions 027 and 028): a painted field (bg_garden) with
// one zone of plots on the lawn inside the path (GardenField), the mill and the composter at the left, the sprinkler at the right
// spraying while it works, and the fertiliser drone flying over newly fertilised plots. Draws and reports clicks only —
// what a click does, and every number, comes from the app through GardenSceneDeps (never the store or another Area). The zone on screen is the UI's choice (viewedZone).
import * as Phaser from 'phaser';
import type { WorldRect } from '../../../systems/layout/camera';
import { vi } from '../../../i18n/vi';
import { itemArtId } from '../../../core/config/assetIds';
import { fitCamera } from '../../../ui/world/fitCamera';
import { FALLBACK_PROP_KEY, textureKey } from '../../../ui/world/keys'; import { artKey, isLateArt } from '../../../ui/world/lateArt';
import { GARDEN_BACKDROP_ART, SPRINKLER_ART } from '../logic/art';
import { CROPS, GB, PLOTS_PER_ZONE, type BuildingId } from '../logic/config/content';
import type { SceneState, WorkshopView } from '../logic/derived';
import { onViewedZone, viewedZone } from '../viewedZone';
import { GardenDrone } from './gardenDrone';
import { GardenField } from './gardenField';
import { harvestFly, mist, ripenSparkle, sprayBurst } from './gardenFx';
import { NameTip } from '../../../ui/world/nameTip';
import { GardenLife } from './gardenLife';
import { watchHarvestCursor } from '../../../ui/world/harvestCursor';
import { RankLook } from '../../../ui/world/rankLook';
import { skinBackdropArt, skinBuildingArt, skinTheme } from '../../../core/config/plotSkins';
import { gardenBuildingTint, shadeBuildings, themeBuildings } from './gardenSkin';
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
  /** A panel or dialog covers the world: clicks on the canvas are ignored. */
  paused: () => boolean;
}

type Img = Phaser.GameObjects.Image;
type Place = BuildingId | 'sprinkler';
const KEY = (id: string, textures: Phaser.Textures.TextureManager) => (textures.exists(textureKey(id)) ? textureKey(id) : FALLBACK_PROP_KEY);

export class GardenScene extends Phaser.Scene {
  private field!: GardenField;
  private workshops = new Map<Place, { img: Img; badge: Phaser.GameObjects.Text; scale: number }>();
  /** The plain art of each building and the skin of the zone on screen (decision 056). */
  private plainArt = new Map<Place, string>();
  private zoneSkin: string | null = null;
  private backdrop!: Img;
  private tip!: NameTip;
  private shown = '';
  /** The rank scenery of the zone on screen (decision 056). */
  private scenery!: RankLook;
  /** The zone drawn, and whether a zone change is playing. */
  private zone = 0;
  private moving = false;
  private drone!: GardenDrone;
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
    this.tip = new NameTip(this, GARDEN_VIEW.depth.badge - 1);
    this.drone = new GardenDrone(this, this.field, () => this.deps.reduceMotion());
    this.makeBuilding('mill', GB.buildings.mill.art, v.mill, vi.garden.mill);
    this.makeBuilding('composter', GB.buildings.composter.art, v.composter, vi.garden.composter);
    this.makeBuilding('sprinkler', SPRINKLER_ART, v.sprinkler, vi.garden.sprinkler);
    this.plainArt.set('mill', GB.buildings.mill.art).set('composter', GB.buildings.composter.art); // no shop stall: it opens from the right-hand menu (decision 057)
    new GardenLife(this, () => this.deps.reduceMotion());
    this.zone = Math.max(0, viewedZone());
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (_p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => void (!this.deps.paused() && over.length === 0 && this.deps.onPick({ kind: 'ground' })));
    // The harvest hand over a crop that can be picked (decision 057, B3).
    watchHarvestCursor(this, { blocked: () => this.deps.paused() || this.moving, targets: () => this.field.harvestable(this.zone, this.deps.read()?.plots ?? []) });
    const offZone = onViewedZone((zone, from) => this.changeZone(zone, from));
    const onTexture = (key: string) => {
      for (const [img, id] of this.fixedArt) if (textureKey(id) === key) img.setTexture(key);
      this.sync(true);
      if (isLateArt(key)) this.coverView(this.viewNow());
    };
    this.textures.on(Phaser.Textures.Events.ADD, onTexture);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.textures.off(Phaser.Textures.Events.ADD, onTexture);
      offZone();
    });
    this.events.on(Phaser.Scenes.Events.WAKE, () => this.sync(true));
    this.events.on(Phaser.Scenes.Events.SLEEP, () => this.drone.reset());
    this.time.addEvent({ delay: v.spray.everyMs, loop: true, callback: () => this.spray() });
    this.time.addEvent({ delay: v.spray.mistEveryMs, loop: true, callback: () => this.mistPlots() });
    this.sync(true);
  }

  override update(time: number) {
    this.sync(false);
    this.scenery.update(time, true, this.deps.reduceMotion(), this.deps.effects());
    if (this.deps.reduceMotion()) this.field.rest();
    else this.field.sway(time);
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

  private viewNow(): WorldRect {
    const cam = this.cameras.main;
    return { x: cam.worldView.x, y: cam.worldView.y, width: cam.worldView.width, height: cam.worldView.height };
  }

  /** The backdrop covers whatever part of the world the screen shows (wide screens see more of its sides). */
  private coverView(view: WorldRect) {
    const { width, height } = GARDEN_VIEW.backdrop;
    const s = Math.max(view.width / width, view.height / height, GARDEN_DESIGN.height / height);
    this.backdrop.setDisplaySize(width * s, height * s).setPosition(view.x + view.width / 2, view.y + view.height / 2);
  }

  private pickSlot(slot: number) {
    const state = this.deps.read();
    const index = plotIndex(this.zone, slot);
    this.deps.onPick(state && index < state.plots.length ? { kind: 'plot', index } : { kind: 'locked' });
  }

  private makeBuilding(id: Place, art: string, at: { x: number; y: number; scale: number }, name: string) {
    const v = GARDEN_VIEW;
    const img = this.fixed(at.x, at.y, art).setOrigin(0.5, 1).setScale(at.scale).setDepth(v.depth.building + at.y * 0.01);
    img.setInteractive({ useHandCursor: true, pixelPerfect: true, alphaTolerance: 20 });
    img.on(Phaser.Input.Events.POINTER_DOWN, () => !this.deps.paused() && this.deps.onPick({ kind: 'building', building: id }));
    const swell = (on: boolean) => {
      this.tweens.killTweensOf(img);
      const base = this.workshops.get(id)?.scale ?? at.scale;
      const scale = on ? base * v.hover.swell : base;
      if (this.deps.reduceMotion()) img.setScale(scale);
      else this.tweens.add({ targets: img, scale, duration: v.hover.ms, ease: 'Quad.easeOut' });
    };
    img.on(Phaser.Input.Events.POINTER_OVER, () => {
      if (this.deps.paused()) return;
      swell(true);
      this.tip.show(name, img.x, img.y - img.displayHeight);
    });
    img.on(Phaser.Input.Events.POINTER_OUT, () => {
      swell(false);
      this.tip.hide();
    });
    const badge = this.add
      .text(at.x + img.displayWidth * 0.36, at.y - img.displayHeight * 0.86, '', {
        fontFamily: v.label.fontFamily,
        fontSize: `${v.badge.fontPx}px`,
        fontStyle: 'bold',
        color: v.badge.color,
        backgroundColor: v.badge.background,
        padding: { x: 12, y: 2 },
      })
      .setOrigin(0.5)
      .setDepth(v.depth.badge)
      .setVisible(false);
    this.workshops.set(id, { img, badge, scale: at.scale });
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
    const s = this.workshops.get('sprinkler');
    if (!state || !s || state.sprinkler <= 0 || this.deps.reduceMotion() || !this.sys.isActive()) return;
    this.turn += 0.9;
    sprayBurst(s.img, state.sprinkler, this.turn, this.deps.effects());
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
    ]);
    if (!force && key === this.shown) return;
    this.shown = key;
    const calm = this.deps.reduceMotion() || this.moving;
    this.drone.check(state, this.zone, this.moving);
    const { harvested, ripened } = this.field.changes(this.zone, state.plots);
    this.field.draw(this.zone, state.plots, state.zoneSkins[this.zone] ?? null);
    const theme = skinTheme(state.zoneSkins[this.zone]);
    paintBackdrop(this.backdrop, GARDEN_BACKDROP_ART, skinBackdropArt(state.zoneSkins[this.zone], 'garden'), state.zoneSkins[this.zone], GARDEN_VIEW.zoneTints[this.zone] ?? 0xffffff, { group: this.zone, mode: this.deps.effects(), still: this.deps.reduceMotion() || this.moving });
    this.scenery.draw(this.zone, state.zoneRanks[this.zone] ?? 1, theme);
    if (!calm) this.celebrate(harvested, ripened);
    this.zoneSkin = state.zoneSkins[this.zone] ?? null;
    themeBuildings(this.textures, this.workshops, this.plainArt, this.zoneSkin);
    this.drawSprinkler(state.sprinkler);
    this.setWorkshop('mill', state.mill);
    this.setWorkshop('composter', state.composter);
    shadeBuildings(this.workshops.values());
  }

  /** Harvested crops fly to the bag; crops that just ripened hop and sparkle. */
  private celebrate(harvested: { slot: number; cropId: string; amount: number }[], ripened: number[]) {
    for (const h of harvested) {
      const produce = CROPS[h.cropId]?.produceItem;
      if (produce) harvestFly(this, this.field.centre(h.slot), KEY(itemArtId(produce), this.textures), h.amount, this.deps.effects(), this.deps.reduceMotion());
    }
    for (const slot of ripened) {
      this.field.hop(slot);
      const c = this.field.centre(slot);
      ripenSparkle(this, c.x, c.y - 40);
    }
  }

  /** The sprinkler's look for its level: its own art when painted, else the base art a little bigger per level. */
  private drawSprinkler(level: number) {
    const s = this.workshops.get('sprinkler');
    if (!s) return;
    const v = GARDEN_VIEW;
    const own = `${SPRINKLER_ART}_l${level}`;
    const themed = skinBuildingArt(SPRINKLER_ART, this.zoneSkin, 'garden');
    const painted = themed === SPRINKLER_ART && level >= 2 && this.textures.exists(textureKey(own));
    s.img.setTexture(KEY(painted ? own : themed, this.textures));
    s.img.setPosition(v.sprinkler.x - (painted || themed !== SPRINKLER_ART ? v.sprinklerTierInset : 0), v.sprinkler.y + (themed !== SPRINKLER_ART ? v.sprinklerSkinDrop : 0)).setTint(gardenBuildingTint(level > 0));
    s.scale = v.sprinkler.scale * (painted ? 1 : 1 + Math.max(0, level - 1) * v.sprinklerGrow);
    if (!this.tweens.isTweening(s.img)) s.img.setScale(s.scale);
  }

  private setWorkshop(id: BuildingId, view: WorkshopView) {
    const w = this.workshops.get(id);
    if (!w) return;
    w.img.setTint(gardenBuildingTint(view.built));
    const text = view.ready > 0 ? `✓ ${view.ready}` : view.busy ? '…' : '';
    w.badge.setText(text).setBackgroundColor(view.ready > 0 ? GARDEN_VIEW.badge.readyBackground : GARDEN_VIEW.badge.background).setVisible(text !== '');
  }
}
