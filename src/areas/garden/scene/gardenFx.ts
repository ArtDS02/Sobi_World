// Small moving touches of the Garden scene (GĐ14, fx-polish U4): the sprinkler's spray and its mist over watered plots,
// the ripening stars (the harvest flight is shared: ui/world/harvestFly.ts). Shared code-drawn shapes (ui/world/fxTextures.ts), posed
// on the frame loop (ui/world/piecePlayer.ts); nothing here runs when motion is reduced.
import * as Phaser from 'phaser';
import { textureKey } from '../../../ui/world/keys';
import { SPRINKLER_ART } from '../logic/art';
import { GARDEN_VIEW } from './gardenView';
import { hashSeed } from '../../../core/rng';
import { fxCount, fxRng, fxScale } from '../../../ui/world/fxLevel';
import type { EffectsMode } from '../../../systems/animation/rankAtmosphere';
import { ensureFxTextures } from '../../../ui/world/fxTextures';
import { playPieces } from '../../../ui/world/piecePlayer';
import { planDropFan, planMist, planRipen } from '../../../ui/world/worldBursts';

let shot = 0;
/** A fresh seed per effect (the same order of effects after a load draws the same pictures). */
const nextRng = (salt: number) => fxRng(hashSeed('garden-fx', salt, (shot += 1)));

/**
 * A burst of drops thrown from the sprinkler's head in a fan that turns with `turn`: each drop leans along its arc, and lands in a
 * flat ring with two or three droplets; a pale mist puffs at the head.
 */
export function sprayBurst(img: Phaser.GameObjects.Image, level: number, turn: number, mode: EffectsMode = 'full') {
  const scale = fxScale(mode, false);
  const scene = img.scene;
  const s = GARDEN_VIEW.spray;
  const drops = fxCount(s.drops - 1, scale);
  if (drops === 0) return;
  ensureFxTextures(scene);
  const nozzle = img.texture.key === textureKey(`${SPRINKLER_ART}_l${level}`) ? GARDEN_VIEW.sprinklerTierNozzles[level] : undefined;
  const x = img.x + img.displayWidth * ((nozzle?.x ?? 0.5) - img.originX);
  const y = img.y + img.displayHeight * ((nozzle?.y ?? 1 - s.headY) - img.originY);
  const rng = nextRng(level);
  const pieces = [
    ...planDropFan({ count: drops, reach: [s.reach[0] + 10, s.reach[1] + 20], rise: [30, 64], ground: [150, 190], spreadMs: 560, sizePx: [24, 30], lean: Math.sin(turn) }, rng),
    ...planMist(rng, 14, fxCount(2, scale), 0),
  ];
  playPieces({ scene, at: { x, y }, pieces, depth: GARDEN_VIEW.depth.fx });
}

/** A light mist settles on a plot the sprinkler waters: pale puffs and a few fine drops. */
export function mist(scene: Phaser.Scene, x: number, y: number, mode: EffectsMode = 'full') {
  const scale = fxScale(mode, false);
  ensureFxTextures(scene);
  playPieces({ scene, at: { x, y: y - 10 }, pieces: planMist(nextRng(Math.round(x + y)), 34, fxCount(3, scale), fxCount(4, scale)), depth: GARDEN_VIEW.depth.fx });
}

/** A crop that just ripened: two or three four-point stars pop one after another over it, a few motes rise. */
export function ripenSparkle(scene: Phaser.Scene, x: number, y: number) {
  ensureFxTextures(scene);
  playPieces({ scene, at: { x, y }, pieces: planRipen(nextRng(Math.round(x))), depth: GARDEN_VIEW.depth.fx });
}
