// The field of one zone (decision 028): 24 plot slots on the lawn, the crops growing on them, bending on their stem in a breeze.
// The whole field is one container, so changing zone slides it out sideways and the next zone in. Draws and reports clicks.
import * as Phaser from 'phaser';
import { BentPlant } from '../../../ui/world/bentPlant';
import type { WindField } from '../../../ui/world/env/windField';
import { bendInWind } from '../../../ui/world/windBend';
import { canHarvest } from '../../../ui/world/harvestCursor';
import { FALLBACK_PROP_KEY, textureKey } from '../../../ui/world/keys';
import { opaqueSize } from '../../../ui/world/opaqueSize';
import { followContactShadow } from '../../../ui/world/contactShadow';
import { plantFoot } from '../../../ui/world/plantFoot';
import { makePlotShadow } from '../../../ui/world/plotShadow';
import { CROP_STAGES, cropArtId, PLOT_ART, type CropStage } from '../logic/art';
import { skinArtId } from '../../../core/config/plotSkins';
import { CROPS, PLOTS_PER_ZONE } from '../logic/config/content';
import type { PlotView } from '../logic/derived';
import { cropStageOf, GARDEN_VIEW, plotCentre, plotIndex, slotsToDraw } from './gardenView';

type Img = Phaser.GameObjects.Image;

interface Slot {
  shadow: Img;
  /** The small shadow where the crop meets the soil. */
  base: Img;
  soil: Img;
  crop: Img;
  stage: CropStage | null;
  /** The crop's drawing scale: the shared crop scale, smaller for a drawing too big for its bed. */
  scale: number;
  /** The crop's bending drawing (null without WebGL: the crop tilts whole instead). */
  bent: BentPlant | null;
}

export interface FieldDeps {
  paused: () => boolean;
  /** A click on slot `slot` of the zone on screen. */
  onSlot: (slot: number) => void;
}

const FERTILIZED_TINT = 0xf4ffd8;

/** The crop scale for texture `art` at `stage`: the shared scale, smaller when the drawing is bigger than the stage allows. */
function cropScaleFor(scene: Phaser.Scene, art: string, cropArt: string, stage: CropStage): number {
  const { cropScale, cropFit } = GARDEN_VIEW;
  const drawn = opaqueSize(scene, art);
  return cropScale * Math.min(1, (cropFit.narrow[cropArt] ?? cropFit.width) / drawn.width, cropFit.height[stage] / drawn.height);
}

export class GardenField {
  readonly container: Phaser.GameObjects.Container;
  private readonly slots: Slot[] = [];
  /** Slots whose fertiliser look waits for the drone (shown plain until it passes). */
  private readonly waiting = new Set<number>();
  /** Each slot's crop at the last look ("cropId:stage:yield"), to notice a harvest or a crop that just ripened. */
  private readonly seen = new Map<number, string>();

  constructor(
    private readonly scene: Phaser.Scene,
    deps: FieldDeps,
  ) {
    const v = GARDEN_VIEW;
    this.container = scene.add.container(0, 0).setDepth(v.depth.plot);
    const key = (id: string) => (scene.textures.exists(textureKey(id)) ? textureKey(id) : FALLBACK_PROP_KEY);
    // Shadows, then beds, then every crop above every bed (row order keeps a lower row's crops in front).
    const shadows = Array.from({ length: PLOTS_PER_ZONE }, () => scene.add.image(0, 0, FALLBACK_PROP_KEY).setVisible(false));
    this.container.add(shadows);
    const soils = Array.from({ length: PLOTS_PER_ZONE }, (_, slot) => {
      const { x, y } = plotCentre(slot);
      const soil = scene.add.image(x, y, key(PLOT_ART.soil)).setScale(v.plotScale).setInteractive({ useHandCursor: true });
      soil.on(Phaser.Input.Events.POINTER_DOWN, () => !deps.paused() && deps.onSlot(slot));
      return soil;
    });
    this.container.add(soils);
    soils.forEach((soil, slot) => {
      const { x, y } = plotCentre(slot);
      const look = { color: v.cropShadow.color, alpha: v.cropShadow.alpha, width: v.cropShadow.minWidth, height: v.cropShadow.minWidth * v.cropShadow.flat, dy: 0 };
      const base = makePlotShadow(scene, x, y, 1, look).setVisible(false);
      const crop = scene.add.image(x, y, FALLBACK_PROP_KEY).setOrigin(0.5, 1).setScale(v.cropScale).setVisible(false);
      this.container.add([base, crop]);
      // The bending drawing sits right over its crop, so the rows of the field still overlap in order.
      const bent = BentPlant.canBend(scene) ? new BentPlant(scene, crop, v.bend.rows) : null;
      if (bent) this.container.add(bent.rope);
      this.slots.push({ shadow: shadows[slot]!, base, soil, crop, stage: null, scale: v.cropScale, bent });
    });
  }

