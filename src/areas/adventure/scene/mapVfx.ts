// One-shot pictures on the map that the FeedbackDirector asks for (decision 045: `fx_secret_found` when a hidden place is found). The beats
// of the effect are planned in secretFx.ts; this draws them, driven by the scene's own frame delta (not tweens, whose clock is the wall
// time), so a stepped frame loop draws the same frames.
import * as Phaser from 'phaser';
import type { AreaVfx } from '../../../core/events';
import { hashSeed } from '../../../core/rng';
import { textureKey } from '../../../ui/world/keys';
import { FX_RING, FX_SPARK4, ensureFxTextures } from '../../../ui/world/fxTextures';
import { fxRng } from '../../../ui/world/fxLevel';
import type { AreaMap } from '../logic/config/content';
import { secretMs, secretPieces, secretPose, type SecretPiece } from './secretFx';

const DEPTH = 99998;
const SPARK_TINT = 0xffe39a;
const RING_TINT = 0xfff1c8;
let shot = 0;

/**
 * Plays `vfx` on the false wall it names, else over the party at `party`: sparks gather, the picture swells out with a ring and a spray
 * of sparks, then everything fades; with reduced motion (`still`) the picture only fades in and out where it stands. Missing art =
 * nothing (the toast and the sound still tell).
 */
export function playMapVfx(scene: Phaser.Scene, map: AreaMap, party: { x: number; y: number }, vfx: AreaVfx, still: boolean, over?: { screenOf(px: { x: number; y: number }): { x: number; y: number }; k: number }) {
  const k = textureKey(vfx.fx);
  if (!scene.textures.exists(k)) return;
  ensureFxTextures(scene);
  const t = map.tile;
  const wall = map.gates.find((g) => g.id === vfx.at);
  // Over the party it stands above the leader's head (its lower edge clears the face), so the face is never covered for long.
  const world = wall ? { x: (wall.x + wall.w / 2) * t, y: (wall.y + wall.h / 2) * t } : { x: party.x, y: party.y - t * 3.1 };
  // Over a diorama the picture is fixed on the screen at the point where that spot is drawn, at the size the 2D map shows it.
  const at = over ? over.screenOf(world) : world;
  const size = t * 3 * (over?.k ?? 1);
  const pieces = secretPieces(fxRng(hashSeed('map-fx', vfx.fx, (shot += 1))), still);
  const keyOf = (p: SecretPiece) => (p.kind === 'art' ? k : p.kind === 'ring' ? FX_RING : FX_SPARK4);
  const images = pieces.map((p) => {
    const img = scene.add.image(at.x, at.y, keyOf(p)).setDepth(DEPTH).setVisible(false);
    if (over) img.setScrollFactor(0);
    if (p.kind !== 'art') img.setTint(p.kind === 'ring' ? RING_TINT : SPARK_TINT).setBlendMode(Phaser.BlendModes.ADD);
    return { img, base: size / Math.max(1, img.frame.width, img.frame.height) };
  });
  const pose = (ms: number) =>
    pieces.forEach((p, i) => {
      const { img, base } = images[i]!;
      const q = secretPose(p, ms - p.startMs);
      if (!q) return void img.setVisible(false);
      img.setVisible(true).setPosition(at.x + q.x * size, at.y + q.y * size).setScale(base * q.size).setAngle(q.angle).setAlpha(q.alpha);
    });
  const total = secretMs(pieces);
  let elapsed = 0;
  const tick = (_time: number, delta: number) => {
    elapsed += delta;
    if (elapsed > total) return stop();
    pose(elapsed);
  };
  const stop = () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, stop);
    images.forEach(({ img }) => img.destroy());
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, stop);
  pose(0);
}
