// Small moving touches of the Garden scene (GĐ14, fx-polish U4): the sprinkler's spray and its mist over watered plots, the harvest
// flight, the ripening stars, and the name bubble over a hovered building. Shared code-drawn shapes (ui/world/fxTextures.ts), posed
// on the frame loop (ui/world/piecePlayer.ts); nothing here runs when motion is reduced.
import * as Phaser from 'phaser';
import { textureKey } from '../../../ui/world/keys';
import { SPRINKLER_ART } from '../logic/art';
import { GARDEN_VIEW } from './gardenView';
import { hashSeed } from '../../../core/rng';
import { fxCount, fxRng, fxScale } from '../../../ui/world/fxLevel';
import type { EffectsMode } from '../../../systems/animation/rankAtmosphere';
import { ensureFxTextures } from '../../../ui/world/fxTextures';
import { playPieces, runFor } from '../../../ui/world/piecePlayer';
import { planDropFan, planHarvest, planMist, planRipen } from '../../../ui/world/worldBursts';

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

/** The name bubble over a hovered building. */
export class NameTip {
  private readonly box: Phaser.GameObjects.Graphics;
  private readonly text: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    const t = GARDEN_VIEW.tip;
    this.box = scene.add.graphics().setDepth(GARDEN_VIEW.depth.badge - 2).setVisible(false);
    this.text = scene.add
      .text(0, 0, '', { fontFamily: GARDEN_VIEW.label.fontFamily, fontSize: `${t.fontPx}px`, fontStyle: 'bold', color: t.color })
      .setOrigin(0.5)
      .setDepth(GARDEN_VIEW.depth.badge - 1)
      .setVisible(false);
  }

  /** Shows `name` centred over (x, top). */
  show(name: string, x: number, top: number) {
    const t = GARDEN_VIEW.tip;
    this.text.setText(name).setPosition(x, top - t.gap - t.fontPx / 2 - t.padY).setVisible(true);
    const w = this.text.width + t.padX * 2;
    const h = this.text.height + t.padY * 2;
    this.box
      .clear()
      .fillStyle(t.border, 1)
      .fillRoundedRect(x - w / 2 - 2, this.text.y - h / 2 - 2, w + 4, h + 4, (h + 4) / 2)
      .fillStyle(t.background, 1)
      .fillRoundedRect(x - w / 2, this.text.y - h / 2, w, h, h / 2)
      .setVisible(true);
  }

  hide() {
    this.text.setVisible(false);
    this.box.setVisible(false);
  }
}

let harvestFrame = -1;
let harvestOrder = 0;
let harvestDelay = 0;

/** A harvest: the crop's icon arcs from the plot to the bag (top right) and bounces there, a trail of stars fading behind it, while "+n" rises over the plot. */
export function harvestFly(scene: Phaser.Scene, from: { x: number; y: number }, iconKey: string, amount: number, mode: EffectsMode = 'full', still = false) {
  const scale = fxScale(mode, still);
  ensureFxTextures(scene);
  const f = GARDEN_VIEW.harvestFly;
  // The plots of one harvest (called in the same frame) leave one after another, 60-120 ms apart.
  const frame = scene.game.loop.frame;
  harvestOrder = frame === harvestFrame ? harvestOrder + 1 : 0;
  harvestFrame = frame;
  harvestDelay = harvestOrder === 0 ? 0 : harvestDelay + 60 + Math.round(nextRng(harvestOrder).next() * 60);
  const pieces = planHarvest(nextRng(amount), iconKey, f.icon, { x: f.to.x - from.x, y: f.to.y - from.y }, harvestDelay, fxCount(5, scale));
  playPieces({ scene, at: from, pieces, depth: GARDEN_VIEW.depth.badge - 3 });
  const text = scene.add
    .text(from.x, from.y - 40, `+${amount}`, { fontFamily: GARDEN_VIEW.label.fontFamily, fontSize: `${f.textPx}px`, fontStyle: 'bold', color: f.color, stroke: f.stroke, strokeThickness: 5 })
    .setOrigin(0.5)
    .setDepth(GARDEN_VIEW.depth.badge - 2)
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
    harvestDelay,
  );
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => text.destroy());
}

/** A crop that just ripened: two or three four-point stars pop one after another over it, a few motes rise. */
export function ripenSparkle(scene: Phaser.Scene, x: number, y: number) {
  ensureFxTextures(scene);
  playPieces({ scene, at: { x, y }, pieces: planRipen(nextRng(Math.round(x))), depth: GARDEN_VIEW.depth.fx });
}
