// Draws one planned feedback burst (burstRecipes.ts) on a Phaser scene: one image per piece, all driven by the scene's update
// event that sets each piece's pose from the pure `piecePose`. The pieces are destroyed when the burst is over.
import * as Phaser from 'phaser';
import { piecePose, burstMs, type BurstPiece } from './burstRecipes';

export interface BurstDraw {
  scene: Phaser.Scene;
  at: { x: number; y: number };
  pieces: readonly BurstPiece[];
  /** Texture of the `art` pieces (the fx id's picture, or the fallback). */
  art: string;
  delayMs: number;
  depth: number;
}

export function playBurst(d: BurstDraw) {
  const { scene, at, pieces } = d;
  if (pieces.length === 0) return;
  const images = pieces.map((p) => {
    const key = p.texture === 'art' ? d.art : p.texture;
    const img = scene.add.image(at.x, at.y, key).setDepth(d.depth).setVisible(false);
    if (p.tint !== null) img.setTint(p.tint);
    if (p.add) img.setBlendMode(Phaser.BlendModes.ADD);
    const frame = img.frame;
    const base = p.sizePx / Math.max(1, frame.width, frame.height);
    return { img, base };
  });
  const pose = (ms: number) => {
    pieces.forEach((p, i) => {
      const { img, base } = images[i]!;
      const q = piecePose(p, ms - p.delayMs);
      if (!q) {
        img.setVisible(false);
        return;
      }
      img.setVisible(true).setPosition(at.x + q.x, at.y + q.y).setScale(base * q.scaleX, base * q.scaleY).setAngle(q.angle).setAlpha(q.alpha);
    });
  };
  const total = burstMs(pieces);
  // Driven by the scene's own frame delta (not a tween, whose clock is the wall time): a stepped frame loop draws the same frames.
  let elapsed = -d.delayMs;
  const tick = (_time: number, delta: number) => {
    elapsed += delta;
    if (elapsed > total) return stop();
    if (elapsed >= 0) pose(elapsed);
  };
  const stop = () => {
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, stop);
    images.forEach(({ img }) => img.destroy());
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, stop);
  if (d.delayMs <= 0) pose(0);
}
