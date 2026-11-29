// The surplus past a pack's picture (see logic/map2d/edge.ts): the picture's own edge band mirrored and stretched out, fading to
// the flat surround with a ramp that starts at nothing at the picture's edge. What is stretched is the picture AS DRAWN (ground,
// every piece of the scene, light and the dark rim), rendered once into one texture per strip: the trees cut by the frame then
// run on into the strip, so no line shows where the picture stops and no strip is darker than the edge it continues. Drawn over the
// view's surround. Phaser only; its textures carry the `m2d:` prefix (PackView gives them all back).
import * as Phaser from 'phaser';
import { edgeBand, edgeStrips, type EdgeSize, type EdgeStrip } from '../../logic/map2d/edge';
import { DEPTH, depthOf } from '../../logic/map2d/layers';
import { textureKey, type Pack } from '../../logic/map2d/pack';
import { PACK_BACKGROUND, SURROUND_DEPTH } from './packView';

/** Camera room past the area's edges (mapCamera.ts: HUD_TOP 270, HUD_BOTTOM 70) plus a margin; the sides only show on a stage wider than the picture. */
export const EDGE_SIZE: EdgeSize = { top: 320, bottom: 220, side: 700 };
/** How much of the surround's colour the far end of a strip has. */
const FAR_ALPHA = 0.9;
/** Px of the picture's edge a strip stretches out (see edgeBand). */
const BAND = 64;
/** The ramp's ease: the higher, the longer the strip stays the picture's own tone before it darkens. */
const EASE = 1.9;
/** Not a power of two: Phaser wraps a power-of-two texture (REPEAT), and the filter then blends the ramp's strong end into
 * its clear end, a dark hairline right at the picture's edge. */
const RAMP = 72;
const RAMP_V = textureKey('fx-fade-v');
const RAMP_H = textureKey('fx-fade-h');

interface Layer {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
  depth: number;
  blend: Phaser.BlendModes;
}

/** A one-pixel-wide ramp of the surround's colour: clear at the start, strong at the end (eased, so no line shows where it starts). */
function makeRamp(scene: Phaser.Scene, key: string, vertical: boolean) {
  if (scene.textures.exists(key)) return;
  const canvas = scene.textures.createCanvas(key, vertical ? 1 : RAMP, vertical ? RAMP : 1);
  const ctx = canvas?.getContext();
  if (!canvas || !ctx) return;
  const colour = `${(PACK_BACKGROUND >> 16) & 255}, ${(PACK_BACKGROUND >> 8) & 255}, ${PACK_BACKGROUND & 255}`;
  const gradient = vertical ? ctx.createLinearGradient(0, 0, 0, RAMP) : ctx.createLinearGradient(0, 0, RAMP, 0);
  for (let i = 0; i <= 8; i += 1) gradient.addColorStop(i / 8, `rgba(${colour}, ${(FAR_ALPHA * (i / 8) ** EASE).toFixed(3)})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, vertical ? 1 : RAMP, vertical ? RAMP : 1);
  canvas.refresh();
}

/** What the picture is drawn from, back to front, as PackView stacks it (the creatures and the open-only pieces left out). */
function layersOf(pack: Pack): Layer[] {
  const full = (name: string, depth: number, blend = Phaser.BlendModes.NORMAL): Layer => ({ key: textureKey(name), x: 0, y: 0, w: pack.width, h: pack.height, depth, blend });
  const pieces = pack.pieces
    .filter((p) => !p.monster && !p.variantOf && !p.onlyOpen)
    .map((p): Layer => ({ key: textureKey(p.key), x: p.x - p.ax, y: p.y - p.ay, w: p.w, h: p.h, depth: depthOf(p), blend: Phaser.BlendModes.NORMAL }));
  const all = [full('nen', -30), full('bong-phong-an', -29), full('tha-hoa', -28), ...pieces, full('sang', DEPTH.light, Phaser.BlendModes.SCREEN), full('toi-ria', DEPTH.vignette)];
  return all.sort((a, b) => a.depth - b.depth);
}

export class EdgeFill {
  private objects: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene, pack: Pack) {
    makeRamp(scene, RAMP_V, true);
    makeRamp(scene, RAMP_H, false);
    // Off the display list: only stamped into the strips' textures, then gone.
    const stamps = layersOf(pack)
      .filter((l) => scene.textures.exists(l.key))
      .map((l) => scene.make.image({ x: l.x, y: l.y, key: l.key }, false).setOrigin(0).setDisplaySize(l.w, l.h).setBlendMode(l.blend));
    edgeStrips(pack.width, pack.height, EDGE_SIZE).forEach((strip, i) => this.build(scene, strip, edgeBand(strip, pack.width, pack.height, BAND), i, stamps));
    for (const s of stamps) s.destroy();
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

  private build(scene: Phaser.Scene, strip: EdgeStrip, src: EdgeStrip['src'], index: number, stamps: Phaser.GameObjects.Image[]) {
    const key = textureKey(`fx-edge-${index}`);
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const texture = scene.textures.addDynamicTexture(key, src.w, src.h);
    if (texture) {
      // The strip's own camera looks at the band of the picture it stretches; every layer is stamped at its place in the picture.
      texture.camera.setScroll(src.x, src.y);
      texture.draw(stamps);
      this.add(scene.add.image(0, 0, key), strip, SURROUND_DEPTH + 1).setFlip(strip.flipX, strip.flipY);
    }
    // Outward is where the ramp gets strong: a flip turns it round for the left and the top.
    if (strip.fadeY !== 0) this.add(scene.add.image(0, 0, RAMP_V), strip, SURROUND_DEPTH + 2).setFlipY(strip.fadeY < 0);
    if (strip.fadeX !== 0) this.add(scene.add.image(0, 0, RAMP_H), strip, SURROUND_DEPTH + 2).setFlipX(strip.fadeX < 0);
  }

  setVisible(on: boolean) {
    for (const o of this.objects) o.setVisible(on);
  }

  dispose() {
    for (const o of this.objects) o.destroy();
    this.objects = [];
  }
}
