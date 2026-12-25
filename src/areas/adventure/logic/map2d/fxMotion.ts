// The maths of what lives on a layered 2D map: how a creature breathes or hovers, and where a particle is at a moment.
// Pure and deterministic: everything is a function of an index or an id and the time passed in (design map2d-song-dong §B3).

/** A number in [0, 1) for a whole number and a salt. */
export function rand(i: number, salt = 0): number {
  let h = Math.imul((i | 0) + 0x9e3779b9, 0x85ebca6b) ^ Math.imul((salt | 0) + 0x632be59b, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

export const seedOf = (id: string): number => [...id].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

/** Creatures that hang in the air (by species): they hover and their shadow swells and shrinks. */
export const FLYERS: ReadonlySet<string> = new Set([
  'gale_sparrow', 'cliff_hawk', 'rune_wisp', 'tide_wraith', 'salt_gull', 'drift_jelly', 'brine_wraith', 'glass_moth',
  'insomnia_bat', 'sleepless_moth', 'blind_stormbird', 'cloud_puffer', 'floating_mantis', 'kite_ray',
]);

export const isFlyer = (art: string): boolean => FLYERS.has(art.replace(/^enemy_/, ''));

export interface Breath {
  /** Ms of one breath. */
  period: number;
  /** Height changes by ± this share. */
  amp: number;
  phase: number;
  /** 0 = stands; else the px it hovers above its feet at rest, and the px it bobs each way. */
  hover: number;
  bob: number;
}

const BIG = new Set(['subboss', 'boss', 'special']);

export function breathOf(id: string, kind: string, asleep: boolean, art: string): Breath {
  const seed = seedOf(id);
  const flies = isFlyer(art) && !asleep;
  return {
    period: asleep ? 4000 + 1000 * rand(seed, 1) : 2000 + 1200 * rand(seed, 1),
    amp: BIG.has(kind) ? 0.0125 + 0.0025 * rand(seed, 2) : 0.028 + 0.002 * rand(seed, 2),
    phase: rand(seed, 3) * Math.PI * 2,
    hover: flies ? 9 : 0,
    bob: flies ? 2 + 2 * rand(seed, 4) : 0,
  };
}

/** The creature's picture at `time`: its scale, how far up it hangs (px) and the size of its shadow. */
export function breathAt(b: Breath, time: number, still: boolean) {
  const k = still ? 0 : Math.sin((time / b.period) * Math.PI * 2 + b.phase);
  // Up on the in-breath: the two add up instead of cancelling out.
  const rise = b.hover ? b.hover + b.bob * k : 0;
  return {
    sx: 1 - b.amp * 0.4 * k,
    sy: 1 + b.amp * k,
    rise,
    shadow: b.hover ? 1 - (rise - b.hover) * 0.035 : 1 + b.amp * 0.6 * -k,
  };
}

export const wrap = (v: number, size: number): number => ((v % size) + size) % size;

/** Where particle `i` of a drifting cloud is (it wraps round a `w` x `h` field), its glow (0..1) and a slow turn. */
export function driftAt(i: number, spec: { vx: number; vy: number; sway: number; twinkle: number }, time: number, w: number, h: number) {
  const t = time / 1000;
  const speed = 0.7 + 0.6 * rand(i, 3);
  const turn = rand(i, 4) * Math.PI * 2;
  const x = wrap(rand(i, 1) * w + spec.vx * speed * t + Math.sin(t * (0.5 + rand(i, 5)) + turn) * spec.sway, w);
  const y = wrap(rand(i, 2) * h + spec.vy * speed * t + Math.cos(t * (0.4 + rand(i, 6)) + turn) * spec.sway * 0.5, h);
  const wave = 0.5 + 0.5 * Math.sin(t * (1.1 + 1.4 * rand(i, 7)) + turn);
  return { x, y, light: 1 - spec.twinkle * (1 - wave), rotation: Math.sin(t * 1.6 + turn) * 0.9 };
}

/** A life that starts over: 0..1 through particle `i`'s own loop, and which loop it is (for a new place each time). */
export function lifeAt(i: number, time: number, ms: number) {
  const t = time / (ms * (0.8 + 0.4 * rand(i, 11))) + rand(i, 12);
  const turn = Math.floor(t);
  return { k: t - turn, turn };
}

/** A particle drawn into a portal: from outside the ring, spiralling to its middle. Offsets in shares of the opening. */
export function inwardAt(i: number, time: number) {
  const { k, turn } = lifeAt(i, time, 1900);
  const angle = rand(i, turn) * Math.PI * 2 + k * 3.2;
  const r = 1.55 * (1 - k * k * 0.95) * (0.8 + 0.4 * rand(turn, i));
  return { dx: Math.cos(angle) * r, dy: Math.sin(angle) * r, alpha: Math.sin(Math.PI * k), size: 1 - 0.6 * k };
}

/** A particle rising from a spot: dx in shares of the spot's half width, up in shares of its climb. */
export function riseAt(i: number, time: number, ms = 2200) {
  const { k, turn } = lifeAt(i, time, ms);
  const dx = (rand(i, turn) * 2 - 1) * (1 - 0.3 * k) + Math.sin(k * 7 + i) * 0.15;
  return { dx, up: k, alpha: Math.sin(Math.PI * k), turn };
}

/** A source of light breathes on its own beat: a factor round 1. */
export function glowAt(i: number, kind: 'lamp' | 'crystal' | 'fire' | 'lava' | 'portal', time: number): number {
  const t = time / 1000;
  const p = rand(i, 21) * Math.PI * 2;
  if (kind === 'fire' || kind === 'lamp') {
    const amp = kind === 'fire' ? 0.2 : 0.11;
    return 1 + amp * (0.6 * Math.sin(t * (3.1 + rand(i, 22)) + p) + 0.4 * Math.sin(t * 7.3 + p * 3));
  }
  const speed = kind === 'crystal' ? 1.2 : kind === 'lava' ? 1.6 : 2.1;
  return 1 + 0.18 * Math.sin(t * speed * (0.8 + 0.4 * rand(i, 22)) + p);
}
