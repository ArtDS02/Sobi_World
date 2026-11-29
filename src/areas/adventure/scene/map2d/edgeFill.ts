// The surplus past a pack's picture (see logic/map2d/edge.ts): the picture's own edge mirrored (ground, light and the
// dark rim, as they are baked), fading to the flat surround with a ramp that starts at nothing at the picture's edge, so the
// picture runs out without a hard edge. Drawn over the view's surround. Phaser only; its textures carry the `m2d:` prefix.
import * as Phaser from 'phaser';
import { edgeStrips, type EdgeSize, type EdgeStrip } from '../../logic/map2d/edge';
import { textureKey, type Pack } from '../../logic/map2d/pack';
import { PACK_BACKGROUND, SURROUND_DEPTH } from './packView';

/** Camera room past the area's edges (mapCamera.ts: HUD_TOP 270, HUD_BOTTOM 70) plus a margin; the sides only show on a stage wider than the picture. */
export const EDGE_SIZE: EdgeSize = { top: 320, bottom: 120, side: 700 };
/** How much of the surround's colour the far end of a strip has. */
const FAR_ALPHA = 0.92;
const RAMP = 64;
const RAMP_V = textureKey('fx-fade-v');
const RAMP_H = textureKey('fx-fade-h');
/** What a strip repeats, back to front: the ground, the light (screen blend) and the dark rim. */
const LAYERS = [{ name: 'nen', blend: Phaser.BlendModes.NORMAL }, { name: 'sang', blend: Phaser.BlendModes.SCREEN }, { name: 'toi-ria', blend: Phaser.BlendModes.NORMAL }] as const;

/** A one-pixel-wide ramp of the surround's colour: clear at the start, strong at the end (eased, so no line shows where it starts). */
function makeRamp(scene: Phaser.Scene, key: string, vertical: boolean) {
  const canvas = scene.textures.createCanvas(key, vertical ? 1 : RAMP, vertical ? RAMP : 1);
  const ctx = canvas?.getContext();
  if (!canvas || !ctx) return;
  const colour = `${(PACK_BACKGROUND >> 16) & 255}, ${(PACK_BACKGROUND >> 8) & 255}, ${PACK_BACKGROUND & 255}`;
  const gradient = vertical ? ctx.createLinearGradient(0, 0, 0, RAMP) : ctx.createLinearGradient(0, 0, RAMP, 0);
  for (let i = 0; i <= 8; i += 1) gradient.addColorStop(i / 8, `rgba(${colour}, ${(FAR_ALPHA * (i / 8) ** 1.6).toFixed(3)})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, vertical ? 1 : RAMP, vertical ? RAMP : 1);
  canvas.refresh();
}

export class EdgeFill {
  private objects: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene, pack: Pack) {
    makeRamp(scene, RAMP_V, true);
    makeRamp(scene, RAMP_H, false);
    edgeStrips(pack.width, pack.height, EDGE_SIZE).forEach((strip, i) => this.build(scene, pack, strip, i));
  }

  private add(image: Phaser.GameObjects.Image, strip: EdgeStrip, depth: number) {
    // One px under the picture's own edge, so no hairline of the surround shows between them at a fractional camera spot.
    const x = strip.x - (strip.fadeX > 0 ? 1 : 0);
    const y = strip.y - (strip.fadeY > 0 ? 1 : 0);
    const w = strip.w + (strip.fadeX !== 0 ? 1 : 0);
    const h = strip.h + (strip.fadeY !== 0 ? 1 : 0);
    image.setOrigin(0).setPosition(x, y).setDisplaySize(w, h).setDepth(depth);
    this.objects.push(image);
    return image;
  }

  private build(scene: Phaser.Scene, pack: Pack, strip: EdgeStrip, index: number) {
    LAYERS.forEach((layer, n) => {
      const texture = scene.textures.get(textureKey(layer.name));
      // The picture may be stored at another size than the pack's px.
      const k = texture.source[0]!.width / pack.width;
      const frame = `edge-${index}`;
      if (!texture.has(frame)) texture.add(frame, 0, strip.src.x * k, strip.src.y * k, strip.src.w * k, strip.src.h * k);
      const image = this.add(scene.add.image(0, 0, texture.key, frame), strip, SURROUND_DEPTH + 1 + n).setFlip(strip.flipX, strip.flipY);
      if (layer.blend !== Phaser.BlendModes.NORMAL) image.setBlendMode(layer.blend);
    });
    // Outward is where the ramp gets strong: a flip turns it round for the left and the top.
    if (strip.fadeY !== 0) this.add(scene.add.image(0, 0, RAMP_V), strip, SURROUND_DEPTH + 4).setFlipY(strip.fadeY < 0);
    if (strip.fadeX !== 0) this.add(scene.add.image(0, 0, RAMP_H), strip, SURROUND_DEPTH + 4).setFlipX(strip.fadeX < 0);
  }

  setVisible(on: boolean) {
    for (const o of this.objects) o.setVisible(on);
  }

  dispose() {
    for (const o of this.objects) o.destroy();
    this.objects = [];
  }
}
