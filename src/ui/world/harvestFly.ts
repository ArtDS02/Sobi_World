// The harvest flight the Garden and the Cloud share: what was picked arcs from its plot to the bag (top right) and bounces there, a trail
// of stars fading behind it, while "+n" rises over the plot. Still at effects off / reduced motion: only the number shows.
import * as Phaser from 'phaser';
import { hashSeed } from '../../core/rng';
import type { EffectsMode } from '../../systems/animation/rankAtmosphere';
import { fxCount, fxRng, fxScale } from './fxLevel';
import { ensureFxTextures } from './fxTextures';
import { playPieces, runFor } from './piecePlayer';
import { planHarvest } from './worldBursts';

export interface HarvestLook {
  /** Where the bag is, in the scene's design px. */
  to: { x: number; y: number };
  icon: number;
  textPx: number;
  color: string;
  stroke: string;
  fontFamily: string;
  depth: number;
}

let shot = 0;
const nextRng = (salt: number) => fxRng(hashSeed('harvest-fly', salt, (shot += 1)));
let lastFrame = -1;
let order = 0;
let delay = 0;

export function harvestFly(scene: Phaser.Scene, from: { x: number; y: number }, iconKey: string, amount: number, f: HarvestLook, mode: EffectsMode = 'full', still = false) {
  const scale = fxScale(mode, still);
  ensureFxTextures(scene);
  // The plots of one harvest (called in the same frame) leave one after another, 60-120 ms apart.
  const frame = scene.game.loop.frame;
  order = frame === lastFrame ? order + 1 : 0;
  lastFrame = frame;
  delay = order === 0 ? 0 : delay + 60 + Math.round(nextRng(order).next() * 60);
  const pieces = planHarvest(nextRng(amount), iconKey, f.icon, { x: f.to.x - from.x, y: f.to.y - from.y }, delay, fxCount(5, scale));
  playPieces({ scene, at: from, pieces, depth: f.depth });
  const text = scene.add
    .text(from.x, from.y - 40, `+${amount}`, { fontFamily: f.fontFamily, fontSize: `${f.textPx}px`, fontStyle: 'bold', color: f.color, stroke: f.stroke, strokeThickness: 5 })
    .setOrigin(0.5)
    .setDepth(f.depth + 1)
    .setAlpha(0);
  const total = 1100;
  runFor(
    scene,
    total,
    (ms) => {
      const u = ms / total;
      text.setY(from.y - 40 - 70 * (1 - (1 - u) * (1 - u))).setAlpha(u < 0.55 ? 1 : (1 - u) / 0.45).setScale(ms < 120 ? 0.7 + 0.4 * (ms / 120) : 1.1 - 0.1 * Math.min(1, (ms - 120) / 120));
    },
    () => text.destroy(),
    delay,
  );
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => text.destroy());
}
