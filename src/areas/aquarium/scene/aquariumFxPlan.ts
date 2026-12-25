// The Aquarium's care / weather effects as plain numbers (fx-polish U5), so the look is planned once and tested without Phaser:
// - a ripple is 2-3 flat rings from one spot, 120 ms apart; each spreads out, thins and fades, so the outer ones are the faintest;
// - a pellet hitting the water throws up three droplets that arc out and fall back;
// - at night the moon's light lies on the water as a column of short shimmering streaks under the surface.
// The clock (FxClock) runs the pieces on the scene's frame delta, never on the wall time (Phaser tweens use Date.now, so a
// stepped frame loop would not draw the same frames). Pure: no Phaser, no DOM, the rng is passed in.
import type { Rng } from '../../../core/rng';
import type { EffectsScale } from '../../../systems/animation/rankAtmosphere';

export const RIPPLE = {
  /** Gap between the rings of one ripple. */
  gapMs: 120,
  lifeMs: 820,
  /** Width of a ring when it appears, as a share of its full width. */
  startScale: 0.26,
} as const;

export interface RingPlan {
  delayMs: number;
  lifeMs: number;
  /** Full width on screen (design px). */
  widthPx: number;
  alpha: number;
}

/** How many of `n` designed pieces show at this level (off 0, light about half, never 0 while the level shows any). */
export const levelCount = (n: number, scale: EffectsScale): number => (scale.particles <= 0 || n <= 0 ? 0 : Math.max(1, Math.round(n * scale.particles)));

/** The rings of a ripple `px` wide: three for a wide one, two for a small one (rain, a nibble); fewer at a lower level. */
export function rippleRings(px: number, scale: EffectsScale): RingPlan[] {
  const n = levelCount(px >= 60 ? 3 : 2, scale);
  const rings: RingPlan[] = [];
  for (let i = 0; i < n; i++) rings.push({ delayMs: i * RIPPLE.gapMs, lifeMs: RIPPLE.lifeMs - i * 90, widthPx: px * (1 - i * 0.2), alpha: 0.95 - i * 0.1 });
  return rings;
}

/** A ring `ms` after its own start: its width now and its alpha; null before it starts or once it is gone. */
export function ringPose(r: RingPlan, ms: number): { widthPx: number; alpha: number } | null {
  if (ms < 0 || ms > r.lifeMs) return null;
  const u = ms / r.lifeMs;
  const grow = 1 - (1 - u) ** 3;
  return { widthPx: r.widthPx * (RIPPLE.startScale + (1 - RIPPLE.startScale) * grow), alpha: r.alpha * Math.min(1, ms / 60) * (1 - u) ** 0.9 };
}

export interface DropPlan {
  delayMs: number;
  lifeMs: number;
  sizePx: number;
  vx: number;
  vy: number;
}
export const DROP_GRAVITY = 1100;

/** The droplets a pellet throws up where it hits the water: to both sides, up, a little apart in time. */
export function splashDrops(rng: Rng, scale: EffectsScale): DropPlan[] {
  const n = levelCount(3, scale);
  const out: DropPlan[] = [];
  for (let i = 0; i < n; i++) {
    const side = i === 0 ? (rng.next() < 0.5 ? -0.25 : 0.25) : i % 2 === 0 ? 1 : -1;
    out.push({ delayMs: i * 25, lifeMs: 380 + rng.next() * 120, sizePx: 14 + rng.next() * 5, vx: side * (55 + rng.next() * 70), vy: -(190 + rng.next() * 90) });
  }
  return out;
}

/** A droplet `ms` after its start: offset from the splash, the angle of its head along its path, its alpha. */
export function dropPose(d: DropPlan, ms: number): { x: number; y: number; angle: number; alpha: number } | null {
  if (ms < 0 || ms > d.lifeMs) return null;
  const t = ms / 1000;
  const vy = d.vy + DROP_GRAVITY * t;
  const u = ms / d.lifeMs;
  // The drop texture points up: turn it so its round head leads.
  const angle = (Math.atan2(vy, d.vx) * 180) / Math.PI - 90;
  return { x: d.vx * t, y: d.vy * t + 0.5 * DROP_GRAVITY * t * t, angle, alpha: u < 0.7 ? 1 : (1 - u) / 0.3 };
}

export interface BubblePlan {
  /** 'big': a bubble with a rim and a glint; 'fizz': a small speck of foam. */
  kind: 'big' | 'fizz';
  delayMs: number;
  x: number;
  y: number;
  sizePx: number;
  /** Rise speed, design px / s. */
  speed: number;
  swayPx: number;
  swayHz: number;
  phase: number;
}

