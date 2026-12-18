// The foes' side of v6_041 "Lụa Lửa Khai Hoa" (R4): where each torn petal lands (beside its foe, clear of every body and inside the
// frame, chosen on screen), the soft dark streaks on the ground pointing from under the flower to each foe, and each hit: a blast of fire already
// thrown out as the blow lands (so the hit-stop holds a full blast, not its first spark), the landed petal blazing up as three
// short tongues of flame beside the foe for about 120 ms (the last foe's taller), a small glow gone within 100 ms, smoke after; `_plus` coal
// heaps under the first two foes. Pure functions of time.
import * as THREE from 'three';
import { F } from '../../atlas';
import { smooth } from '../../effectParts';
import { fireBurst, flame, hotIron, smokeUp } from '../../flameParts';
import { pulse } from '../../fxKit';
import { quads } from '../../quads';
import { coalHeap } from './fireCarpetParts';
import { ndc } from './silkBloomShape';
import { slots } from './steelFireKit';

/** Height of a landed petal with its fire (share of `tall`): low, so it never stands over a body. */
export const LANDED = 0.62;
interface Box {
  l: number;
  r: number;
  b: number;
  t: number;
}
const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.t, b.t) - Math.max(a.b, b.b));
/**
 * Landing spots beside each foe, chosen on screen: the column a landed petal makes (with its fire) must not cover any foe's body
 * (each body widened toward where a blow knocks it), nor another landed petal, and stay inside the frame above the lower bar. The
 * caster's side first; when nothing is clear, the spot covering least.
 */
export function landSpots(foes: readonly THREE.Vector3[], T: number, dir: number) {
  const p = new THREE.Vector3();
  const box = (x: number, z: number, l: number, r: number, top: number): Box => {
    const a = ndc(p.set(x + l, 0, z));
    const lo = { x: a.x, y: a.y };
    const c = ndc(p.set(x + r, top, z));
    return { l: Math.min(lo.x, c.x), r: Math.max(lo.x, c.x), b: lo.y, t: c.y };
  };
  const knock = (o: number) => (dir > 0 ? [-0.55 * T, (0.55 + o) * T] : [-(0.55 + o) * T, 0.55 * T]) as [number, number];
  const bodies = foes.map((f) => box(f.x, f.z, ...knock(0.35), 1.1 * T));
  const lands: THREE.Vector3[] = [];
  const cols: Box[] = [];
  for (const f of foes) {
    let best: { at: THREE.Vector3; cost: number; c: Box } | null = null;
    for (const dz of [0, 0.5, -0.5, 0.9, -0.9])
      for (const off of [-0.85, -1.1, 0.95, -1.4, 1.25, -1.7]) {
        const x = f.x + dir * off * T;
        const z = f.z + dz * T;
        const c = box(x, z, -0.3 * T, 0.3 * T, LANDED * T);
        let cost = bodies.reduce((s, b) => s + overlap(b, c), 0) + cols.reduce((s, b) => s + overlap(b, c), 0);
        if (c.l < -0.86 || c.r > 0.86 || c.b < -0.66 || c.t > 0.7) cost += 1;
        cost += 0.0004 * (Math.abs(off) + Math.abs(dz));
        if (!best || cost < best.cost) best = { at: new THREE.Vector3(x, 0.02, z), cost, c };
      }
    lands.push(best!.at);
    cols.push(best!.c);
  }
  return lands;
}

export interface HitOpts {
  foes: readonly THREE.Vector3[];
  lands: readonly THREE.Vector3[];
  /** The flower's hub (the streaks start under it). */
  hub: THREE.Vector3;
  T: number;
  dir: number;
  q: number;
  hitAt: (i: number) => number;
  release: number;
  end: number;
  /** Foes smouldering on coal (`_plus`). */
  coal: (i: number) => boolean;
}