  /** Where slot `slot` is on screen now (the field may be mid-slide). */
  centre(slot: number): { x: number; y: number } {
    const c = plotCentre(slot);
    return { x: c.x + this.container.x, y: c.y + this.container.y };
  }

  /** Forget what the slots held (another zone is coming): nothing counts as harvested or ripened. */
  forget() {
    this.seen.clear();
  }

  /** What changed on zone `zone` since the last look: slots just harvested (crop, yield) and slots just ripened. */
  changes(zone: number, plots: readonly PlotView[]): { harvested: { slot: number; cropId: string; amount: number }[]; ripened: number[] } {
    const harvested: { slot: number; cropId: string; amount: number }[] = [];
    const ripened: number[] = [];
    for (let slot = 0; slot < PLOTS_PER_ZONE; slot += 1) {
      const p = plots[plotIndex(zone, slot)];
      const before = this.seen.get(slot);
      const now = p?.cropId ? `${p.cropId}:${p.stage}:${p.yield}` : '';
      if (before) {
        const [cropId, stage, amount] = before.split(':');
        if (!p?.cropId && (stage === 'ripe' || stage === 'wilted')) harvested.push({ slot, cropId: cropId!, amount: Number(amount) });
        else if (p && p.cropId === cropId && p.stage === 'ripe' && stage === 'growing') ripened.push(slot);
      }
      this.seen.set(slot, now);
    }
    return { harvested, ripened };
  }

  /** The soil and crop pictures of every slot of `zone` whose crop can be picked now (ripe or wilted): the harvest hand shows over them. */
  harvestable(zone: number, plots: readonly PlotView[]): Phaser.GameObjects.Image[] {
    return this.slots.flatMap((s, slot) => (canHarvest(plots[plotIndex(zone, slot)]?.stage) ? [s.soil, s.crop] : []));
  }

  /** A crop that just ripened hops once. */
  hop(slot: number) {
    const s = this.slots[slot];
    if (s?.crop.visible) this.scene.tweens.add({ targets: s.crop, scaleY: s.scale * GARDEN_VIEW.ripen.hop, duration: 160, yoyo: true, ease: 'Quad.easeOut' });
  }

  /** The bed pictures on screen (the snow settles on their frames). */
  beds(): Img[] {
    return this.slots.flatMap((s) => (s.soil.visible ? [s.soil] : []));
  }

  /** Draws zone `zone` of the garden; `rain` darkens the soil it falls on. */
  draw(zone: number, plots: readonly PlotView[], skin: string | null = null, rain = false) {
    const key = (id: string) => (this.scene.textures.exists(textureKey(id)) ? textureKey(id) : FALLBACK_PROP_KEY);
    const owned = Math.min(PLOTS_PER_ZONE, Math.max(0, plots.length - zone * PLOTS_PER_ZONE));
    const drawn = slotsToDraw(owned, PLOTS_PER_ZONE);
    this.slots.forEach((s, slot) => {
      const view = plots[plotIndex(zone, slot)];
      s.stage = null;
      s.soil.setVisible(slot < drawn);
      s.base.setVisible(false);
      if (slot >= drawn || !view) {
        s.soil.setTexture(key(PLOT_ART.locked)).setTint(0xffffff);
        followContactShadow(s.shadow, s.soil, GARDEN_VIEW.bedShadowReach);
        return void s.crop.setVisible(false);
      }
      // A skin has one bed: watered shows as a slightly darker tint of it, so every bed of the zone keeps the same shape.
      if (skin) s.soil.setTexture(key(skinArtId(skin, 'soil'))).setTint(view.watered || rain ? GARDEN_VIEW.skinWetTint : 0xffffff);
      else s.soil.setTexture(key(view.watered ? PLOT_ART.wet : PLOT_ART.soil)).setTint(rain && !view.watered ? GARDEN_VIEW.rainSoilTint : 0xffffff);
      followContactShadow(s.shadow, s.soil, GARDEN_VIEW.bedShadowReach);
      const crop = view.cropId ? CROPS[view.cropId] : undefined;
      if (!crop) return void s.crop.setVisible(false);
      const stage = cropStageOf(view);
      if (!CROP_STAGES.includes(stage)) return void s.crop.setVisible(false);
      s.stage = stage;
      const art = key(cropArtId(crop, stage));
      s.scale = cropScaleFor(this.scene, art, crop.art, stage);
      s.crop.setTexture(art).setVisible(true).setScale(s.scale);
      this.plant(s, slot, crop.art, stage, skin);
      s.crop.setTint(view.fertilized && !this.waiting.has(slot) ? FERTILIZED_TINT : 0xffffff);
    });
  }

