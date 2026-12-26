// The three blows of the R4 v6_048 "Thiên Lôi Hỏa Vũ" rebuild. Two small drops strike the chest: a short blast of fire, hot sparks,
// a small ring of lightning on the ground and arcs crawling at the feet, all the same size. The heavy drop lands at the feet and
// spreads into a fan of fire over the ground (painted puffs like the body of the fireCarpet, tongues of flame standing behind its
// front with their feet hidden in it, held low over the foe's body by the carpet's guard), a scorch, a wide ring and embers that
// hop. Every glare is small and gone within 100 ms. Pure function of time.
import * as THREE from 'three';
import { F } from '../../atlas';
import { clamp, easeOut, smooth } from '../../effectParts';
import { HOT, RED, fireBurst, flame, type Flame } from '../../flameParts';
import { burst, h } from '../../fxKit';
import { forked, type Lines } from '../../lines';
import { quads } from '../../quads';
import { BOLT, BOLT_HOT, scorch, shock } from '../../stormParts';
import { foeGuard } from './fireCarpetParts';
import { bounce, slots } from './steelFireKit';

export interface HitsOpts {
  foe: THREE.Vector3;
  /** Ms of the three blows (the last is the heavy one), unit height and width, particle quality, caster side (+1 / -1). */
  at: readonly number[];
  T: number;
  U: number;
  q: number;
  dir: number;
}

