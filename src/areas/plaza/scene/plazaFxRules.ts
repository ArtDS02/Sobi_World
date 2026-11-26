// The plaza's small moving pieces as plain data (no Phaser): what each piece is (texture, tint, size, path, life) and where it
// is at a given age. The fountain's drops (falling back by gravity onto the basin, a ring where they land), the portal's stars
// swirling up, a hovered door's stars, sunlit specks over the square. PlazaParticles draws them; tests read them directly.
import type { Rng } from '../../../core/rng';
import type { EffectsScale } from '../../../systems/animation/rankAtmosphere';
import { FX_DROP, FX_MOTE, FX_RING, FX_SPARK4 } from '../../../ui/world/fxTextures';
import { PLAZA_AMBIENT } from './ambientConfig';

/** A warm speck with a slightly darker rim (drawn by plazaParticles.ts), so it still reads on the pale stone. */
export const PLAZA_MOTE = 'plaza_mote';
/** The stars of a hovered door: the shared four-point star under its own key, so they can be counted apart. */
export const PLAZA_DOOR_SPARK = 'plaza_door_spark';

export type PieceTexture = typeof FX_DROP | typeof FX_MOTE | typeof FX_RING | typeof FX_SPARK4 | typeof PLAZA_MOTE | typeof PLAZA_DOOR_SPARK;

export interface Piece {
  tex: PieceTexture;
  tint: number;
  /** Additive blend: only for things that give light. The plaza's ground is bright, so its stars are painted (normal blend). */
  add: boolean;
  /** Start point (design px), straight-line speed (px/s) and downward acceleration (px/s²). */
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  /** Longest side at birth and at death (design px). */
  size: [number, number];
  /** Height share of the width (a ring lying on water is flat). */
  squash: number;
  peakAlpha: number;
  lifeMs: number;
  /** Negative: the piece waits this long before it shows (a staggered welcome). */
  ageMs: number;
  /** A swirl round the start x: radius from / to (px), turns over the whole life, start angle (rad). */
  swirl: { from: number; to: number; turns: number; phase: number } | null;
  /** Turning speed (deg/s) and start angle (deg); a drop instead points along its path. */
  spin: number;
  angle: number;
  alongPath: boolean;
  /** Soft alpha wobble (2 Hz) — only when the effects level allows twinkling. */
  twinkle: boolean;
  /** A drop leaves a ring on the basin when its life ends. */
  ringOnEnd: boolean;
}

