// Helpers of the R4 v6_005 "Thảm Lửa Cuộn" rebuild: a guard that keeps the carpet's fire off the struck units' bodies (on screen,
// not only on the ground: the 3D layer draws over the units, so fire behind a unit hides it as much as fire in front), and thin
// rising wisps of pale smoke. Pure functions of time.
import * as THREE from 'three';
import { F } from '../../atlas';
import { smooth } from '../../effectParts';
import { h, mix3, pulse, type Rgb } from '../../fxKit';
import type { Quads } from '../../quads';

/**
 * The stage camera looks down at about 33°: a ground point `d` world units behind a unit shows `SLOPE × d` (in units of world
 * height) above that unit's feet on screen.
 */
const SLOPE = 0.65;

export interface FoeGuard {
  /** Highest world y fire standing on the ground point (x, z) may reach at `ms` (Infinity: it hides no unit). */
  room(x: number, z: number, ms: number): number;
  /** Moves a ground point standing over a unit's body (on screen) out to that unit's sides; `k` picks a side when dead centre. */
  aside(p: THREE.Vector3, k: number): THREE.Vector3;
}

/**
 * `hitAt(i)` is the ms the edge washes over unit `i`. Outside ±120 ms of it fire over the body stays under a quarter of its height;
 * round the hit it sinks, then swells once to half (never more, so at least half the body shows on every frame).
 */
export function foeGuard(foes: readonly THREE.Vector3[], hitAt: (i: number) => number, T: number): FoeGuard {
  return {
    room(x, z, ms) {
      let cap = Infinity;
      for (let i = 0; i < foes.length; i++) {
        const f = foes[i]!;
        const ax = Math.abs(x - f.x);
        const foot = SLOPE * (f.z - z);
        if (ax > 0.75 * T || foot > 1.05 * T) continue;
        const fa = ms - hitAt(i);
        const win = 1 - smooth(70, 120, Math.abs(fa));
        const dip = smooth(-40, 0, fa) * (1 - smooth(20, 50, fa));
        const top = T * (0.24 - 0.1 * win * dip + 0.26 * win * pulse(fa, 30, 40, 80));
        cap = Math.min(cap, top - foot + Math.max(0, ax - 0.4 * T) * 3);
      }
      return cap;
    },
    aside(p, k) {
      for (const f of foes) {
        const ax = p.x - f.x;
        const foot = SLOPE * (f.z - p.z);
        if (Math.abs(ax) >= 0.6 * T || foot < -0.2 * T || foot > 0.95 * T) continue;
        const s = Math.abs(ax) < 0.01 * T ? (k % 2 ? 1 : -1) : Math.sign(ax);
        p.x = f.x + s * (0.42 * T + 0.3 * Math.abs(ax));
      }
      return p;
    },
  };
}

export interface WispOpts {
  /** Where wisp `k` starts and the ms it is born (writes `out`, returns the birth time). */
  at: (k: number, out: THREE.Vector3) => number;
  /** Ms a wisp lives, upward drift (world units / s), size, alpha, colour at birth and at death. */
  life: number;
  rise: number;
  size: number;
  alpha: number;
  color: Rgb;
  to: Rgb;
}

const W = new THREE.Vector3();
/** Thin ribbons of soft smoke (paint): each rises, sways, widens a little and thins out, the set fading one after another. */
export function wisps(q: Quads, from: number, count: number, seed: number, ms: number, o: WispOpts) {
  for (let k = 0; k < count; k++) {
    const i = from + k;
    const t = ms - o.at(k, W);
    const life = o.life * (0.7 + 0.5 * h(k, 0, seed));
    if (t <= 0 || t >= life) {
      q.hide(i);
      continue;
    }
    const l = t / life;
    const s = (t / 1000) * o.rise * (0.7 + 0.6 * h(k, 1, seed));
    const sway = Math.sin(t / 260 + h(k, 2, seed) * 6.28) * o.size * 0.5 * l;
    const c = mix3(o.color, o.to, l);
    q.put(i, W.x + sway, W.y + s, W.z, o.size * (0.6 + 0.6 * h(k, 3, seed)) * (1 + 0.8 * l), c[0], c[1], c[2], o.alpha * smooth(0, 0.2, l) * (1 - smooth(0.4, 1, l)));
    q.look(i, F.smoke, sway / Math.max(0.001, o.size) * 0.4 + (h(k, 4, seed) - 0.5) * 0.3, 2.4 - 0.9 * l);
  }
}

/** `_plus`: a heap of old coal lumps at a foe's feet (flattened, rounded, sharing one glowing material). */
export function coalHeap(root: THREE.Object3D, mat: THREE.Material, p: THREE.Vector3, i: number, T: number) {
  for (let k = 0; k < 8; k++) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry((0.035 + 0.035 * h(k, 0, i)) * T, 1), mat);
    m.position.set(p.x + (h(k, 1, i) - 0.5) * 0.5 * T, 0.03 * T, p.z + 0.3 + (h(k, 2, i) - 0.5) * 0.25);
    m.rotation.set(h(k, 3, i) * 6, h(k, 4, i) * 6, 0);
    m.scale.set(1.2, 0.65, 1);
    root.add(m);
  }
}