/** Builds the blows' furniture under `root`; `update(ms, bolts, n)` poses it and returns the next free segment of `bolts`. */
export function splitHits(root: THREE.Object3D, o: HitsOpts) {
  const { foe, T, U, q, dir } = o;
  const H3 = o.at[2]!;
  const chest = new THREE.Vector3(foe.x, 0.25 * T, foe.z + 0.2);
  const ground = new THREE.Vector3(foe.x, 0, foe.z + 0.15);
  // The fan: half as wide as the target times 2.2 at least, and a sixth of the frame (13.5 world units) at least.
  const HW = Math.max(1.15 * U, 1.1 * T);
  const guard = foeGuard([foe], () => H3, T);
  const L = slots();
  const NB = Math.round(44 * q) + 10;
  const BURST = o.at.map(() => L.take(NB));
  const NS = Math.round(14 * q) + 6;
  const SPARK = o.at.map(() => L.take(NS));
  const HALO = L.take(6);
  const NE = Math.round(22 * q) + 8;
  const HOP = L.take(NE);
  const light = quads(root, L.used, true, F.flame);
  const LANES = 7;
  const NP = Math.round(16 * q) + 6;
  const body = quads(root, LANES * NP, false, F.flame);
  const tongues: { f: Flame; ln: number; u: number; tall: number; seed: number }[] = [];
  for (let ln = 0; ln < LANES; ln++) for (const [k, u] of [0.32, 0.58, 0.84].entries()) tongues.push({ f: flame(root, 200 + ln * 3 + k), ln, u, tall: 0.5 + 0.35 * h(ln, k, 9), seed: ln * 3 + k });
  const mark = scorch(root, ground, HW * 0.9);
  const rings = o.at.map((_, i) => shock(root, ground, i === 2 ? 1.45 * U + 0.4 * T : 0.75 * U, i === 2 ? [1.3, 0.62, 0.16] : BOLT));
  const p = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  /** Ground point at share `u` of fan lane `ln` (lanes run from one side round the front to the other). */
  const lane = (ln: number, u: number, out: THREE.Vector3) => {
    const ang = (ln / (LANES - 1)) * Math.PI;
    return out.set(ground.x + Math.cos(ang) * HW * u * dir, 0, ground.z + Math.sin(ang) * HW * 0.12 * u);
  };

  return {
    update(ms: number, bolts: Lines, n: number): number {
      const sec = ms / 1000;
      o.at.forEach((t, i) => {
        const age = ms - t;
        const heavy = i === 2;
        const at = heavy ? p.copy(ground).setY(0.15 * T) : chest;
        // Fire thrown out of the blow; the heavy one's is 1.9 times the small ones'.
        fireBurst(light, BURST[i]!, NB, 60 + i, age / 1000, at, heavy ? 0.85 : 0.45);
        burst(light, SPARK[i]!, NS, 70 + i, { sec: age / 1000, at, life: 0.4, speed: heavy ? 6 : 4, up: heavy ? 5 : 3.5, grav: 12, drag: 2, size: 0.1, color: BOLT_HOT, to: [1, 0.55, 0.08], frame: F.streak, stretch: 0.04 });
        // A small glare, gone within 100 ms (a hit-stop holds the frame).
        const g = age >= 0 && age < 100 ? Math.exp(-age / 35) * (1 - smooth(70, 100, age)) : 0;
        light.put(HALO + i * 2, at.x, at.y + 0.05 * T, at.z + 0.05, (heavy ? 0.95 : 0.7) * U, 1.0, 0.62, 0.2, 0.42 * g);
        light.look(HALO + i * 2, F.soft);
        light.put(HALO + i * 2 + 1, at.x, at.y + 0.05 * T, at.z + 0.06, (heavy ? 1.1 : 0.8) * U, 1.1, 0.95, 0.6, 0.35 * g);
        light.look(HALO + i * 2 + 1, F.star, 0.3 + i);
        const rk = age / (heavy ? 340 : 240);
        rings[i]!(rk, age > 0 ? 1 - smooth(heavy ? 200 : 140, heavy ? 340 : 240, age) : 0);
        // Lightning crawling at the feet for a moment after each blow.
        if (age > 10 && age < (heavy ? 420 : 260)) {
          const st = Math.floor(age / 50);
          const fade = 1 - smooth(heavy ? 250 : 150, heavy ? 420 : 260, age);
          for (let k = 0; k < (heavy ? 5 : 3); k++) {
            const ang = h(k + st * 5, 0, 30 + i) * 6.2832;
            const len = (heavy ? 0.9 : 0.5) * U * (0.6 + 0.4 * h(k, 1, st + i));
            a.set(foe.x + Math.cos(ang) * 0.2 * U, 0.04, foe.z + 0.3 + Math.sin(ang) * 0.1);
            b.set(a.x + Math.cos(ang) * len, 0.04 + 0.1 * h(k, 2, st), a.z + Math.sin(ang) * len * 0.45);
            n = forked(bolts, n, a, b, st * 11 + k + i * 97, { width: 0.04, color: BOLT, forks: 1, jag: 0.3, gain: 1.1 * fade }, 1);
          }
        }
      });

      // -- the heavy drop's fan of fire over the ground --
      const age = ms - H3;
      const fr = age > 0 ? easeOut(clamp(age / 170)) : 0;
      const die = smooth(H3 + 260, H3 + 760, ms);
      mark(age > 0 ? smooth(0, 60, age) * (1 - smooth(H3 + 700, H3 + 1150, ms)) : 0, Math.exp(-Math.max(0, age) / 420));
      for (let ln = 0; ln < LANES; ln++) {
        for (let k = 0; k < NP; k++) {
          const i = ln * NP + k;
          const ph = (ms / 420 + h(k, 0, ln + 40)) % 1;
          const u = (0.08 + 0.92 * h(k, 1, ln + 40)) * fr;
          const keep = fr > 0.02 ? 1 - smooth(0.35 + 0.6 * h(k, 2, ln + 40), 1, die + 0.25 * u) : 0;
          if (keep <= 0.01) {
            body.hide(i);
            continue;
          }
          lane(ln, u, p);
          p.x += (h(k, 3, ln + 40) - 0.5) * 0.25 * T;
          const y = (0.0 + 0.06 * h(k, 4, ln + 40) + 0.12 * ph) * T;
          const s = Math.min((0.12 + 0.12 * u) * T * (1 + 0.3 * ph), (guard.room(p.x, p.z, ms) - y) / 0.45);
          if (s < 0.04 * T) {
            body.hide(i);
            continue;
          }
          const c = 0.3 + 0.7 * ph;
          body.put(i, p.x, y, p.z, s, 1.05 - 0.3 * c, 0.5 - 0.38 * c, 0.09 - 0.05 * c, 0.62 * keep * smooth(0, 0.15, ph) * (1 - smooth(0.55, 1, ph)));
          body.look(i, F.flame, (h(k, 5, ln + 40) - 0.5) * 0.8, 1.5);
        }
      }
      for (const x of tongues) {
        const born = age - 30 - 140 * x.u;
        if (born <= 0 || x.u > fr + 0.03) {
          x.f.set(0, 0, 0, 0);
          continue;
        }
        guard.aside(lane(x.ln, x.u, p), x.seed);
        const free = (0.16 + 0.22 * x.tall * (1.1 - x.u)) * T * (1 - 0.85 * die) * (0.9 + 0.12 * Math.sin(sec * 10 + x.seed));
        const hgt = Math.max(0, Math.min(free, guard.room(p.x, p.z, ms) + 0.03 * T));
        const side = Math.cos((x.ln / (LANES - 1)) * Math.PI) * dir;
        x.f.mesh.position.set(p.x, 0.02 * T, p.z - 0.02);
        x.f.mesh.rotation.set(-0.35, 0, -side * 0.3);
        x.f.set((0.2 + 0.08 * x.tall) * T, hgt * smooth(0, 90, born), sec * 1.4 + x.seed, smooth(0.06 * T, 0.12 * T, hgt) * (1 - smooth(0.6, 1, die)), side * 0.5 + 0.2 * Math.sin(sec * 8 + x.seed));
      }
      bounce(light, HOP, NE, 77, { sec: (age - 20) / 1000, at: p.copy(ground).setY(0.2 * T), speed: 2.6 * T, up: 3 * T, size: 0.09 * T, color: HOT, to: RED, frame: F.ember, rest: 0.4 });
      light.flush();
      body.flush();
      return n;
    },
  };
}
