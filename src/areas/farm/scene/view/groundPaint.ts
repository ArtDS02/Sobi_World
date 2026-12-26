// The farm's land, painted (update 1.1): soft patches of light and dark grass, tufts of blades, flowers in small families, a lighter trodden
// yard, bushes along the hills and haze at their feet. 2D canvas, world coordinates, stable (no random). Colours come from the season's
// palette alone. No Phaser: the admin preview paints with it too.
import { FARM_VIEW } from '../config/farmView';
import type { BackdropPalette } from '../../../../core/config/seasons';
import type { WorldRect } from './farmCamera';
import { hashId } from './pigView';

type Ctx = CanvasRenderingContext2D;
type Rgb = [number, number, number];

/** Stable pseudo-random in [0, 1). */
const unit = (a: number, b: number, salt: number) => (hashId(`bg:${a}:${b}:${salt}`) % 10007) / 10007;
const parse = (c: string): Rgb => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
/** `a` moved a share `k` towards `b`, with opacity. */
export function blend(a: string, b: string, k: number, alpha = 1): string {
  const [x, y] = [parse(a), parse(b)];
  return `rgba(${x.map((v, i) => Math.round(v + (y[i]! - v) * k)).join(',')},${alpha})`;
}
const clear = (c: string) => blend(c, c, 0, 0);

/** Every cell of `size` px touching the land of `r`, from `top` down. */
function cells(r: WorldRect, top: number, size: number, each: (cx: number, cy: number) => void) {
  for (let cy = Math.floor(top / size); cy * size < r.y + r.height; cy++) for (let cx = Math.floor(r.x / size) - 1; (cx - 1) * size < r.x + r.width; cx++) each(cx, cy);
}

