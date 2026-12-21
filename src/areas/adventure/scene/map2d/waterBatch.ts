// All cells share a texture, depth and pipeline. Phaser still flushes at the vertex limit.
import * as Phaser from 'phaser';
import { waterCells, type PackWater } from '../../logic/map2d/water';
import { WATER_PIPELINE, type WaterPipeline } from './waterPipeline';

const corners = [0, 1, 2, 0, 2, 3];

type Camera = Phaser.Cameras.Scene2D.Camera & { readonly matrix: Phaser.GameObjects.Components.TransformMatrix };

export class WaterBatch extends Phaser.GameObjects.Image {
  private readonly transform = new Phaser.GameObjects.Components.TransformMatrix();
  private readonly tiles;

  constructor(scene: Phaser.Scene, key: string, water: PackWater, depth: number) {
    super(scene, water.x, water.y, key);
    this.setOrigin(0).setDepth(depth).setPipeline(WATER_PIPELINE);
    const { width, height } = this.frame.source;
    this.tiles = waterCells(water).map(c => ({
      ...c, u0: c.fx / width, u1: (c.fx + c.w) / width, v0: c.fy / height, v1: (c.fy + c.h) / height,
    }));
  }

  renderWebGL(renderer: Phaser.Renderer.WebGL.WebGLRenderer, src: WaterBatch, camera: Camera) {
    camera.addToRenderList(src);
    const pipe = this.pipeline as WaterPipeline;
    renderer.pipelines.set(pipe, src);
    let unit = pipe.setGameObject(src, this.frame);
    // The SinglePipeline vertex layout matches PackImage. Write directly to
    // avoid boxing each position and UV across the batchQuad call boundary.
    const buf = pipe.vertexViewF32;
    const colors = pipe.vertexViewU32;
    const alpha = (camera.alpha * 255) << 24;
    const m = camera.matrix.matrix;
    const screen = this.transform.copyFrom(camera.matrix);
    const view = camera.worldView;
    const pad = 2 + 2 / Math.min(camera.zoomX, camera.zoomY);
    const cull = !m[1] && !m[2] && !camera.shakeEffect.isRunning && camera.originX === 0.5 && camera.originY === 0.5;
    for (let i = 0; i < this.tiles.length; i++) {
      const c = this.tiles[i]!;
      if (cull && (c.x > view.right + pad || c.x + c.w < view.x - pad ||
          c.y > view.bottom + pad || c.y + c.h < view.y - pad)) continue;
      // Match Image's Float32 translation before scroll and pixel rounding per cell.
      const x = Math.fround(Math.fround(camera.roundPixels ? Math.floor(c.x) : c.x) - camera.scrollX);
      const y = Math.fround(Math.fround(camera.roundPixels ? Math.floor(c.y) : c.y) - camera.scrollY);
      screen.e = x * m[0]! + y * m[2]! + m[4]!;
      screen.f = x * m[1]! + y * m[3]! + m[5]!;
      const q = screen.setQuad(0, 0, c.w, c.h, camera.renderRoundPixels);
      const t = c.tints;
      if (pipe.shouldFlush(6)) {
        pipe.flush();
        unit = pipe.setGameObject(src, this.frame);
      }
      let dst = pipe.vertexCount * 7;
      for (let j = 0; j < 6; j++) {
        const k = corners[j]!;
        buf[dst++] = q[2 * k]!;
        buf[dst++] = q[2 * k + 1]!;
        buf[dst++] = k < 2 ? c.u0 : c.u1;
        buf[dst++] = k === 0 || k === 3 ? c.v0 : c.v1;
        buf[dst++] = unit;
        buf[dst++] = 0;
        colors[dst++] = alpha | (k === 0 ? t[0] : k === 1 ? t[2] : k === 2 ? t[3] : t[1]);
      }
      pipe.vertexCount += 6;
      pipe.currentBatch!.count = pipe.vertexCount - pipe.currentBatch!.start;
    }
    pipe.onBatch(src);
  }
}
