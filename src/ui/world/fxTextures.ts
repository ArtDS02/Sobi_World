// Shared particle shapes of the fx-polish work (white, so a tint colours them): drawn once into the texture manager, no files.
// Real shapes (a cloud puff, a four-point star, a six-arm flake...) so a particle is never just a round dot. Grey strokes inside a
// shape (leaf vein, bubble rim) multiply with the tint into a darker tone: paint first, light after.
import type * as Phaser from 'phaser';
import { mulberry32 } from '../../core/rng';

export const FX_PUFF = 'fxt_puff';
export const FX_SPARK4 = 'fxt_spark4';
export const FX_RING = 'fxt_ring';
export const FX_STREAK = 'fxt_streak';
export const FX_FLAKE = 'fxt_flake';
export const FX_DROP = 'fxt_drop';
export const FX_LEAF = 'fxt_leaf';
export const FX_BUBBLE = 'fxt_bubble';
export const FX_MOTE = 'fxt_mote';
export const FX_TEXTURE_KEYS = [FX_PUFF, FX_SPARK4, FX_RING, FX_STREAK, FX_FLAKE, FX_DROP, FX_LEAF, FX_BUBBLE, FX_MOTE] as const;

type Ctx = CanvasRenderingContext2D;

function radial(ctx: Ctx, x: number, y: number, r: number, stops: readonly [number, string][]) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, c] of stops) g.addColorStop(at, c);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A soft cloud: seven overlapping soft blobs round the centre, each with its own size, so the edge ripples. */
function puff(ctx: Ctx) {
  const rng = mulberry32(11);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + rng.next() * 0.5;
    const d = i === 0 ? 0 : 8 + rng.next() * 8;
    const r = i === 0 ? 20 : 10 + rng.next() * 8;
    radial(ctx, 32 + Math.cos(a) * d, 32 + Math.sin(a) * d * 0.8, r, [[0, 'rgba(255,255,255,0.75)'], [0.55, 'rgba(255,255,255,0.4)'], [1, 'rgba(255,255,255,0)']]);
  }
}

/** Four long points with concave sides and a bright core. */
function spark4(ctx: Ctx) {
  const c = 32;
  ctx.beginPath();
  ctx.moveTo(c, 2);
  ctx.quadraticCurveTo(c + 3, c - 3, 62, c);
  ctx.quadraticCurveTo(c + 3, c + 3, c, 62);
  ctx.quadraticCurveTo(c - 3, c + 3, 2, c);
  ctx.quadraticCurveTo(c - 3, c - 3, c, 2);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fill();
  radial(ctx, c, c, 11, [[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,0.7)'], [1, 'rgba(255,255,255,0)']]);
}

/** A thin ring with soft edges (the mid line is the brightest). */
function ring(ctx: Ctx) {
  const g = ctx.createRadialGradient(64, 64, 52, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.95)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(64, 64, 62, 0, Math.PI * 2);
  ctx.fill();
}

/** A slim lens, pointed at both ends and brightest in the middle (rain, water glints, light shafts). */
function streak(ctx: Ctx) {
  const g = ctx.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.1)');
  g.addColorStop(0.5, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0.1)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.quadraticCurveTo(32, -1, 64, 4);
  ctx.quadraticCurveTo(32, 9, 0, 4);
  ctx.fill();
}

/** Six arms, each with a pair of small side branches, and a centre dot. */
function flake(ctx: Ctx) {
  ctx.translate(16, 16);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -14);
    ctx.moveTo(0, -8);
    ctx.lineTo(-3.5, -11.5);
    ctx.moveTo(0, -8);
    ctx.lineTo(3.5, -11.5);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

/** A drop: pointed top, round belly, a bright spot (the body is a little see-through, the spot is full white). */
function drop(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(12, 2);
  ctx.bezierCurveTo(14, 10, 21, 15, 21, 22);
  ctx.arc(12, 22, 9, 0, Math.PI, false);
  ctx.bezierCurveTo(3, 15, 10, 10, 12, 2);
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,1)';
  ctx.beginPath();
  ctx.ellipse(8.5, 21, 2, 3.6, 0.3, 0, Math.PI * 2);
  ctx.fill();
}

/** A pointed leaf with a grey midrib and two pairs of veins. */
function leaf(ctx: Ctx) {
  ctx.beginPath();
  ctx.moveTo(3, 29);
  ctx.bezierCurveTo(1, 12, 14, 2, 30, 2);
  ctx.bezierCurveTo(30, 18, 20, 30, 3, 29);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,190,190,0.95)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(3, 29);
  ctx.lineTo(27, 5);
  ctx.moveTo(11, 21);
  ctx.lineTo(9, 12);
  ctx.moveTo(18, 14);
  ctx.lineTo(15, 7);
  ctx.moveTo(14, 18);
  ctx.lineTo(22, 21);
  ctx.moveTo(20, 11);
  ctx.lineTo(27, 14);
  ctx.stroke();
}

/** A bubble: faint body, a grey rim and a bright curved glint. */
function bubble(ctx: Ctx) {
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.arc(16, 16, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(205,205,205,0.9)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(16, 16, 9, Math.PI * 1.15, Math.PI * 1.6);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(21.5, 21.5, 1.5, 0, Math.PI * 2);
  ctx.fill();
}

/** A soft speck: only ever a second layer, never the main shape of an effect. */
function mote(ctx: Ctx) {
  radial(ctx, 8, 8, 8, [[0, 'rgba(255,255,255,0.9)'], [0.5, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]);
}

const SHAPES: Record<(typeof FX_TEXTURE_KEYS)[number], { w: number; h: number; draw: (ctx: Ctx) => void }> = {
  [FX_PUFF]: { w: 64, h: 64, draw: puff },
  [FX_SPARK4]: { w: 64, h: 64, draw: spark4 },
  [FX_RING]: { w: 128, h: 128, draw: ring },
  [FX_STREAK]: { w: 64, h: 8, draw: streak },
  [FX_FLAKE]: { w: 32, h: 32, draw: flake },
  [FX_DROP]: { w: 24, h: 32, draw: drop },
  [FX_LEAF]: { w: 32, h: 32, draw: leaf },
  [FX_BUBBLE]: { w: 32, h: 32, draw: bubble },
  [FX_MOTE]: { w: 16, h: 16, draw: mote },
};

/** Draws the nine shapes into the scene's texture manager (shared by every scene); safe to call again. */
export function ensureFxTextures(scene: Phaser.Scene) {
  for (const key of FX_TEXTURE_KEYS) {
    if (scene.textures.exists(key)) continue;
    const { w, h, draw } = SHAPES[key];
    const tex = scene.textures.createCanvas(key, w, h);
    if (!tex) continue;
    const ctx = tex.getContext();
    ctx.save();
    draw(ctx);
    ctx.restore();
    tex.refresh();
  }
}
