// The moving stream of a layered map pack as Phaser objects (design map-2d U5 §B8b): one quad per cell with water, cut from the
// stream's picture, drawn by the water pipeline just above the baked ground. Used by the game's Map2dRenderer and the trial page.
// Not WebGL, or no water in the pack: nothing is drawn and the baked ground stays as it is. It removes nothing but its own images.
import { trialMap } from '../../logic/config/reviewScope';
import { WaterBatch } from './waterBatch';
import * as Phaser from 'phaser';
import type { WaterKind } from '../../logic/map2d/fxPresets';
import { waterCells, type PackWater } from '../../logic/map2d/water';
import { WATER_KIND_CODE } from './waterShoreGlsl';
import { WATER_PIPELINE, waterPipeline, type WaterPipeline } from './waterPipeline';

/** Just above the baked ground (-30), below the seal's shadow and the corruption (-29, -28). */
export const WATER_DEPTH = -29.5;

/** How the water is driven: with the scene's clock, held at one moment (ms into the loop), or not shown (a script's comparison). */
export type WaterMode = 'live' | 'off' | number;

export class WaterLayer {
  private count = 0;
  private images: Phaser.GameObjects.Image[] = [];
  private pipeline: WaterPipeline | null;
  private mode: WaterMode = 'live';
  private shown = true;

  /** `key`: the texture of the stream's picture (already loaded). */
  constructor(scene: Phaser.Scene, key: string, water: PackWater, depth = WATER_DEPTH, kind: WaterKind = 'stream') {
    this.pipeline = waterPipeline(scene.game);
    if (!this.pipeline) return;
    this.pipeline.size = { w: water.w, h: water.h };
    this.pipeline.kind = WATER_KIND_CODE[kind];
    this.count = water.cells.length;
    if (import.meta.env.DEV && trialMap() && this.count) {
      this.images.push(scene.add.existing(new WaterBatch(scene, key, water, depth)));
      return;
    }
    const texture = scene.textures.get(key);
    for (const c of waterCells(water)) {
      const frame = `cell${c.index}`;
      texture.add(frame, 0, c.fx, c.fy, c.w, c.h);
      const img = scene.add.image(c.x, c.y, key, frame).setOrigin(0).setDepth(depth).setPipeline(WATER_PIPELINE).setTint(...c.tints);
      this.images.push(img);
    }
  }

  /** The quads drawn (0 when the water stands still). */
  get cells(): number {
    return this.count;
  }

  setMode(mode: WaterMode) {
    this.mode = mode;
    this.apply();
  }

  /** The game hides the whole picture under a battle or the camp. */
  setVisible(on: boolean) {
    this.shown = on;
    this.apply();
  }

  private apply() {
    const on = this.shown && this.mode !== 'off';
    for (const img of this.images) img.setVisible(on);
  }

  /** `time`: the scene's clock (ms). `still`: motion reduced, the loop stays at its start. */
  frame(time: number, still: boolean) {
    if (!this.pipeline) return;
    const ms = this.mode === 'live' ? (still ? 0 : time) : this.mode === 'off' ? 0 : this.mode;
    this.pipeline.timeMs = ms;
  }

  dispose() {
    for (const img of this.images) img.destroy();
    this.images = [];
    this.count = 0;
    this.pipeline = null;
  }
}
