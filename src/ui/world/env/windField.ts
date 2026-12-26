// The one wind of a scene (pure). Plants, leaves, rain, snow and mist all read it, so a gust is seen as things leaning together,
// never as a drawn streak (docs/maps/MAP_2D_LESSONS.md). A gust is a slow wave crossing the picture from left to right.

/** Calm air 0, a strong gust 1. */
export interface Wind {
  /** Strength at a place (design px) now. */
  at(x: number, y: number): number;
  /** Strength in the middle of the view now. */
  readonly now: number;
  /** How far the wind has carried a light thing sideways since the start (design px at pace 1). */
  readonly drift: number;
}

const TAU = Math.PI * 2;
/** Design px a gust front crosses in a second, and the px between two fronts' noise knots. */
const FRONT_PX = 260;
const KNOT_PX = 1150;

const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const smooth = (t: number) => t * t * (3 - 2 * t);
const noise = (x: number): number => {
  const i = Math.floor(x);
  return hash(i) + (hash(i + 1) - hash(i)) * smooth(x - i);
};

/** Strength 0..1 at a place and time (s): a soft base breath and rarer, stronger gusts on top. `force` lifts both. */
export function windAt(x: number, y: number, t: number, force = 0): number {
  const front = (x + y * 0.35 - t * FRONT_PX) / KNOT_PX;
  const breath = 0.16 + 0.1 * Math.sin((t / 5.3) * TAU + x * 0.002);
  const swell = noise(front) * 0.65 + noise(front * 2.7 + 40) * 0.35;
  const gust = smooth(Math.min(1, Math.max(0, (swell - 0.42) / 0.36)));
  return Math.min(1, breath + gust * 0.62 + force * (0.18 + 0.2 * gust));
}

export class WindField implements Wind {
  private t = 0;
  private lift = 0;
  now = 0;
  drift = 0;

  /** Where the middle of the view is (design px). */
  constructor(private readonly midX: number, private readonly midY: number) {
    this.now = windAt(midX, midY, 0);
  }

  /** `force` 0..1: a windier day (rain, autumn). */
  step(dtMs: number, force: number) {
    const dt = Math.min(dtMs, 100) / 1000;
    this.t += dt;
    this.lift += (force - this.lift) * Math.min(1, dt);
    this.now = windAt(this.midX, this.midY, this.t, this.lift);
    this.drift += (12 + 120 * this.now) * dt;
  }

  at(x: number, y: number): number {
    return windAt(x, y, this.t, this.lift);
  }

  /** Seconds the wind has blown (its clock stands still with reduced motion). */
  get time(): number {
    return this.t;
  }
}

/** Sideways lean of a plant's top, as a share of its height: it bends with the wind and springs round that bend. `phase` differs per plant. */
export function swayLean(wind: number, t: number, phase: number, supple: number): number {
  const spring = Math.sin(t * (1.5 + 0.5 * hash(phase * 9.1)) + phase * TAU) * 0.55 + Math.sin(t * 3.1 + phase * 17) * 0.2;
  return supple * (wind * 0.062 + spring * (0.008 + wind * 0.03));
}