export interface Pose {
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
  alpha: number;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const between = (rng: Rng, r: readonly [number, number]) => lerp(r[0], r[1], rng.next());

const base = (over: Partial<Piece> & Pick<Piece, 'tex' | 'tint' | 'x' | 'y' | 'size' | 'lifeMs'>): Piece => ({
  add: false,
  vx: 0,
  vy: 0,
  gravity: 0,
  squash: 1,
  peakAlpha: 1,
  ageMs: 0,
  swirl: null,
  spin: 0,
  angle: 0,
  alongPath: false,
  twinkle: false,
  ringOnEnd: false,
  ...over,
});

/** Fade in over the first 18 % of the life, hold, fade out over the last 40 % (eased): no piece pops in or out. */
export function envelope(t: number): number {
  if (t <= 0 || t >= 1) return 0;
  if (t < 0.18) return Math.sin((t / 0.18) * (Math.PI / 2));
  if (t > 0.6) return Math.cos(((t - 0.6) / 0.4) * (Math.PI / 2));
  return 1;
}

/** Where a piece is at `ageMs` (null: not born yet or already gone). `twinkle` = the effects level allows quick twinkling. */
export function pose(p: Piece, ageMs: number, twinkle: boolean): Pose | null {
  if (ageMs < 0 || ageMs >= p.lifeMs) return null;
  const t = ageMs / p.lifeMs;
  const s = ageMs / 1000;
  let x = p.x + p.vx * s;
  const y = p.y + p.vy * s + 0.5 * p.gravity * s * s;
  if (p.swirl) {
    const r = lerp(p.swirl.from, p.swirl.to, t);
    x += Math.cos(p.swirl.phase + t * p.swirl.turns * Math.PI * 2) * r;
  }
  const angle = p.alongPath ? (Math.atan2(p.vy + p.gravity * s, p.vx) * 180) / Math.PI - 90 : p.angle + p.spin * s;
  const width = lerp(p.size[0], p.size[1], t);
  let alpha = p.peakAlpha * (p.tex === FX_RING ? 1 - t * t : envelope(t));
  if (p.twinkle && twinkle) alpha *= 0.78 + 0.22 * Math.sin(s * Math.PI * 4 + p.angle);
  return { x, y, width, height: width * p.squash, angle, alpha };
}

/** The ms a drop shot from y0 with vertical speed vy (up < 0) takes to come back down to `landY`. */
export function fallMs(y0: number, vy: number, gravity: number, landY: number): number {
  const d = vy * vy + 2 * gravity * (landY - y0);
  return d <= 0 ? 0 : ((-vy + Math.sqrt(d)) / gravity) * 1000;
}

/** One drop of the fountain from its spout; its life ends where it lands on the basin. */
export function fountainDrop(rng: Rng, spout: { x: number; y: number }, basinY: number, basinHalf: number): Piece {
  const F = PLAZA_AMBIENT.fountain;
  const side = rng.next() < 0.5 ? -1 : 1;
  const a = ((-90 + side * (F.minTiltDeg + rng.next() * (F.spreadDeg - F.minTiltDeg))) * Math.PI) / 180;
  const speed = between(rng, F.speed);
  let vx = Math.cos(a) * speed;
  const vy = Math.sin(a) * speed;
  const lifeMs = fallMs(spout.y, vy, F.gravity, basinY);
  // Keep the landing inside the basin.
  const reach = (vx * lifeMs) / 1000;
  if (Math.abs(reach) > basinHalf) vx *= basinHalf / Math.abs(reach);
  const h = between(rng, F.size);
  return base({ tex: FX_DROP, tint: F.color, x: spout.x, y: spout.y, vx, vy, gravity: F.gravity, size: [h, h * 0.85], peakAlpha: 1, lifeMs, alongPath: true, ringOnEnd: true });
}

/** The small flat ring a drop leaves where it lands. */
export function splashRing(at: { x: number; y: number }, rim = false): Piece {
  const { ring: R, rim: L } = PLAZA_AMBIENT.fountain;
  const k = rim ? L.scale : 1;
  return base({ tex: FX_RING, tint: rim ? L.color : R.color, x: at.x, y: at.y, size: [R.size[0] * k, R.size[1] * k], squash: R.squash, peakAlpha: rim ? L.alpha : R.alpha, lifeMs: R.lifeMs });
}

/** A star swirling up round the gate's opening (or, every few, a soft speck beside them). */
export function portalSpark(rng: Rng, gate: Box, n: number): Piece {
  const P = PLAZA_AMBIENT.portal;
  const x = gate.x + gate.width / 2;
  const y = gate.y + gate.height * (0.5 + rng.next() * 0.35);
  const lifeMs = between(rng, P.sparkleLifeMs);
  const vy = -between(rng, P.rise) / (lifeMs / 1000);
  const swirl = { from: gate.width * P.swirl.from * (0.8 + rng.next() * 0.4), to: gate.width * P.swirl.to, turns: P.swirl.turns * (rng.next() < 0.5 ? -1 : 1), phase: rng.next() * Math.PI * 2 };
  if (n % P.moteEvery === P.moteEvery - 1) {
    return base({ tex: FX_MOTE, tint: P.moteColor, x, y, vy, size: [7, 4], peakAlpha: 0.55, lifeMs, swirl });
  }
  const size = between(rng, P.sparkleSize);
  return base({ tex: FX_SPARK4, tint: P.sparkleColor, x, y, vy, size: [size, size * 0.7], peakAlpha: 0.95, lifeMs, swirl, spin: (rng.next() - 0.5) * 60, angle: rng.next() * 45, twinkle: true });
}

/** A warm star rising from a hovered door's art; `delayMs` staggers the welcome. */
export function doorSpark(rng: Rng, door: Box, delayMs = 0): Piece {
  const H = PLAZA_AMBIENT.hover;
  const x = door.x + door.width * (0.15 + rng.next() * 0.7);
  const y = door.y + door.height * (0.35 + rng.next() * 0.5);
  const lifeMs = between(rng, H.lifeMs);
  const vy = -between(rng, H.rise) / (lifeMs / 1000);
  const size = between(rng, H.size);
  return base({ tex: PLAZA_DOOR_SPARK, tint: H.color, x, y, vy, size: [size, size * 0.6], peakAlpha: 0.95, lifeMs, ageMs: -delayMs, swirl: { from: 14, to: 4, turns: 0.6 * (rng.next() < 0.5 ? -1 : 1), phase: rng.next() * Math.PI * 2 }, spin: (rng.next() - 0.5) * 70, angle: rng.next() * 45, twinkle: true });
}

/** A sunlit speck drifting over the square; every few, a small glint instead. */
export function dustSpeck(rng: Rng, area: Box, n: number): Piece {
  const D = PLAZA_AMBIENT.dust;
  const x = area.x + rng.next() * area.width;
  const y = area.y + rng.next() * area.height;
  const lifeMs = between(rng, D.lifeMs);
  const vx = (rng.next() - 0.5) * 12;
  const vy = -3 - rng.next() * 6;
  if (n % D.sparkEvery === D.sparkEvery - 1) {
    const size = between(rng, D.sparkSize);
    return base({ tex: FX_SPARK4, tint: D.sparkColor, x, y, vx, vy, size: [size * 0.7, size], peakAlpha: 0.92, lifeMs, spin: 12, angle: rng.next() * 45, twinkle: true });
  }
  const size = between(rng, D.moteSize);
  return base({ tex: PLAZA_MOTE, tint: D.color, x, y, vx, vy, size: [size, size * 1.15], peakAlpha: D.moteAlpha, lifeMs, swirl: { from: 6, to: 10, turns: 0.4, phase: rng.next() * Math.PI * 2 } });
}

/** The ms between two pieces of an emitter at this effects level (light: half as many alive; off: none, Infinity). */
export const spawnEvery = (fullMs: number, scale: Pick<EffectsScale, 'particles'>): number => (scale.particles > 0 ? fullMs / scale.particles : Infinity);

/** How many of a welcome of `n` pieces show at this effects level. */
export const scaled = (n: number, scale: Pick<EffectsScale, 'particles'>): number => Math.round(n * scale.particles);

/** A slow breath 0..1 of period `periodMs` (0.5 when still). */
export const breath = (timeMs: number, periodMs: number, phase = 0): number => 0.5 + 0.5 * Math.sin((timeMs / periodMs) * Math.PI * 2 + phase);

/** Cloud of index `i`: its depth band (0 far, 1 mid, 2 near) and that band's look. */
export function cloudLook(i: number) {
  const C = PLAZA_AMBIENT.clouds;
  const layer = C.layer[i % C.layer.length]!;
  return { layer, ...C.layers[layer]! };
}
