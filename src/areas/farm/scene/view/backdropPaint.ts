// Painter of the farm backdrop (farm layout rework, DN): hills, grass, the lighter yard where the pigs roam (groundPaint.ts) and
// the back fence, in world coordinates on a 2D
// canvas. The sky above the hills stays transparent — the day / night sky layer shows through.
// No Phaser: the admin day / night preview paints with it too.
import { FARM_VIEW } from '../config/farmView';
import { SEASON_LOOKS, type BackdropPalette } from '../../../../core/config/seasons';
import type { WorldRect } from './farmCamera';
import { blend, flower, paintGround, paintHaze, paintHill } from './groundPaint';

/** Bottom of the sky band: the hills and the grass cover everything below. */
export const SKY_BOTTOM_Y = FARM_VIEW.BACKDROP.grass.top + 10;

/** The summer look is the farm's original palette (SE-1). */
export const DEFAULT_PALETTE: BackdropPalette = SEASON_LOOKS.summer.backdrop;

export function paintBackdrop(
  ctx: CanvasRenderingContext2D,
  r: WorldRect,
  pal: BackdropPalette = DEFAULT_PALETTE,
) {
  const B = FARM_VIEW.BACKDROP;
  const left = r.x;
  const right = r.x + r.width;

  B.hills.forEach((h, i) => {
    const crest = (x: number) => {
      const t = (x / 1600) * Math.PI * 2 * h.waves + h.phase;
      return h.baseY - Math.sin(t) * h.amp - Math.sin(t * 2.3) * h.amp * 0.3;
    };
    paintHill(ctx, r, pal.hills[i] ?? h.color, crest, i > 0, i);
  });
  paintGround(ctx, r, pal, pal === SEASON_LOOKS.winter.backdrop);
  paintHaze(ctx, r, pal);
  drawFence(ctx, left, right);
  if (pal !== SEASON_LOOKS.winter.backdrop) for (const f of B.flowers) flower(ctx, f.x, f.y - B.flowerR, B.flowerR * 0.8, pal);
}

function drawFence(ctx: CanvasRenderingContext2D, left: number, right: number) {
  const F = FARM_VIEW.BACKDROP.fence;
  const top = F.y - F.height;
  ctx.lineWidth = 2;
  ctx.strokeStyle = F.dark;
  const wood = ctx.createLinearGradient(0, top, 0, F.y);
  wood.addColorStop(0, blend(F.wood, '#ffffff', 0.18));
  wood.addColorStop(1, blend(F.wood, F.dark, 0.3));
  ctx.fillStyle = wood;
  for (const ry of [top + F.height * 0.28, top + F.height * 0.62]) {
    ctx.fillRect(left, ry, right - left, F.railH);
    ctx.strokeRect(left - 2, ry, right - left + 4, F.railH);
  }
  const first = F.postEvery / 2 + Math.floor(left / F.postEvery) * F.postEvery;
  for (let x = first; x < right + F.postEvery; x += F.postEvery) {
    const l = x - F.postW / 2;
    ctx.beginPath();
    ctx.moveTo(l, F.y);
    ctx.lineTo(l, top + F.postW / 2);
    ctx.lineTo(x, top);
    ctx.lineTo(l + F.postW, top + F.postW / 2);
    ctx.lineTo(l + F.postW, F.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}
