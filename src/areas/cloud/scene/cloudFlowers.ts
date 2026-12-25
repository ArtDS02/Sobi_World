// Positions the painted flower over the hollow and animates its stem independently of the footprint.
import * as Phaser from 'phaser';
import { breezeAt } from '../../../systems/animation';
import { BentPlant } from '../../../ui/world/bentPlant';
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
}

/** The bending drawing of a flower (null without WebGL), right over it so the rows of the field still overlap in order. */
function bentFlower(scene: Phaser.Scene, field: Phaser.GameObjects.Container, flower: Img): BentPlant | null {
  if (!BentPlant.canBend(scene)) return null;
  const bent = new BentPlant(scene, flower, CLOUD_VIEW.bend.rows);
  field.add(bent.rope);
  return bent;
}

/** One footprint belongs to the bed and stays at the hollow's centre as the flower sways. */
export function makeCloudFlower(scene: Phaser.Scene, field: Phaser.GameObjects.Container, bed: Img, fallback: string): PlotSprites {
  const footprint = makePlotShadow(scene, bed.x, bed.y, 1, CLOUD_VIEW.flowerShadow).setVisible(false);
  const flower = scene.add.image(bed.x, bed.y, fallback).setOrigin(0.5, 1).setVisible(false);
  field.add([footprint, flower]);
  return { bed, footprint, flower, bedY: bed.y, flowerY: bed.y, soilY: bed.y, bright: brightOf(bed), stage: null, bent: bentFlower(scene, field, flower) };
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
  for (const p of plots) p.bent?.off();
}

/**
 * Flowers bend on their stem in a light breeze (`CLOUD_VIEW.bend`): each plant its own period and phase, all of them stirred
 * together by a slow gust. Without WebGL a flower tilts whole instead.
 */
export function swayFlowers(plots: readonly PlotSprites[], time: number) {
  const b = CLOUD_VIEW.bend;
  plots.forEach((p, k) => {
    if (!p.stage) return void p.bent?.off();
    const { phase, gust } = breezeAt(time, k, CLOUD_VIEW.sway);
    if (p.bent) p.bent.draw(Phaser.Math.DegToRad(b[p.stage]) * gust, phase, b);
    else p.flower.setAngle(Math.sin(phase) * CLOUD_VIEW.sway[p.stage] * gust);
  });
}
