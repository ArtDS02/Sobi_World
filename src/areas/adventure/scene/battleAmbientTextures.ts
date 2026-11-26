// Outlined copies of the shared fx shapes for the battle air (fx-polish U7): the zone paintings are pale, so a leaf / flake / bubble /
// spark gets a thin rim one tone darker than its body (painted, not additive light). The rim is the shape itself drawn darker a pixel
// out in eight directions under the white body; the tint then darkens both alike, so the rim stays one tone below the fleck's colour.
// The shared textures themselves are not changed (other Areas keep their look).
import type * as Phaser from 'phaser';
import { ensureFxTextures } from '../../../ui/world/fxTextures';

const PAD = 2;
/** How dark the rim is against the body (a share of the body's brightness). */
const RIM = 0.62;

/** The key of the outlined copy of the shared texture `src` (made once per game). */
export function outlinedKey(scene: Phaser.Scene, src: string): string {
  const key = `${src}_advrim`;
  if (scene.textures.exists(key)) return key;
  ensureFxTextures(scene);
  const img = scene.textures.get(src).getSourceImage() as CanvasImageSource & { width: number; height: number };
  const tex = scene.textures.createCanvas(key, img.width + PAD * 2, img.height + PAD * 2);
  if (!tex) return src;
  const ctx = tex.getContext();
  ctx.save();
  ctx.filter = `brightness(${RIM})`;
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    ctx.drawImage(img, PAD + Math.round(Math.cos(a) * 1.5), PAD + Math.round(Math.sin(a) * 1.5));
  }
  ctx.restore();
  ctx.drawImage(img, PAD, PAD);
  tex.refresh();
  return key;
}
