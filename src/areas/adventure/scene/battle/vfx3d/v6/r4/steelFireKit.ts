// Small pieces the R4 rebuilds of v6_126 "Chém Thép" and v6_005 "Thảm Lửa Cuộn" share that are not in the part kits: bits of metal
// (or coal) that fall, hit the ground, hop once and lie there, and a slot allocator for particle sets. Pure functions of time.
import * as THREE from 'three';
import type { Frame } from '../../atlas';
import { smooth } from '../../effectParts';
import { h, mix3, type Rgb } from '../../fxKit';
import type { Quads } from '../../quads';

export interface BounceOpts {
  /** Seconds since they were thrown (before 0 nothing shows). */
  sec: number;
  at: THREE.Vector3;
  /** Outward and upward speed (world units / s); each piece takes 40–100 % of them. */
  speed: number;
  up: number;
  size: number;
  color: Rgb;
  to: Rgb;
  frame: Frame;
  /** Seconds a piece lies on the ground before it is gone (it fades over the last third). */
  rest: number;
  /** Direction the throw leans to (x), −1..1. */
  lean?: number;
}

const G = 14;
/** Pieces thrown from `at`: they fly, land, hop once (a third of their landing speed), lie still and fade. */
export function bounce(q: Quads, from: number, count: number, seed: number, o: BounceOpts) {
  for (let k = 0; k < count; k++) {
    const i = from + k;
    const t = o.sec - h(k, 0, seed) * 0.03;
    if (t <= 0) {
      q.hide(i);
      continue;
    }
    const a = h(k, 1, seed) * 6.2832;
    const vh = o.speed * (0.4 + 0.6 * h(k, 2, seed));
    const vx = Math.cos(a) * vh + (o.lean ?? 0) * o.speed * 0.5;
    const vz = Math.sin(a) * vh * 0.45;
    const vy = o.up * (0.4 + 0.6 * h(k, 3, seed));
    const y0 = Math.max(0.05, o.at.y);
    // First flight until it lands, then one hop with a third of the landing speed, then it lies there.
    const t1 = (vy + Math.sqrt(vy * vy + 2 * G * y0)) / G;
    const v2 = (G * t1 - vy) * 0.32;
    const t2 = (2 * v2) / G;
    let y: number;
    let run: number;
    if (t < t1) {
      y = y0 + vy * t - 0.5 * G * t * t;
      run = t;
    } else if (t < t1 + t2) {
      const s = t - t1;
      y = v2 * s - 0.5 * G * s * s;
      run = t1 + s * 0.35;
    } else {
      y = 0;
      run = t1 + t2 * 0.35;
    }
    const end = t1 + t2 + o.rest;
    if (t >= end) {
      q.hide(i);
      continue;
    }
    const c = mix3(o.color, o.to, Math.min(1, t / (t1 + t2 + 0.05)));
    const spin = t < t1 + t2 ? t * (h(k, 4, seed) - 0.5) * 22 : (t1 + t2) * (h(k, 4, seed) - 0.5) * 22;
    q.put(i, o.at.x + vx * run, Math.max(0.03, y + 0.03), o.at.z + vz * run, o.size * (0.6 + 0.7 * h(k, 5, seed)), c[0], c[1], c[2], 1 - smooth(end - o.rest / 3, end, t));
    q.look(i, o.frame, spin + h(k, 6, seed) * 6.28);
  }
}

/** Hands out consecutive ranges of a particle set: `take(n)` returns the first index of the next `n`. */
export function slots() {
  let next = 0;
  return {
    take(n: number) {
      const at = next;
      next += n;
      return at;
    },
    get used() {
      return next;
    },
  };
}

/**
 * Small ground shadows under the pieces of `bounce` with the same `seed` and options: each sits on the ground under its piece,
 * smaller and fainter the higher the piece is, so a hop reads as a hop. Painted, frame `soft`, flattened.
 */
export function bounceShadows(q: Quads, from: number, count: number, seed: number, o: BounceOpts, frame: Frame) {
  for (let k = 0; k < count; k++) {
    const i = from + k;
    const t = o.sec - h(k, 0, seed) * 0.03;
    if (t <= 0) {
      q.hide(i);
      continue;
    }
    const a = h(k, 1, seed) * 6.2832;
    const vh = o.speed * (0.4 + 0.6 * h(k, 2, seed));
    const vx = Math.cos(a) * vh + (o.lean ?? 0) * o.speed * 0.5;
    const vz = Math.sin(a) * vh * 0.45;
    const vy = o.up * (0.4 + 0.6 * h(k, 3, seed));
    const y0 = Math.max(0.05, o.at.y);
    const t1 = (vy + Math.sqrt(vy * vy + 2 * G * y0)) / G;
    const v2 = (G * t1 - vy) * 0.32;
    const t2 = (2 * v2) / G;
    let y: number;
    let run: number;
    if (t < t1) {
      y = y0 + vy * t - 0.5 * G * t * t;
      run = t;
    } else if (t < t1 + t2) {
      const s = t - t1;
      y = v2 * s - 0.5 * G * s * s;
      run = t1 + s * 0.35;
    } else {
      y = 0;
      run = t1 + t2 * 0.35;
    }
    const end = t1 + t2 + o.rest;
    if (t >= end) {
      q.hide(i);
      continue;
    }
    const near = 1 - Math.min(1, Math.max(0, y) / Math.max(0.1, y0));
    const size = o.size * (0.6 + 0.7 * h(k, 5, seed)) * (0.7 + 0.6 * near);
    q.put(i, o.at.x + vx * run, 0.012, o.at.z + vz * run - 0.02, size * 1.3, 0.08, 0.1, 0.08, (0.15 + 0.35 * near) * (1 - smooth(end - o.rest / 3, end, t)));
    q.look(i, frame, 0, 0.35);
  }
}
