// Code-drawn shapes only the seasonal FX use (fx-polish U1), white so a tint colours them; drawn once into the texture manager.
// A sun shaft: a long soft band, brightest along its middle line, fading in at the top and out towards the bottom.
import type * as Phaser from 'phaser';

export const FX_SUNBEAM = 'fxt_sunbeam';

function sunbeam(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const across = ctx.createLinearGradient(0, 0, w, 0);
  across.addColorStop(0, 'rgba(255,255,255,0)');
  across.addColorStop(0.3, 'rgba(255,255,255,0.55)');
  across.addColorStop(0.5, 'rgba(255,255,255,0.95)');
  across.addColorStop(0.7, 'rgba(255,255,255,0.55)');
  across.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = across;
  ctx.fillRect(0, 0, w, h);
  // Lengthwise mask: soft start at the top, full through the upper part, a long fade to nothing at the bottom.
  const along = ctx.createLinearGradient(0, 0, 0, h);
  along.addColorStop(0, 'rgba(0,0,0,0)');
  along.addColorStop(0.12, 'rgba(0,0,0,1)');
  along.addColorStop(0.45, 'rgba(0,0,0,0.85)');
  along.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = along;
  ctx.fillRect(0, 0, w, h);
}

/** Draws the season-only shapes once (shared by every scene); safe to call again. */
export function ensureSeasonShapes(scene: Phaser.Scene) {
  if (scene.textures.exists(FX_SUNBEAM)) return;
  const tex = scene.textures.createCanvas(FX_SUNBEAM, 64, 512);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.save();
  sunbeam(ctx, 64, 512);
  ctx.restore();
  tex.refresh();
}
