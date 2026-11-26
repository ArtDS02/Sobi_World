// Depth and wind of the seasonal FX (fx-polish U1), pure: every ambient particle sits in one of three
// depth bands (far / mid / near) that scale its size, speed and opacity and tint the far ones towards
// the sky, and a gust track pushes the wind-driven ones sideways, the near band first.
import type { Rng } from '../../../../core/rng';

/** 0 far, 1 mid, 2 near. */
export type Depth = 0 | 1 | 2;

export const DEPTH_VIEW = {
  /** Share of the particles in each band (far, mid, near). */
  share: [0.5, 0.35, 0.15],
  /** Far : near size 1 : 1.67 (the far band still reads as a petal / leaf, not a dot). */
  size: [0.6, 0.8, 1],
  speed: [0.5, 0.75, 1],
  alpha: [0.8, 0.9, 1],
  /** The far band leans this much towards the sky colour. */
  farSkyMix: 0.12,
  sky: 0xbfd9ee,
} as const;

export const GUST_VIEW = {
  everyMs: [6000, 10000] as const,
  durMs: 1200,
  /** Delay of each band behind the near one (far, mid, near): the near band leads by 150–300 ms. */
  delayMs: [300, 150, 0] as const,
  /** Sideways push (design px) per band: every band moves at least 80 px within its own 1.2 s. */
  pushPx: [110, 140, 175] as const,
} as const;

/** The band for a unit random number: 50 / 35 / 15 %. */
export function pickDepth(r: number): Depth {
  const [a, b] = DEPTH_VIEW.share;
  return r < a ? 0 : r < a + b ? 1 : 2;
}

/** Mix of two 0xRRGGBB colours, `k` of `b`. */
export function mixRgb(a: number, b: number, k: number): number {
  const ch = (shift: number) => Math.round(((a >> shift) & 255) * (1 - k) + ((b >> shift) & 255) * k);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

export const smoothstep = (x: number): number => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

/** Wind gusts: one every 6–10 s, 1.2 s long; `offset` is the cumulative sideways shift of a band. */
export class GustTrack {
  private next: number | null = null;
  private forced = false;
  private readonly active: number[] = [];
  private readonly base: [number, number, number] = [0, 0, 0];
  /** How many gusts have begun so far (the layer spawns wind streaks when it grows). */
  started = 0;

  constructor(private readonly rng: Rng) {}

  private wait(): number {
    const [lo, hi] = GUST_VIEW.everyMs;
    return lo + (hi - lo) * this.rng.next();
  }

  /** Dev / capture: the next `offset` call starts a gust at once. */
  force() {
    this.forced = true;
  }

  offset(depth: Depth, now: number): number {
    if (this.forced) {
      this.forced = false;
      this.next = now;
    }
    if (this.next === null) this.next = now + this.wait();
    while (this.next <= now) {
      this.active.push(this.next);
      this.started += 1;
      this.next += this.wait();
    }
    const done = GUST_VIEW.durMs + GUST_VIEW.delayMs[0];
    for (let i = this.active.length - 1; i >= 0; i--) {
      if (now - this.active[i]! <= done) continue;
      for (const d of [0, 1, 2] as const) this.base[d] += GUST_VIEW.pushPx[d];
      this.active.splice(i, 1);
    }
    let sum = this.base[depth];
    for (const s of this.active) sum += GUST_VIEW.pushPx[depth] * smoothstep((now - s - GUST_VIEW.delayMs[depth]) / GUST_VIEW.durMs);
    return sum;
  }

  /** Wind strength 0..1 of a band now (the speed of its push against the peak); call after `offset` for the same time. */
  wind(depth: Depth, now: number): number {
    let w = 0;
    for (const s of this.active) {
      const u = (now - s - GUST_VIEW.delayMs[depth]) / GUST_VIEW.durMs;
      if (u > 0 && u < 1) w += 4 * u * (1 - u);
    }
    return Math.min(1, w);
  }
}
