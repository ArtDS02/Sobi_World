// Code-drawn shapes of the farm feedback bursts (fx-polish U3): broken feed bits, each an uneven angular shard painted in two tones
// (a warm grain body, a darker shaded side and a light rim on the top edges), so a crumb reads as food, not a round bead.
import type * as Phaser from 'phaser';
import { mulberry32 } from '../../../../core/rng';

export const FX_CRUMB_KEYS = ['fxt_crumb_0', 'fxt_crumb_1', 'fxt_crumb_2'] as const;

const SIZE = 32;
const BODY = ['#d9a650', '#c98f3c', '#e3b765'] as const;
const SHADE = 'rgba(122,72,24,0.55)';
const RIM = 'rgba(255,240,196,0.95)';

/** One shard: 5-7 corners at uneven radii round the centre; shade on the lower half, a light rim on the upper edges. */
function shard(ctx: CanvasRenderingContext2D, seed: number, body: string) {
  const rng = mulberry32(seed);
  const n = 5 + Math.floor(rng.next() * 3);
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (rng.next() - 0.5) * 0.7;
    const r = 8 + rng.next() * 6.5;
    pts.push([SIZE / 2 + Math.cos(a) * r, SIZE / 2 + Math.sin(a) * r * 0.8]);
  }
  const path = () => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };
  path();
  ctx.fillStyle = body;
  ctx.fill();
  // Shaded lower half (clip to the shard).
  ctx.save();
  path();
  ctx.clip();
  ctx.fillStyle = SHADE;
  ctx.fillRect(0, SIZE / 2 + 1, SIZE, SIZE);
  // A few grain specks.
  ctx.fillStyle = 'rgba(140,86,30,0.6)';
  for (let i = 0; i < 3; i++) ctx.fillRect(10 + rng.next() * 12, 10 + rng.next() * 10, 2, 2);
  ctx.restore();
  // Dark outline, then the light rim on the edges that face up.
  path();
  ctx.strokeStyle = 'rgba(96,56,18,0.9)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = RIM;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i]!;
    const [x2, y2] = pts[(i + 1) % n]!;
    if (y1 < SIZE / 2 && y2 < SIZE / 2 + 1) {
      ctx.moveTo(x1 + (x2 - x1) * 0.15, y1 + (y2 - y1) * 0.15 + 1);
      ctx.lineTo(x1 + (x2 - x1) * 0.85, y1 + (y2 - y1) * 0.85 + 1);
    }
  }
  ctx.stroke();
}

/** Draws the crumb shards into the texture manager once; safe to call again. */
export function ensureBurstTextures(scene: Phaser.Scene) {
  FX_CRUMB_KEYS.forEach((key, i) => {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, SIZE, SIZE);
    if (!tex) return;
    const ctx = tex.getContext();
    ctx.save();
    shard(ctx, 31 + i * 17, BODY[i]!);
    ctx.restore();
    tex.refresh();
  });
}
