// Positions the painted flower over the hollow and animates its stem independently of the footprint.
import * as Phaser from 'phaser';
import { BentPlant } from '../../../ui/world/bentPlant';
import type { WindField } from '../../../ui/world/env/windField';
import { bendInWind } from '../../../ui/world/windBend';
import { opaqueSize } from '../../../ui/world/opaqueSize';
import { plantFoot } from '../../../ui/world/plantFoot';
import { makePlotShadow } from '../../../ui/world/plotShadow';
import type { FlowerStage } from '../logic/art';
import { CLOUD_VIEW } from './cloudView';
import { brightOf } from './cloudFx';

type Img = Phaser.GameObjects.Image;

/** What one plot of the tier on screen draws. */
export interface PlotSprites {
  bed: Img;
  flower: Img;
  bright: Phaser.FX.ColorMatrix | null;
  /** The picture on the plot (null: no flower), for the sway and the caterpillars. */
  stage: FlowerStage | null;
  footprint: Img;
  bedY: number;
  flowerY: number;
  soilY: number;
  /** The flower's bending drawing (null without WebGL: the flower tilts whole instead). */
  bent: BentPlant | null;
  /** The same drawing added over it at night: the flower shines by itself. */
  lit: BentPlant | null;
  /** The soft halo behind it. */
  halo: Img;
}

/** The bending drawing of a flower (null without WebGL), right over it so the rows of the field still overlap in order. */
function bentFlower(scene: Phaser.Scene, field: Phaser.GameObjects.Container, flower: Img, colour: number | null = null): BentPlant | null {
  if (!BentPlant.canBend(scene)) return null;
  const bent = new BentPlant(scene, flower, CLOUD_VIEW.bend.rows, colour);
  field.add(bent.rope);
  return bent;
}

const HALO = 'cloud_flower_halo';

/** A halo without an edge: light falling off as from a small lamp. */
function ensureHalo(scene: Phaser.Scene): string {
  if (scene.textures.exists(HALO)) return HALO;
  const tex = scene.textures.createCanvas(HALO, 128, 128);
  const c = tex?.getContext();
  if (!tex || !c) return HALO;
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${(Math.exp(-3.4 * (i / 10) ** 2) * (1 - i / 10)).toFixed(3)})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
  tex.refresh();
  return HALO;
}

/** One footprint belongs to the bed and stays at the hollow's centre as the flower sways. */
export function makeCloudFlower(scene: Phaser.Scene, field: Phaser.GameObjects.Container, bed: Img, fallback: string): PlotSprites {
  const footprint = makePlotShadow(scene, bed.x, bed.y, 1, CLOUD_VIEW.flowerShadow).setVisible(false);
  const halo = scene.add.image(bed.x, bed.y, ensureHalo(scene)).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
  const flower = scene.add.image(bed.x, bed.y, fallback).setOrigin(0.5, 1).setVisible(false);
  field.add([footprint, halo, flower]);
  const bent = bentFlower(scene, field, flower);
  // Warm, because the blue of the night is laid over it afterwards: the petals come out in their own colour.
  const lit = bentFlower(scene, field, flower, 0xffcf98);
  lit?.rope.setBlendMode(Phaser.BlendModes.ADD);
  return { halo, lit, bed, footprint, flower, bedY: bed.y, flowerY: bed.y, soilY: bed.y, bright: brightOf(bed), stage: null, bent };
}

export function liftCloudFlower(s: PlotSprites, dy: number) {
  const scene = s.bed.scene;
  const duration = CLOUD_VIEW.hover.ms;
  scene.tweens.add({ targets: s.bed, y: s.bedY - dy, duration, ease: 'Sine.easeOut' });
  scene.tweens.add({ targets: s.flower, y: s.flowerY - dy, duration, ease: 'Sine.easeOut' });
  scene.tweens.add({ targets: s.footprint, y: s.soilY - dy, duration, ease: 'Sine.easeOut' });
}

export function paintCloudFlower(s: PlotSprites, key: string, stage: FlowerStage, skin?: string | null) {
  const v = CLOUD_VIEW;
  const size = opaqueSize(s.bed.scene, key);
  const root = plantFoot(s.bed.scene, key, false);
  const scale = Math.min(v.flowerScale, v.flowerFit.width / size.width, v.flowerFit.height[stage] / size.height);
  const soil = (skin ? v.skinSoil[skin] : undefined) ?? v.soil;
  const x = s.bed.x + (soil.x - v.plotSize.width / 2) * v.plotScale;
  const lift = s.bed.y - s.bedY;
  s.soilY = s.bedY + (soil.y - v.plotSize.height / 2) * v.plotScale;
  s.flower.setTexture(key).setScale(scale).setVisible(true);
  s.flowerY = s.soilY + (s.flower.height - root.bottom) * scale + 1;
  s.flower.setPosition(x + (s.flower.width / 2 - root.x) * scale, s.flowerY + lift);
  const width = Phaser.Math.Clamp(size.width * scale * 0.6, 20, 43);
  s.footprint.setPosition(x, s.soilY + lift).setDisplaySize(width, width / 2).setVisible(true);
}

/** Motion reduced: every flower back to its plain, still picture. */
export function restFlowers(plots: readonly PlotSprites[]) {
  for (const p of plots) {
    p.lit?.off();
    p.bent?.off();
  }
}

/**
 * Flowers bend on their stem in the scene's one wind (`CLOUD_VIEW.bend`: the lean of a full gust): each plant springs at its own pace, and
 * a gust runs over the field plot after plot. Without WebGL a flower tilts whole instead.
 */
export function swayFlowers(plots: readonly PlotSprites[], wind: WindField, night: number) {
  const b = CLOUD_VIEW.bend;
  plots.forEach((p, k) => {
    if (!p.stage || night < 0.05) p.lit?.off();
    if (!p.stage) return void p.bent?.off();
    const { amp, phase } = bendInWind(wind.at(p.flower.x, p.flower.y), wind.time, k, b[p.stage], b.lag);
    if (p.bent) p.bent.draw(Phaser.Math.DegToRad(amp), phase, b);
    if (p.lit && night >= 0.05) {
      p.lit.draw(Phaser.Math.DegToRad(amp), phase, b);
      p.lit.rope.setAlpha(night * (p.stage === 'wilt' ? 0.15 : p.stage === 'ripe' ? 0.34 : 0.26) * (0.9 + 0.1 * Math.sin(wind.time * 0.9 + k * 1.9)));
    }
    if (!p.bent) p.flower.setAngle(Math.sin(phase - b.lag) * amp * 0.6);
  });
}
