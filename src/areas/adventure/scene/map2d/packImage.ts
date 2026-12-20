/// <reference types="vite/client" />
// Only the dev review uses these quads. Keep Phaser in charge of culling, depth,
// texture units, blending and flushing. No global changes to Image or its pipeline.
import * as Phaser from 'phaser';
import { trialMap } from '../../logic/config/reviewScope';

type Matrix = Phaser.GameObjects.Components.TransformMatrix;
// Phaser's JS renderer uses the camera's computed matrix, omitted from its public typings.
type Camera = Phaser.Cameras.Scene2D.Camera & { readonly matrix: Matrix };
// In Phaser 3 the public transform getters box four numbers on each draw.
// Read their backing values when available, retaining the public API fallback.
type TransformValues = {
  readonly _displayOriginX?: number;
  readonly _displayOriginY?: number;
  readonly _scaleX?: number;
  readonly _scaleY?: number;
};
const sprite = new Phaser.GameObjects.Components.TransformMatrix();
const screen = new Phaser.GameObjects.Components.TransformMatrix();
const tint = Phaser.Renderer.WebGL.Utils.getTintAppendFloatAlpha;
const corners = [0, 1, 2, 0, 2, 3];

class PackImage extends Phaser.GameObjects.Image {
  renderWebGL(renderer: Phaser.Renderer.WebGL.WebGLRenderer, src: PackImage & TransformValues, camera: Camera, parent?: Matrix) {
    camera.addToRenderList(src);
    const pipe = this.pipeline as Phaser.Renderer.WebGL.Pipelines.MultiPipeline;
    if (parent || src.flipX || src.flipY || src.isCropped || src.hasPostPipeline || !(pipe instanceof Phaser.Renderer.WebGL.Pipelines.MultiPipeline)) {
      pipe.batchSprite(src, camera, parent);
      return;
    }
    renderer.pipelines.set(pipe, src);
    if (pipe.currentShader.vertexComponentCount !== 7) {
      pipe.batchSprite(src, camera);
      return;
    }
    if (pipe.shouldFlush(6)) pipe.flush();
    const f = src.frame;
    const unit = pipe.setGameObject(src, f);
    const ax = f.x - (src._displayOriginX ?? src.displayOriginX);
    const ay = f.y - (src._displayOriginY ?? src.displayOriginY);
    const x = camera.roundPixels ? Math.floor(src.x) : src.x;
    const y = camera.roundPixels ? Math.floor(src.y) : src.y;
    sprite.applyITRS(x, y, src.rotation, src._scaleX ?? src.scaleX, src._scaleY ?? src.scaleY);
    sprite.e -= camera.scrollX * src.scrollFactorX;
    sprite.f -= camera.scrollY * src.scrollFactorY;
    camera.matrix.multiply(sprite, screen);
    const q = screen.setQuad(ax, ay, ax + f.cutWidth, ay + f.cutHeight, camera.renderRoundPixels);
    const a = camera.alpha;
    const buf = pipe.vertexViewF32;
    const colors = pipe.vertexViewU32;
    // Phaser MultiPipeline layout: position, UV, texture unit, tint mode, packed color.
    let dst = pipe.vertexCount * 7;
    const tl = tint(src.tintTopLeft, a * src.alphaTopLeft);
    const tr = tint(src.tintTopRight, a * src.alphaTopRight);
    const bl = tint(src.tintBottomLeft, a * src.alphaBottomLeft);
    const br = tint(src.tintBottomRight, a * src.alphaBottomRight);
    for (let i = 0; i < 6; i++) {
      const c = corners[i]!;
      buf[dst++] = q[c * 2]!;
      buf[dst++] = q[c * 2 + 1]!;
      buf[dst++] = c < 2 ? f.u0 : f.u1;
      buf[dst++] = c === 0 || c === 3 ? f.v0 : f.v1;
      buf[dst++] = unit;
      buf[dst++] = src.tintFill ? 1 : 0;
      colors[dst++] = c === 0 ? tl : c === 1 ? bl : c === 2 ? br : tr;
    }
    pipe.vertexCount += 6;
    pipe.currentBatch!.count = pipe.vertexCount - pipe.currentBatch!.start;
    pipe.onBatch(src);
  }
}

export function packImage(scene: Phaser.Scene, x: number, y: number, key: string, frame?: string): Phaser.GameObjects.Image {
  if (import.meta.env.DEV && trialMap() && scene.game.renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer) {
    return scene.add.existing(new PackImage(scene, x, y, key, frame));
  }
  return scene.add.image(x, y, key, frame);
}