  /** Stands the crop of slot `slot` by its foot on the middle of the soil, with its small shadow under it. */
  private plant(s: Slot, slot: number, cropArt: string, stage: CropStage, skin: string | null) {
    const v = GARDEN_VIEW;
    const sprawls = stage !== 'sprout' && (v.sprawlingCrops as readonly string[]).includes(cropArt);
    const at = plantFoot(this.scene, s.crop.texture.key, sprawls);
    const foot = at.foot * s.scale;
    const centre = plotCentre(slot);
    const soil = (skin ? v.skinSoilCentres[skin] : undefined) ?? v.soilCentre;
    const x = centre.x + soil.x;
    const y = centre.y + soil.y;
    const ground = y + Math.round(Phaser.Math.Clamp(foot * v.cropDrop.perFoot, v.cropDrop.min, v.cropDrop.max));
    // The crop keeps its bottom-middle origin (the bend needs it): shift the canvas so the foot lands on the spot.
    s.crop.setPosition(x + (s.crop.width / 2 - at.x) * s.scale, ground + (s.crop.height - at.bottom) * s.scale);
    const c = v.cropShadow;
    const crown = opaqueSize(this.scene, s.crop.texture.key).width * s.scale;
    const width = Phaser.Math.Clamp(crown * c.perCrown, c.minWidth, c.maxWidth);
    s.base.setVisible(true).setPosition(x, y).setDisplaySize(width, width * c.flat);
  }

  /** The fertiliser look of these slots waits for the drone. */
  hold(slots: readonly number[]) {
    for (const slot of slots) {
      this.waiting.add(slot);
      this.slots[slot]?.crop.setTint(0xffffff);
    }
  }

  /** The drone reached `slot`: its crop shows the fertiliser now, with a small happy bounce. */
  release(slot: number, reduceMotion: boolean) {
    this.waiting.delete(slot);
    const s = this.slots[slot];
    if (!s?.crop.visible) return;
    s.crop.setTint(FERTILIZED_TINT);
    if (!reduceMotion) this.scene.tweens.add({ targets: s.crop, scaleY: s.scale * 1.12, duration: 140, yoyo: true, ease: 'Quad.easeOut' });
  }

  releaseAll() {
    for (const slot of [...this.waiting]) this.release(slot, true);
  }

  /**
   * Crops bend on their stem in the scene's one wind (`GARDEN_VIEW.bend`: the lean of a full gust) and keep their size: no
   * breathing, ripe or not (owner, 2026-11-26). A gust runs over the field bed after bed. Without WebGL a crop tilts whole.
   */
  sway(wind: WindField) {
    const b = GARDEN_VIEW.bend;
    this.slots.forEach((p, k) => {
      if (!p.stage) return void p.bent?.off();
      const { amp, phase } = bendInWind(wind.at(p.crop.x, p.crop.y), wind.time, k, b[p.stage], b.lag);
      if (p.bent) p.bent.draw(Phaser.Math.DegToRad(amp), phase, b);
      else if (!this.scene.tweens.isTweening(p.crop)) p.crop.setAngle(Math.sin(phase - b.lag) * amp * 0.6);
    });
  }

  /** Motion reduced: every crop back to its plain, still picture. */
  rest() {
    for (const p of this.slots) p.bent?.off();
  }

  /** Slides the field out towards −dir, calls `swap` (draw the next zone), and slides it in from +dir. */
  slide(dir: number, swap: () => void, done: () => void) {
    const m = GARDEN_VIEW.zoneMove;
    this.scene.tweens.add({
      targets: this.container,
      x: -dir * m.px,
      alpha: 0,
      duration: m.outMs,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        swap();
        this.container.setX(dir * m.px);
        this.scene.tweens.add({ targets: this.container, x: 0, alpha: 1, duration: m.inMs, ease: 'Cubic.easeOut', onComplete: done });
      },
    });
  }
}
