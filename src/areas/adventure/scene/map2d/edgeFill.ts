// Where the frame shows more than the picture (design map-2d U6a: a stage wider or taller than the map): the picture runs into the
// flat surround over a ramp of the surround's colour laid over its own edge (RAMP_PX deep, clear from there in), so no hard line shows
// where the picture stops. Nothing is stretched. The camera never shows past the picture otherwise (map2dCamera.ts), so the ramps are
// only visible on the sides where the frame outgrows the picture. Drawn over the picture, under the surround. Phaser only; its two
// textures carry the `m2d:` prefix (PackView gives them all back).
import * as Phaser from 'phaser';
import { RAMP_PX, rampAlpha } from '../../logic/map2d/edge';
import { DEPTH } from '../../logic/map2d/layers';
import { textureKey, type Pack } from '../../logic/map2d/pack';
import { PACK_BACKGROUND } from './packView';

/** Not a power of two: Phaser wraps a power-of-two texture (REPEAT), and the filter would blend the strong end into the clear one. */
const STEPS = 72;
// Wide screens also expose the high-contrast shore just inside the right edge.
// Stretch the horizontal gradient, leaving the painting at its native scale.
const SIDE_FADE = RAMP_PX * 1.5;
const RAMP_V = textureKey('fx-fade-v');
const RAMP_H = textureKey('fx-fade-h');

/** A one-pixel-wide ramp of the surround's colour: strong at the start (the picture's edge), clear at the end. */
function makeRamp(scene: Phaser.Scene, key: string, vertical: boolean) {
  if (scene.textures.exists(key)) return;
  const canvas = scene.textures.createCanvas(key, vertical ? 1 : STEPS, vertical ? STEPS : 1);
  const ctx = canvas?.getContext();
  if (!canvas || !ctx) return;
  const colour = `${(PACK_BACKGROUND >> 16) & 255}, ${(PACK_BACKGROUND >> 8) & 255}, ${PACK_BACKGROUND & 255}`;
  const gradient = vertical ? ctx.createLinearGradient(0, 0, 0, STEPS) : ctx.createLinearGradient(0, 0, STEPS, 0);
  for (let i = 0; i <= 16; i += 1) gradient.addColorStop(i / 16, `rgba(${colour}, ${rampAlpha((i / 16) * RAMP_PX).toFixed(3)})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, vertical ? 1 : STEPS, vertical ? STEPS : 1);
  canvas.refresh();
}

export class EdgeFill {
  private objects: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene, pack: Pack) {
    makeRamp(scene, RAMP_V, true);
    makeRamp(scene, RAMP_H, false);
    const { width: w, height: h } = pack;
    // Each ramp starts at its edge (strong) and fades inward: a flip turns the texture round for the right and the bottom.
    const add = (key: string, x: number, y: number, rw: number, rh: number, flipX: boolean, flipY: boolean) => {
      const image = scene.add.image(x, y, key).setOrigin(0).setDisplaySize(rw, rh).setDepth(DEPTH.vignette + 0.5).setFlip(flipX, flipY);
      this.objects.push(image);
    };
    add(RAMP_V, 0, 0, w, RAMP_PX, false, false);
    add(RAMP_V, 0, h - RAMP_PX, w, RAMP_PX, false, true);
    add(RAMP_H, 0, 0, SIDE_FADE, h, false, false);
    add(RAMP_H, w - SIDE_FADE, 0, SIDE_FADE, h, true, false);
  }

  /** Which sides show surround now: the ramps of the others are hidden, so a frame inside the picture sees none of them. */
  frame(viewW: number, viewH: number, pack: Pick<Pack, 'width' | 'height'>) {
    const tall = this.shown && viewH > pack.height;
    const wide = this.shown && viewW > pack.width;
    // Top, bottom, left, right.
    for (let i = 0; i < this.objects.length; i += 1) this.objects[i]!.setVisible(i < 2 ? tall : wide);
  }

  private shown = true;

  setVisible(on: boolean) {
    this.shown = on;
    for (const o of this.objects) o.setVisible(on);
  }

  dispose() {
    for (const o of this.objects) o.destroy();
    this.objects = [];
  }
}
