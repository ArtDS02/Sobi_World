// How the fish of the Aquarium share the water (pure, presentation only): they keep a body's room between them instead of piling up,
// swim in three depths (far ones smaller, paler and behind), fish of one kind follow the first of them as a loose school, and a new
// goal is picked where nobody is heading. The scene feeds the results to the swimmers (fishSwim.ts).
import type { Rng } from '../../../core/rng';

export interface Spot {
  x: number;
  y: number;
}

export interface SchoolBody extends Spot {
  /** Half the drawn width and height. */
  rx: number;
  ry: number;
  lane: number;
}

/** The three depths, far first: size, tint (what is far takes the colour of the water), draw order. */
export const LANES = [
  { size: 0.8, tint: 0xc4e2ee, depth: 0 },
  { size: 0.93, tint: 0xe6f4f8, depth: 2 },
  { size: 1.06, tint: 0xffffff, depth: 4 },
] as const;

/** Which depth fish number `i` swims in: neighbours in the list never share one. */
export const laneOf = (i: number): number => [2, 0, 1, 2, 1, 0][i % 6]!;

/** How far two bodies keep apart, as a share of their half sizes added up; fish in other depths may pass behind each other. */
const ROOM = { same: 1.25, other: 0.98 } as const;

/** The push away from the neighbours for every fish, each at most 1 long. */
export function spread(bodies: readonly SchoolBody[], shy: readonly { x: number; y: number; rx: number; ry: number }[] = []): Spot[] {
  const out: Spot[] = bodies.map(() => ({ x: 0, y: 0 }));
  for (let i = 0; i < bodies.length; i += 1) {
    const a = bodies[i]!;
    for (let j = i + 1; j < bodies.length; j += 1) {
      const b = bodies[j]!;
      const room = a.lane === b.lane ? ROOM.same : ROOM.other;
      let dx = (a.x - b.x) / ((a.rx + b.rx) * room);
      const dy = (a.y - b.y) / ((a.ry + b.ry) * room);
      const d = Math.hypot(dx, dy);
      if (d >= 1) continue;
      if (d < 0.01) dx = 0.01 * (i % 2 ? 1 : -1);
      const len = Math.max(0.01, Math.hypot(dx, dy));
      const k = (1 - d) * (1 - d) * 1.6 + (1 - d) * 0.5;
      // Up or down is the short way round a fish: that is how they pass.
      const push = { x: (dx / len) * k * 0.7, y: (dy / len) * k };
      out[i]!.x += push.x;
      out[i]!.y += push.y;
      out[j]!.x -= push.x;
      out[j]!.y -= push.y;
    }
    for (const s of shy) {
      const dx = (a.x - s.x) / (s.rx + a.rx * 0.6);
      const dy = (a.y - s.y) / (s.ry + a.ry * 0.6);
      const d = Math.hypot(dx, dy);
      if (d >= 1) continue;
      const len = Math.max(0.01, d);
      out[i]!.x += (dx / len) * (1 - d) * 3;
      out[i]!.y += (dy / len) * (1 - d) * 3;
    }
  }
  return out.map((p) => {
    const len = Math.hypot(p.x, p.y);
    return len > 1 ? { x: p.x / len, y: p.y / len } : p;
  });
}

/** Of a few goals the one farthest from where the others are heading, and never inside a place to keep out of. */
export function roomiest(rng: Rng, make: () => Spot, taken: readonly Spot[], shy: readonly { x: number; y: number; rx: number; ry: number }[] = [], tries = 5): Spot {
  let best = make();
  let bestScore = -Infinity;
  for (let i = 0; i < tries; i += 1) {
    const at = i === 0 ? best : make();
    let score = 1e6;
    for (const o of taken) score = Math.min(score, Math.hypot((at.x - o.x) * 0.7, (at.y - o.y) * 1.3));
    if (shy.some((s) => Math.hypot((at.x - s.x) / (s.rx + 60), (at.y - s.y) / (s.ry + 40)) < 1)) score = -1;
    score += rng.next() * 30;
    if (score > bestScore) {
      best = at;
      bestScore = score;
    }
  }
  return best;
}

/** Who follows whom: from the second fish of a kind on, the first well one leads. Index → index of the leader, or -1. */
export function leaders(kinds: readonly { species: string; calm: boolean }[]): number[] {
  const first = new Map<string, number>();
  return kinds.map((k, i) => {
    if (!k.calm) return -1;
    const lead = first.get(k.species);
    if (lead === undefined) {
      first.set(k.species, i);
      return -1;
    }
    return lead;
  });
}

/** Where follower number `n` (1..) swims beside its leader: a loose wedge behind it. */
export function schoolSlot(n: number, rx: number, ry: number): Spot {
  const side = n % 2 === 0 ? 1 : -1;
  const row = Math.ceil(n / 2);
  return { x: -row * rx * 2.3, y: side * row * ry * 1.9 };
}