export function foeHits(root: THREE.Object3D, o: HitOpts) {
  const { foes, lands, hub, T, dir } = o;
  const N = foes.length;
  const coals = foes.map((_, i) => (o.coal(i) ? hotIron(0x1e0f0b) : null));
  coals.forEach((c, i) => c && coalHeap(root, c.mat, foes[i]!, i, T));
  const blaze = foes.map((_, i) => [0, 1, 2].map((k) => flame(root, 50 + i * 3 + k)));
  const L = slots();
  const NB = Math.round(80 * o.q) + 14;
  const BURST = foes.map(() => L.take(NB));
  const HALO = L.take(N);
  const light = quads(root, L.used, true, F.flame);
  const D = slots();
  const NS = Math.round(6 * o.q) + 3;
  const HSMOKE = foes.map(() => D.take(NS));
  const SHADE = D.take(N * 6);
  const paint = quads(root, D.used, false, F.smoke);
  const p = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  return {
    update(ms: number) {
      const sec = ms / 1000;
      foes.forEach((fo, i) => {
        const ti = o.hitAt(i);
        const age = ms - ti;
        const last = i === N - 1;
        const shade = smooth(o.release + 150, o.release + 450, ms) * (1 - smooth(ti - 160, ti - 20, ms));
        for (let k = 0; k < 6; k++) {
          const s = 0.4 + 0.08 * k;
          p.set(hub.x, 0.01, hub.z + 0.4).lerp(p2.set(fo.x - dir * 0.2 * T, 0.01, fo.z), s);
          // Never over a unit: a streak stops short of its foe and skips any other foe on its way.
          if (shade <= 0.01 || foes.some((f) => Math.abs(f.x - p.x) < 0.55 * T && Math.abs(f.z - p.z) < 0.9 * T)) {
            paint.hide(SHADE + i * 6 + k);
            continue;
          }
          paint.put(SHADE + i * 6 + k, p.x, 0.01, p.z, (0.36 + 0.06 * k) * T, 0.22, 0.06, 0.04, 0.5 * shade * (1 - 0.08 * k));
          paint.stretch(SHADE + i * 6 + k, (p2.x - hub.x) * 0.12, 0, (p2.z - hub.z) * 0.12);
          paint.look(SHADE + i * 6 + k, F.smoke, 0, 0.45);
        }
        // The blast is already 60 ms old as the blow lands; the last one a third stronger.
        const power = last ? 2.3 : 1.7 + 0.1 * i;
        fireBurst(light, BURST[i]!, last ? NB : Math.round(NB * 0.8), 60 + i, (age + 60) / 1000, p.set(fo.x, 0.35 * T, fo.z + 0.2), power);
        // The landed petal flares up beside its foe and is down again within 120 ms (never a standing column).
        const env = smooth(-80, -10, age) * (1 - smooth(50, 120, age));
        const big = last ? 1.3 : 1 + 0.06 * i;
        const l = lands[i]!;
        blaze[i]!.forEach((fl, k) => {
          fl.mesh.position.set(l.x + (k - 1) * 0.1 * T, 0, l.z + 0.04 * k);
          fl.set(0.2 * T * Math.sqrt(big), [0.24, 0.4, 0.22][k]! * T * big * env * (0.9 + 0.1 * Math.sin(sec * 12 + k)), sec * 1.5 + k + i, env, 0.25 * Math.sin(sec * 6 + k) - 0.2 * dir);
        });
        light.put(HALO + i, fo.x, 0.4 * T, fo.z + 0.25, (last ? 1.0 : 0.85) * T, 1.0, 0.55, 0.18, age >= 0 ? 0.35 * Math.exp(-age / 35) * (1 - smooth(70, 95, age)) : 0);
        light.look(HALO + i, F.soft);
        smokeUp(paint, HSMOKE[i]!, NS, 40 + i, (age - 160) / 1000, p.set(fo.x, 0.1 * T, fo.z), 0.3, 0.45);
        const c = coals[i];
        if (c) c.set(0.9 + 0.4 * pulse(ms, ti - 20, 40, 300) + 0.05 * Math.sin(ms / 150 + i), smooth(0, 200, ms) * (1 - smooth(o.end - 300, o.end - 60, ms)));
      });
      light.flush();
      paint.flush();
    },
  };
}
