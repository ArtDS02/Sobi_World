// Where the companions may stand (owner, 2026-12-24): only on ground the party can walk on. When a party is put down its trail is laid
// over free ground behind the leader, and a companion on a narrow way (a bridge, a ledge) keeps its body off the edge. Pure.
import { canStand, type Vec, type Walkable } from '../../../systems/character';

/** Px between two points of the laid trail. */
const STEP = 8;
const WAYS: readonly Vec[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }, { x: 0.7071, y: 0.7071 }, { x: -0.7071, y: 0.7071 }, { x: 0.7071, y: -0.7071 }, { x: -0.7071, y: -0.7071 }];
const BEHIND = { up: { x: 0, y: 1 }, down: { x: 0, y: -1 }, left: { x: 1, y: 0 }, right: { x: -1, y: 0 } } as const;

/**
 * The trail (leader first, `length` px long where there is room) that a party standing at `p` has walked: the free way that ends
 * furthest behind its back. With no room at all everyone stands at `p`.
 */
export function startTrail(p: Vec, facing: keyof typeof BEHIND, length: number, w: Walkable): Vec[] {
  const back = BEHIND[facing];
  const nodes: { at: Vec; from: number; far: number }[] = [{ at: { x: p.x, y: p.y }, from: -1, far: 0 }];
  const seen = new Set<string>(['0,0']);
  for (let i = 0; i < nodes.length; i += 1) {
    const { at, far } = nodes[i]!;
    if (far >= length) continue;
    for (const way of WAYS) {
      const next = { x: at.x + way.x * STEP, y: at.y + way.y * STEP };
      const key = `${Math.round((next.x - p.x) / STEP)},${Math.round((next.y - p.y) / STEP)}`;
      if (seen.has(key) || !canStand(next, w)) continue;
      seen.add(key);
      nodes.push({ at: next, from: i, far: far + STEP });
    }
  }
  const worth = (n: { at: Vec; far: number }) => n.far * 2 + (n.at.x - p.x) * back.x + (n.at.y - p.y) * back.y;
  let best = 0;
  nodes.forEach((n, i) => {
    if (worth(n) > worth(nodes[best]!)) best = i;
  });
  const trail: Vec[] = [];
  for (let i = best; i >= 0; i = nodes[i]!.from) trail.unshift(nodes[i]!.at);
  return trail;
}

/** Free px to the left and to the right of the feet at `p`. */
function room(p: Vec, w: Walkable): { left: number; right: number } {
  let left = p.x - w.bounds.x;
  let right = w.bounds.x + w.bounds.width - p.x;
  for (const o of w.obstacles) {
    if (o.y >= p.y + w.halfH || o.y + o.height <= p.y - w.halfH) continue;
    if (o.x >= p.x) right = Math.min(right, o.x - p.x);
    else if (o.x + o.width <= p.x) left = Math.min(left, p.x - o.x - o.width);
  }
  return { left, right };
}

/** How far (px, + = right) a body `half` px wide each side moves so that it stays off the edges; between two near edges it takes the middle. */
export function offEdge(p: Vec, half: number, w: Walkable): number {
  const { left, right } = room(p, w);
  const [lo, hi] = [half - left, right - half];
  if (lo > hi) return (right - left) / 2;
  return Math.min(Math.max(0, lo), hi);
}

/** `shift` cut down until a companion at `p` moved by it stands on free ground. */
export function standingShift(p: Vec, shift: number, w: Walkable): number {
  for (let k = 1; k > 0; k -= 0.25) if (canStand({ x: p.x + shift * k, y: p.y }, w)) return shift * k;
  return 0;
}
