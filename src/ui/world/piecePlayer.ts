// Draws the pieces of a one-shot world effect (systems/animation/fxPiece.ts) on a Phaser scene: one image per piece, posed every
// frame from the pure `piecePose`, destroyed when the effect is over. Driven by the scene's own frame delta (not a tween, whose
// clock is the wall time), so a stepped frame loop (the capture tool's freeze / step) draws the same frames as a real run.
import * as Phaser from 'phaser';
import { piecePose, piecesMs, type Piece } from '../../systems/animation/fxPiece';

/**
 * Calls `frame(ms)` on every update of `scene` for `totalMs` (ms since the start, after `delayMs`), then `end()`. Stops early,
 * without `end`, when the scene shuts down. Returns a stop function.
 */
export function runFor(scene: Phaser.Scene, totalMs: number, frame: (ms: number) => void, end?: () => void, delayMs = 0): () => void {
  let elapsed = -delayMs;
  let done = false;
  const stop = () => {
    if (done) return;
    done = true;
    scene.events.off(Phaser.Scenes.Events.UPDATE, tick);
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, stop);
  };
  const tick = (_time: number, delta: number) => {
    elapsed += delta;
    if (elapsed >= totalMs) {
      frame(totalMs);
      stop();
      end?.();
      return;
    }
    if (elapsed >= 0) frame(elapsed);
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, tick);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, stop);
  if (delayMs <= 0) frame(0);
  return stop;
}

export interface PieceDraw {
  scene: Phaser.Scene;
  /** Origin of the pieces' coordinates, design px. */
  at: { x: number; y: number };
  pieces: readonly Piece[];
  depth: number;
  /** A container to draw into (pieces then slide with it). */
  into?: Phaser.GameObjects.Container;
}

/** Plays the pieces once; returns a stop function (the images are destroyed either way). */
export function playPieces(d: PieceDraw): () => void {
  const { scene, at, pieces } = d;
  if (pieces.length === 0) return () => {};
  const images = pieces.map((p) => {
    const img = scene.add.image(at.x, at.y, p.key).setDepth(d.depth).setVisible(false);
    if (p.tint !== null) img.setTint(p.tint);
    if (p.add) img.setBlendMode(Phaser.BlendModes.ADD);
    d.into?.add(img);
    return { img, base: p.sizePx / Math.max(1, img.frame.width, img.frame.height) };
  });
  let cleared = false;
  const clear = () => {
    if (cleared) return;
    cleared = true;
    scene.events.off(Phaser.Scenes.Events.SHUTDOWN, clear);
    images.forEach(({ img }) => img.destroy());
  };
  const stop = runFor(
    scene,
    piecesMs(pieces),
    (ms) =>
      pieces.forEach((p, i) => {
        const { img, base } = images[i]!;
        const q = piecePose(p, ms - p.delayMs);
        if (!q || q.alpha <= 0.01) return void img.setVisible(false);
        img.setVisible(true).setPosition(at.x + q.x, at.y + q.y).setScale(base * q.scaleX, base * q.scaleY).setAngle(q.angle).setAlpha(q.alpha);
      }),
    clear,
  );
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, clear);
  return () => {
    stop();
    clear();
  };
}