/** The bubbles of a water change around the pour at `x`: big ones and twice as many small fizz, rising from `top`-`bottom`. */
export function pourBubbles(rng: Rng, scale: EffectsScale, designed: number, x: number, top: number, bottom: number, windowMs: number): BubblePlan[] {
  const big = levelCount(Math.round(designed * 0.4), scale);
  const fizz = levelCount(designed - Math.round(designed * 0.4), scale);
  const out: BubblePlan[] = [];
  for (let i = 0; i < big + fizz; i++) {
    const kind = i < big ? 'big' : 'fizz';
    const slot = kind === 'big' ? (i + rng.next()) / big : (i - big + rng.next()) / fizz;
    out.push({
      kind,
      delayMs: Math.round(80 + slot * windowMs),
      x: x + (rng.next() * 2 - 1) * (kind === 'big' ? 60 : 85),
      y: top + rng.next() * (bottom - top),
      sizePx: kind === 'big' ? 28 + rng.next() * 14 : 8 + rng.next() * 5,
      speed: kind === 'big' ? 120 + rng.next() * 70 : 160 + rng.next() * 90,
      swayPx: kind === 'big' ? 8 + rng.next() * 8 : 3 + rng.next() * 4,
      swayHz: 1.2 + rng.next() * 1.2,
      phase: rng.next() * Math.PI * 2,
    });
  }
  return out;
}

export interface MoonStreak {
  /** Offset of the streak's centre from the column's top (the surface). */
  dx: number;
  dy: number;
  lengthPx: number;
  alpha: number;
  /** Shimmer: the streak slides side to side and breathes at its own pace. */
  hz: number;
  phase: number;
}

/** The moon's light on the water: short streaks stacked down from the surface, shorter and fainter the deeper they lie. */
export function moonColumn(rng: Rng, scale: EffectsScale, n = 8): MoonStreak[] {
  const count = levelCount(n, scale);
  const out: MoonStreak[] = [];
  for (let i = 0; i < count; i++) {
    const k = count > 1 ? i / (count - 1) : 0;
    // The top half lies on the far water above the surface line (wider towards the viewer); the rest sinks under it, fading.
    const above = k < 0.5;
    const dy = above ? -44 + k * 2 * 38 : 10 + (k - 0.5) * 2 * 80;
    const lengthPx = (above ? 60 + k * 2 * 70 : 130 - (k - 0.5) * 2 * 70) * (0.85 + rng.next() * 0.3);
    out.push({ dx: (rng.next() * 2 - 1) * (6 + 18 * k), dy, lengthPx, alpha: above ? 0.9 : 0.85 - (k - 0.5) * 0.9, hz: 0.25 + rng.next() * 0.3, phase: rng.next() * Math.PI * 2 });
  }
  return out;
}

/** A twinkle that lights up once per period (≤ 1 per `1 / hz` s): 0 most of the time, a soft rise and fall to 1. */
export function twinkle(tSec: number, hz: number, phase: number): number {
  const p = (tSec * hz + phase / (Math.PI * 2)) % 1;
  return p < 0.3 ? Math.sin((p / 0.3) * Math.PI) : 0;
}

interface Run {
  ms: number;
  lifeMs: number;
  frame: (ms: number) => void;
  done: () => void;
}

/** Runs pieces on the frame delta: each gets its elapsed ms (after its delay) every frame, then `done` once it is over. */
export class FxClock {
  private runs: Run[] = [];

  /** `frame(ms)` is called each frame from `delayMs` on, for `lifeMs`; `done` after. */
  add(delayMs: number, lifeMs: number, frame: (ms: number) => void, done: () => void = () => {}) {
    this.runs.push({ ms: -delayMs, lifeMs, frame, done });
    if (delayMs <= 0) frame(0);
  }

  update(delta: number) {
    const step = Math.min(Math.max(delta, 0), 100);
    const runs = this.runs;
    // Pieces added by a `frame` / `done` during this frame land in the fresh list and start next frame.
    this.runs = [];
    const live: Run[] = [];
    for (const r of runs) {
      r.ms += step;
      if (r.ms > r.lifeMs) {
        r.done();
        continue;
      }
      if (r.ms >= 0) r.frame(r.ms);
      live.push(r);
    }
    this.runs = live.concat(this.runs);
  }

  /** Ends everything at once (another place, the scene asleep). */
  clear() {
    const runs = this.runs;
    this.runs = [];
    for (const r of runs) r.done();
  }

  get size(): number {
    return this.runs.length;
  }
}
