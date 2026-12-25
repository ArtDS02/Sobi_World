/// <reference types="vite/client" />
// Only the dev review uses these quads. Keep Phaser in charge of culling, depth,
// texture units, blending and flushing. No global changes to Image or its pipeline.
import * as Phaser from 'phaser';
import { trialMap } from '../../logic/config/reviewScope';

type Matrix = Phaser.GameObjects.Components.TransformMatrix;
// Phaser's JS renderer uses the camera's matrix and rotation, omitted from its public typings.
type Camera = Phaser.Cameras.Scene2D.Camera & {
  readonly matrix: Matrix;
  readonly rotation: number;
  readonly _zoomX?: number;
  readonly _zoomY?: number;
  readonly _scrollX?: number;
  readonly _scrollY?: number;
};
// In Phaser 3 the public transform getters box four numbers on each draw.
// Read their backing values when available, retaining the public API fallback.
type TransformValues = {
  readonly _displayOriginX?: number;
  readonly _displayOriginY?: number;
  readonly _scaleX?: number;
  readonly _scaleY?: number;
  readonly _alphaTL?: number;
  readonly _alphaTR?: number;
  readonly _alphaBL?: number;
  readonly _alphaBR?: number;
};
const sprite = new Phaser.GameObjects.Components.TransformMatrix();
const screen = new Phaser.GameObjects.Components.TransformMatrix();
// Keep the packed value signed until Uint32Array stores it. This avoids
// boxing four large unsigned numbers per visible quad.
const tint = (rgb: number, alpha: number) => ((alpha * 255) << 24) | rgb;
const corners = [0, 1, 2, 0, 2, 3];

class PackImage extends Phaser.GameObjects.Image {
  // The camera manager filters render flags but still queues off-screen images.
  // Only cull untrimmed, axis-aligned quads in ordinary map coordinates. The
  // padding covers worldView rounding and pixel snapping at the current zoom.
  willRender(camera: Phaser.Cameras.Scene2D.Camera): boolean {
    if (!super.willRender(camera)) return false;
    if (this.parentContainer || this.rotation || this.hasPostPipeline || this.isCropped ||
        this.flipX || this.flipY || this.frame.trimmed || this.scrollFactorX !== 1 || this.scrollFactorY !== 1 ||
        (camera as Camera).rotation || camera.shakeEffect.isRunning || camera.originX !== 0.5 || camera.originY !== 0.5) return true;
    const src = this as PackImage & TransformValues;
    const sx = src._scaleX ?? src.scaleX;
    const sy = src._scaleY ?? src.scaleY;
    if (sx <= 0 || sy <= 0) return true;
    const left = src.x - (src._displayOriginX ?? src.displayOriginX) * sx;
    const top = src.y - (src._displayOriginY ?? src.displayOriginY) * sy;
    const view = camera.worldView;
    const cam = camera as Camera;
    const margin = 2 + 2 / Math.min(cam._zoomX ?? cam.zoomX, cam._zoomY ?? cam.zoomY);
    return left <= view.x + view.width + margin && left + src.width * sx >= view.x - margin &&
      top <= view.y + view.height + margin && top + src.height * sy >= view.y - margin;
  }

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
    const sx = src._scaleX ?? src.scaleX;
    const sy = src._scaleY ?? src.scaleY;
    const scrollX = (camera._scrollX ?? camera.scrollX) * src.scrollFactorX;
    const scrollY = (camera._scrollY ?? camera.scrollY) * src.scrollFactorY;
    const m = camera.matrix.matrix;
    const q = screen.quad;
    if (src.rotation === 0 && m[1] === 0 && m[2] === 0) {
      // Axis-aligned sprites share two screen coordinates per axis.
      // Match Phaser's Float32 writes at every matrix boundary, including
      // translation before scroll and the common pixel snap offset.
      const tx = Math.fround(Math.fround(x) - scrollX);
      const ty = Math.fround(Math.fround(y) - scrollY);
      const dx = Math.fround(tx * m[0]! + m[4]!);
      const dy = Math.fround(ty * m[3]! + m[5]!);
      const scaleX = Math.fround(Math.fround(sx) * m[0]!);
      const scaleY = Math.fround(Math.fround(sy) * m[3]!);
      const left = ax * scaleX + dx;
      const top = ay * scaleY + dy;
      const x0 = camera.renderRoundPixels ? Math.floor(left + 0.5) : left;
      const y0 = camera.renderRoundPixels ? Math.floor(top + 0.5) : top;
      q[0] = q[2] = x0;
      q[1] = q[7] = y0;
      q[4] = q[6] = (ax + f.cutWidth) * scaleX + dx + (x0 - left);
      q[3] = q[5] = (ay + f.cutHeight) * scaleY + dy + (y0 - top);
    } else {
      sprite.applyITRS(x, y, src.rotation, sx, sy);
      sprite.e -= scrollX;
      sprite.f -= scrollY;
      camera.matrix.multiply(sprite, screen);
      screen.setQuad(ax, ay, ax + f.cutWidth, ay + f.cutHeight, camera.renderRoundPixels);
    }
    const a = camera.alpha;
    const buf = pipe.vertexViewF32;
    const colors = pipe.vertexViewU32;
    // Phaser MultiPipeline layout: position, UV, texture unit, tint mode, packed color.
    let dst = pipe.vertexCount * 7;
    const tl = tint(src.tintTopLeft, a * (src._alphaTL ?? src.alphaTopLeft));
    const tr = tint(src.tintTopRight, a * (src._alphaTR ?? src.alphaTopRight));
    const bl = tint(src.tintBottomLeft, a * (src._alphaBL ?? src.alphaBottomLeft));
    const br = tint(src.tintBottomRight, a * (src._alphaBR ?? src.alphaBottomRight));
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