/** A soft round patch, flattened like everything lying on the slanted ground. */
function patch(ctx: Ctx, x: number, y: number, rx: number, ry: number, color: string, from: number) {
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(from, color);
  g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  ctx.fillStyle = g;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

/** Round bushes along a hill's crest and a lit rim: the hills read as land, not as a cut-out shape. */
export function paintHill(ctx: Ctx, r: WorldRect, color: string, crest: (x: number) => number, near: boolean, salt: number) {
  const B = FARM_VIEW.BACKDROP;
  const foot = B.grass.top + 10;
  const right = r.x + r.width + 8;
  const start = Math.floor(r.x / 8) * 8;
  const step = near ? 46 : 34;
  const size = near ? 15 : 10;
  for (let i = Math.floor(r.x / step) - 1; i * step < right; i++) {
    if (unit(i, salt, 1) < (near ? 0.52 : 0.6)) continue;
    const x = (i + unit(i, salt, 2) * 0.8) * step;
    const s = size * (0.7 + unit(i, salt, 3) * 0.7);
    const y = crest(x) + s * 0.25;
    ctx.fillStyle = blend(color, '#2f5a4a', near ? 0.2 : 0.12);
    for (const [dx, dy, k] of [[-0.7, 0.1, 0.7], [0.65, 0.12, 0.66], [0, -0.35, 0.9]] as const) {
      ctx.beginPath();
      ctx.arc(x + dx * s, y + dy * s, s * k, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = blend(color, '#ffffff', 0.18, 0.75);
    ctx.beginPath();
    ctx.arc(x - s * 0.18, y - s * 0.62, s * 0.46, 0, Math.PI * 2);
    ctx.fill();
  }
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(start, foot);
    for (let x = start; x <= right; x += 8) ctx.lineTo(x, crest(x));
    ctx.lineTo(right, foot);
    ctx.closePath();
  };
  const g = ctx.createLinearGradient(0, near ? 205 : 155, 0, foot);
  g.addColorStop(0, blend(color, '#ffffff', 0.14));
  g.addColorStop(0.45, color);
  g.addColorStop(1, blend(color, '#ffffff', near ? 0.12 : 0.3));
  ctx.fillStyle = g;
  path();
  ctx.fill();
}

export function paintGround(ctx: Ctx, r: WorldRect, pal: BackdropPalette, snowy: boolean) {
  const B = FARM_VIEW.BACKDROP;
  const top = B.grass.top;
  const bottom = r.y + r.height;
  const dark = snowy ? '#8fb0d8' : '#2f7a46';
  const lit = snowy ? '#ffffff' : '#f6f7a0';
  const base = ctx.createLinearGradient(0, top, 0, Math.max(bottom, top + 1));
  base.addColorStop(0, blend(pal.grass, '#ffffff', 0.2));
  base.addColorStop(0.18, pal.grass);
  base.addColorStop(1, blend(pal.grass, dark, 0.13));
  ctx.fillStyle = base;
  ctx.fillRect(r.x, top, r.width, bottom - top);
  // Broad patches first, then smaller ones: no two parts of the land have the same green.
  cells(r, top, 210, (cx, cy) => {
    const [a, b, c] = [unit(cx, cy, 31), unit(cx, cy, 32), unit(cx, cy, 33)];
    const y = (cy + b) * 210;
    const s = 0.75 + c * 0.7;
    patch(ctx, (cx + a) * 210, Math.max(top + 60 * s, y), 190 * s, 74 * s, c < 0.5 ? blend(pal.grass, dark, 0.3, 0.3) : blend(pal.grass, lit, 0.34, 0.42), 0.1);
  });
  // The trodden yard: lighter, with an uneven edge.
  const o = B.oval;
  for (let i = 0; i < 15; i++) {
    const t = i * 2.39996;
    const d = Math.sqrt(i / 15) * 0.72;
    patch(ctx, o.cx + Math.cos(t) * d * o.rx, o.cy + 20 + Math.sin(t) * d * o.ry, o.rx * 0.46, o.ry * 0.44, blend(pal.oval, pal.oval, 0, 0.3), 0.2);
  }
  cells(r, top + 20, 74, (cx, cy) => {
    const y = (cy + unit(cx, cy, 41)) * 74;
    if (y < top + 34) return;
    const x = (cx + unit(cx, cy, 42)) * 74;
    const k = unit(cx, cy, 43);
    // Nearer rows are larger: the ground lies back.
    const near = 0.7 + Math.min(1, (y - top) / 600) * 0.6;
    if (snowy) {
      if (k < 0.5) mound(ctx, x, y, (13 + 20 * k) * near, k);
      return;
    }
    if (k < 0.7) tuft(ctx, x, y, near * (0.75 + k * 0.6), pal, dark, cx * 7 + cy);
    else if (k > 0.945) family(ctx, x, y, near, pal, cx * 13 + cy);
  });
}

/** A little drift of snow: a lit top over a blue shade. */
function mound(ctx: Ctx, x: number, y: number, s: number, k: number) {
  patch(ctx, x, y + s * 0.14, s * 1.3, s * 0.36, `rgba(126,160,206,${0.16 + k * 0.14})`, 0.25);
  patch(ctx, x - s * 0.1, y, s * 1.15, s * 0.28, 'rgba(255,255,255,0.85)', 0.2);
}

/** Five to seven blades fanning from one foot, darker at the foot and lighter at the tips. */
function tuft(ctx: Ctx, x: number, y: number, s: number, pal: BackdropPalette, dark: string, id: number) {
  const n = 4 + (id & 3);
  patch(ctx, x, y + 1, 11 * s, 3.4 * s, blend(pal.grass, dark, 0.5, 0.35), 0.1);
  for (let i = 0; i < n; i++) {
    const lean = (i / (n - 1) - 0.5) * 2 + (unit(id, i, 51) - 0.5) * 0.5;
    const h = (9 + unit(id, i, 52) * 6) * s * (1 - Math.abs(lean) * 0.25);
    const g = ctx.createLinearGradient(0, y, 0, y - h);
    g.addColorStop(0, blend(pal.grass, dark, 0.42, 0.85));
    g.addColorStop(1, blend(pal.oval, '#ffffff', 0.12, 0.95));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x + lean * 2.4 * s - 1.3 * s, y);
    ctx.quadraticCurveTo(x + lean * 3.4 * s, y - h * 0.6, x + lean * 7.5 * s, y - h);
    ctx.quadraticCurveTo(x + lean * 5 * s, y - h * 0.5, x + lean * 2.4 * s + 1.3 * s, y);
    ctx.fill();
  }
}

/** Three to five small flowers standing together. */
function family(ctx: Ctx, x: number, y: number, s: number, pal: BackdropPalette, id: number) {
  const n = 3 + (id & 1) + ((id >> 1) & 1);
  for (let i = 0; i < n; i++) {
    const t = i * 2.4 + id;
    flower(ctx, x + Math.cos(t) * 14 * s * Math.sqrt(i / n + 0.1), y + Math.sin(t) * 6 * s, 3.4 * s * (0.8 + unit(id, i, 61) * 0.5), pal);
  }
}

export function flower(ctx: Ctx, x: number, y: number, r: number, pal: BackdropPalette) {
  ctx.strokeStyle = blend(pal.grass, '#2f7a46', 0.45);
  ctx.lineWidth = Math.max(1, r * 0.35);
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.9);
  ctx.lineTo(x, y);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - 0.3;
    ctx.fillStyle = i > 1 && i < 4 ? blend(pal.petal, '#7a6fa8', 0.14) : pal.petal;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.72, r * 0.66, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = pal.flowerCore;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.46, 0, Math.PI * 2);
  ctx.fill();
}

/** Soft light where the hills meet the grass, and the shade under the fence. */
export function paintHaze(ctx: Ctx, r: WorldRect, pal: BackdropPalette) {
  const top = FARM_VIEW.BACKDROP.grass.top;
  const haze = blend(pal.grass, '#ffffff', 0.62, 0.5);
  const g = ctx.createLinearGradient(0, top - 46, 0, top + 34);
  g.addColorStop(0, clear('#ffffff'));
  g.addColorStop(0.55, haze);
  g.addColorStop(1, haze.replace(/[\d.]+\)$/, '0)'));
  ctx.fillStyle = g;
  ctx.fillRect(r.x, top - 46, r.width, 80);
  const y = FARM_VIEW.BACKDROP.fence.y;
  const s = ctx.createLinearGradient(0, y - 4, 0, y + 14);
  s.addColorStop(0, blend(pal.grass, '#24503c', 0.6, 0.34));
  s.addColorStop(1, blend(pal.grass, '#24503c', 0.6, 0));
  ctx.fillStyle = s;
  ctx.fillRect(r.x, y - 4, r.width, 18);
}
