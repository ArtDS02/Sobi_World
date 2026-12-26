// Small time helpers of the kit (pure): gliding from one sky to the next, and the slow far lightning.

type Mixable = object;

/** Every number (and list of numbers) of `from` moved a share `k` (0..1) of the way to `to`. */
export function easeInto<T extends Mixable>(from: T, to: T, k: number): T {
  const share = Math.min(1, Math.max(0, k));
  const step = (a: number, b: number) => (Math.abs(b - a) < 0.002 ? b : a + (b - a) * share);
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(to) as (keyof T & string)[]) {
    const [a, b] = [from[key] as unknown, to[key] as unknown];
    out[key] = Array.isArray(a) && Array.isArray(b) ? b.map((v: number, i) => step(a[i] as number, v)) : typeof a === 'number' && typeof b === 'number' ? step(a, b) : b;
  }
  return out as T;
}

const EVERY_S = 23;

/** Light of the far lightning at `t` (s), at most 0.16: a soft swell and a weaker echo, never a flash. */
export function flashAt(t: number): number {
  const turn = Math.floor(t / EVERY_S);
  const s = Math.sin(turn * 91.7 + 13.1) * 43758.5453;
  const at = t - turn * EVERY_S - (4 + 14 * (s - Math.floor(s)));
  const swell = (x: number, rise: number, fall: number) => (x < 0 ? 0 : x < rise ? x / rise : Math.exp(-(x - rise) / fall));
  return 0.16 * Math.min(1, swell(at, 0.22, 0.5) + 0.45 * swell(at - 0.9, 0.25, 0.6));
}
