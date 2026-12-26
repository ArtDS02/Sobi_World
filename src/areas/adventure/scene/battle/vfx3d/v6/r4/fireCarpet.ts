// v6_005 "Thảm Lửa Cuộn" (R4, docs/animation/vfx3d/v6/v6_005.md), drawn with the approved flame parts. Charge: embers spiral in
// to a point in front of the caster where a glow swells and small tongues lick up. Cast: a stream with a gold core and an orange
// skin of painted fire rolls out of that point as a fan, one lane to every foe (and one between each two), its front edge running
// low over the ground; flame tongues stand up behind the front, their feet ragged and strewn with embers. Burst: the edge washes
// over each foe in turn, 90 ms apart; there the fire sinks and swells once with a blast. Fire is held off every foe's body on
// screen (pushed to its sides, kept low) so at least half of it always shows. Fade: the stream is cut at its root and the cut runs
// toward the row; each tongue it reaches peels off as a thin curling ribbon, embers drop one after another and pale wisps of
// smoke rise and thin out. `_plus`: lumps of old coal at each foe's feet smoulder red, flare gold when the edge washes over them
// and stay pink-hot after the fire is gone. Pure function of age; times come from V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { clamp, smooth } from '../../effectParts';
import { HOT, RED, fireBurst, flame, hotIron, type Flame } from '../../flameParts';
import { burst, h, rise } from '../../fxKit';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { coalHeap, foeGuard, wisps } from './fireCarpetParts';
import { rewindGuard } from './oceanStormParts';
import { slots } from './steelFireKit';

/** Delay between one foe's hit and the next (v6Gap of this key). */
const GAP = 90;

interface Lane {
  end: THREE.Vector3;
  /** Share of the lane at which it passes its foe (1 for a lane between two foes), and the ms it gets there. */
  at: number;
  t: number;
  tongues: { f: Flame; u: number; seed: number; dz: number; dy: number; tall: number }[];
}

function fireCarpet(plus: boolean): Vfx3dFactory {
  const track = V6_TRACKS.get(plus ? 'v6_005_plus' : 'v6_005')!;
  const { release, impact, settle, end } = track;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const foes = env.struck.map((p) => p.clone().setY(0));
    const N = foes.length;
    const mx = foes.reduce((s, p) => s + p.x, 0) / N;
    const dir = mx >= env.from.x ? 1 : -1;
    const mouth = new THREE.Vector3(env.from.x + dir * 0.6 * T, 0.5 * T, env.from.z + 0.25);
    const K = Math.max(5, Math.round(10 * q));
    // One lane to every foe (it runs a little past it), and a lane between each two so the fan reads as one carpet.
    const lanes: Lane[] = [];
    const lane = (to: THREE.Vector3, t: number, foe: number) => {
      const end3 = to.clone().setX(to.x + dir * 0.35 * T);
      const at = foe >= 0 ? mouth.distanceTo(to.clone().setY(mouth.y * 0.2)) / mouth.distanceTo(end3) : 1;
      const n = lanes.length;
      const tongues = Array.from({ length: K }, (_, j) => ({
        f: flame(root, n * 13 + j),
        u: 0.06 + (0.94 * (j + 0.2 + 0.6 * h(j, 0, n + 50))) / K,
        seed: n * 7 + j,
        dz: (h(j, 1, n + 50) - 0.5) * 0.3 * T,
        // Feet at uneven heights (some sunk below the ground line) so the row never ends in a straight edge.
        dy: (h(j, 2, n + 50) - 0.6) * 0.14 * T,
        tall: j % 3 === 1 ? 0.45 + 0.15 * h(j, 3, n + 50) : 0.75 + 0.45 * h(j, 3, n + 50),
      }));
      lanes.push({ end: end3, at: clamp(at, 0.5, 0.95), t, tongues });
    };
    foes.forEach((p, i) => lane(p, impact + i * GAP, i));
    if (N === 1) for (const s of [-1, 1]) lane(foes[0]!.clone().setZ(foes[0]!.z + s * 0.6 * T), impact + 30, -1);
    for (let i = 0; i + 1 < N; i++) lane(foes[i]!.clone().lerp(foes[i + 1]!, 0.5), impact + (i + 0.5) * GAP, -1);
    const guard = foeGuard(foes, (i) => impact + i * GAP, T);
    /** The front edge of a lane: 0 at release, at its foe at its time, then on to the end of the lane. */
    const front = (l: Lane, ms: number) => {
      const f = (ms - release) / (l.t - release);
      return f <= 0 ? 0 : Math.min(1, f < 1 ? l.at * f ** 0.85 : l.at + (1 - l.at) * (f - 1) * 4);
    };
    /** When the front reaches share `u` of a lane (inverse of `front`). */
    const reach = (l: Lane, u: number) => (u <= l.at ? release + (l.t - release) * (u / l.at) ** (1 / 0.85) : l.t + ((u - l.at) / (1 - l.at) / 4) * (l.t - release));
    /** The cut at the root, running out along the lanes: the root is already out at settle, the cut reaches the row after it. */
    const CUT0 = settle - 220;
    const cutAt = (u: number) => CUT0 + 360 * u;
    const PEEL = 560;
    const point = (l: Lane, u: number, out: THREE.Vector3) => {
      out.copy(mouth).lerp(l.end, u);
      return out.setY(mouth.y * (1 - smooth(0, 0.55, u)) ** 1.6);
    };

    // `_plus`: a heap of old coal at each foe's feet, each with its own material so it flares at its own foe's hit.
    const coals = plus ? foes.map(() => hotIron(0x1e0f0b)) : [];
    coals.forEach((c, i) => coalHeap(root, c.mat, foes[i]!, i, T));
    const L = slots();
    const NG = Math.round(64 * q) + 8;
    const GATHER = L.take(NG);
    const NS = Math.round(26 * q) + 6;
    const STREAM = lanes.map(() => L.take(NS));
    const NB = Math.round(60 * q) + 8;
    const BURST = foes.map(() => L.take(NB));
    const NE = Math.round(12 * q) + 3;
    const DROP = lanes.map(() => L.take(NE));
    const FOOT = lanes.map(() => L.take(K * 2));
    const HALO = L.take(N * 2);
    const AURA = L.take(2);
    const NC = plus ? Math.round(8 * q) + 3 : 0;
    const CINDER = foes.map(() => L.take(NC));
    const light = quads(root, L.used, true, F.flame);
    // Small tongues licking up at the gathering point just before the stream pours out.
    const licks = [0, 1, 2].map((j) => flame(root, 90 + j));
    const NW = Math.round(10 * q) + 4;
    const NCW = plus ? 6 : 0;
    const smoke = quads(root, NW * lanes.length + NCW * N, false, F.smoke);
    // The body of the carpet is painted (it keeps its red edge on a bright field and hides the feet of the tongues behind it).
    const NBO = Math.round(30 * q) + 8;
    const body = quads(root, NBO * lanes.length, false, F.flame);
    const reset = rewindGuard(root);
    const p = new THREE.Vector3();
    const p2 = new THREE.Vector3();
    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        // -- charge: embers drawn in to the mouth, its glow swelling, small tongues licking up at the end --
        for (let k = 0; k < NG; k++) {
          // A steady stream of embers, each looping in from far round the caster; the stream stops as the fire pours out.
          const u = (ms / 520 + h(k, 0, 5)) % 1;
          const on = smooth(0, 160, ms) * (1 - smooth(release - 40, release + 60, ms));
          if (on <= 0.01 || ms - u * 520 < 0) {
            light.hide(GATHER + k);
            continue;
          }
          const e = 1 - (1 - u) ** 2;
          const rr = (0.7 + 1.0 * h(k, 1, 5)) * T * (1 - e);
          const an = h(k, 2, 5) * 6.2832 + e * 5;
          const tw = 0.7 + 0.3 * Math.sin(ms / 50 + k);
          light.put(GATHER + k, mouth.x + Math.cos(an) * rr, mouth.y + (h(k, 3, 5) - 0.5) * 1.1 * T * (1 - e), mouth.z + Math.sin(an) * rr * 0.5, (0.07 + 0.07 * h(k, 4, 5) + 0.04 * e) * T, 1.15, 0.55 + 0.3 * e, 0.12 + 0.15 * e, on * tw * smooth(0, 0.12, u) * (1 - smooth(0.9, 1, u)));
          light.look(GATHER + k, F.ember, k);
        }
        const pour = smooth(release - 60, release + 80, ms) * (1 - smooth(CUT0 - 20, CUT0 + 100, ms));
        const grow = smooth(0, release, ms);
        const gone = 1 - smooth(CUT0, CUT0 + 160, ms);
        light.put(AURA, mouth.x + dir * 0.1 * T, mouth.y, mouth.z, (0.4 + 1.5 * grow) * T, 1.1, 0.42, 0.1, (0.18 + 0.5 * grow) * smooth(0, 120, ms) * gone);
        light.look(AURA, F.soft);
        light.put(AURA + 1, mouth.x, mouth.y, mouth.z + 0.01, (0.12 + 0.3 * grow) * T, 1.0, 0.78, 0.32, 0.55 * smooth(150, release, ms) * gone);
        light.look(AURA + 1, F.soft);
        licks.forEach((f, j) => {
          const a = smooth(400 + 50 * j, 580 + 30 * j, ms) * (1 - smooth(release + 20, release + 140, ms));
          f.mesh.position.set(mouth.x + [-0.12, 0.04, 0.15][j]! * T, mouth.y - [0.2, 0.24, 0.18][j]! * T, mouth.z + 0.05 * j);
          f.set(0.24 * T, [0.3, 0.4, 0.26][j]! * T * a * (0.8 + 0.2 * Math.sin(sec * 13 + j * 2)), sec * 1.6 + j, a, dir * 0.3 + 0.25 * Math.sin(sec * 7 + j));
        });

        // -- the carpet: per lane, flame tongues appear as the front passes, stand and lean toward the row, peel off when cut --
        lanes.forEach((l, li) => {
          const fr = front(l, ms);
          l.tongues.forEach((x, j) => {
            const born = ms - reach(l, x.u);
            const cutAge = ms - cutAt(x.u);
            const fi = FOOT[li]! + j * 2;
            if (born <= 0 || x.u > fr + 0.02 || cutAge > PEEL) {
              x.f.set(0, 0, 0, 0);
              light.hide(fi);
              light.hide(fi + 1);
              return;
            }
            const grow = smooth(0, 150, born);
            const peel = clamp(cutAge / PEEL);
            guard.aside(point(l, x.u, p).setZ(p.z + x.dz), x.seed);
            const free = (0.16 + (0.14 + 0.28 * x.u) * x.tall * smooth(0.26, 0.42, x.u)) * T * (0.9 + 0.15 * Math.sin(sec * 9 + x.seed));
            // Low (≤ 0.2 tall) near the mouth, uneven at the row; over a foe's body held under the guard's line (the last foe's swell the largest); a peeled ribbon floats free.
            const cap = guard.room(p.x, p.z, ms) - p.y - x.dy;
            const hgt = Math.max(0, Math.min(free, cap)) * (1 - peel) + free * peel;
            const show = smooth(0.04 * T, 0.1 * T, hgt);
            // A held-down tongue is narrower too, so it stays a small flame and never a flat streak; a peeled one is a thin ribbon.
            const wid = (0.3 + 0.3 * x.u) * T * (1 - 0.88 * peel ** 0.5) * clamp(hgt / free, 0.45, 1);
            const footY = p.y + x.dy + 1.5 * T * peel ** 1.3;
            x.f.mesh.position.set(p.x + dir * 0.25 * T * peel, footY, p.z + 0.02 * li);
            x.f.mesh.rotation.set(-0.35, 0, -dir * (0.12 + 0.18 * h(x.seed, 9, 3)) * (1 - peel) - dir * 0.25 * peel + 0.3 * peel * Math.sin(sec * 7 + x.seed));
            x.f.set(wid, hgt * grow * (1 + 0.9 * peel), sec * 1.3 + x.seed, show * grow * (1 - smooth(0.3, 0.95, peel)), dir * (0.35 + 0.45 * h(x.seed, 8, 3) + 0.4 * peel) + 0.5 * peel * Math.sin(sec * 9 + x.seed));
            // Embers and a low glow strewn over the foot, so it frays into sparks instead of ending on a line.
            const fa = grow * (1 - smooth(0, 0.35, peel)) * smooth(0.02 * T, 0.08 * T, cap);
            light.put(fi, p.x + (h(j, 3, li) - 0.5) * 0.25 * T, Math.max(0.01, p.y + x.dy) + 0.03 * T, p.z + 0.05 * T, (0.16 + 0.08 * h(j, 4, li)) * T, 0.95, 0.38, 0.08, 0.45 * fa);
            light.look(fi, F.soft);
            const fl = 0.6 + 0.4 * Math.sin(ms / 45 + x.seed * 3);
            light.put(fi + 1, p.x + (h(j, 5, li) - 0.5) * 0.35 * T, Math.max(0.01, p.y + x.dy) + (0.02 + 0.06 * h(j, 6, li)) * T, p.z + 0.08 * T, 0.07 * T, 1.1, 0.7, 0.2, 0.8 * fa * fl);
            light.look(fi + 1, F.ember, x.seed);
          });
          const cutU = ms > CUT0 ? (ms - CUT0) / 360 : -1;
          // The orange skin: rolling puffs of fire born all along the lane behind the front, rising a little and darkening to red.
          // Narrow at the mouth, wide at the row (the fan); over a foe's body cut down to the guard's line.
          for (let k = 0; k < NBO; k++) {
            const i = li * NBO + k;
            const ph = (ms / 460 + h(k, 0, li + 20)) % 1;
            const u = h(k, 1, li + 20) * fr + 0.06 * ph;
            const keep = fr > 0.02 ? smooth(cutU, cutU + 0.1, u) * smooth(0, 0.05, u) : 0;
            if (keep <= 0.01) {
              body.hide(i);
              continue;
            }
            point(l, u, p).setZ(p.z + (h(k, 2, li + 20) - 0.5) * (0.1 + 0.45 * u) * T);
            const y = p.y + (-0.03 + 0.06 * h(k, 4, li + 20) + 0.1 * ph) * T;
            const s = Math.min((0.1 + 0.14 * u) * T * (1 + 0.25 * ph), (guard.room(p.x, p.z, ms) - y) / 0.45);
            if (s < 0.04 * T) {
              body.hide(i);
              continue;
            }
            const c = 0.35 + 0.65 * ph;
            body.put(i, p.x, y, p.z, s, 1.05 - 0.3 * c, 0.55 - 0.42 * c, 0.1 - 0.06 * c, 0.7 * keep * smooth(0, 0.15, ph) * (1 - smooth(0.5, 1, ph)));
            body.look(i, F.flame, -dir * 0.5 + (h(k, 3, li + 20) - 0.5) * 0.6, 1.6);
          }
          // The gold core flowing out low along the lane behind the front (kept under 1: a gold, not a white wash).
          for (let k = 0; k < NS; k++) {
            const i = STREAM[li]! + k;
            const u = ((ms / 380 + h(k, 0, li)) % 1) * fr;
            if (fr <= 0.02 || u < cutU || pour <= 0.01) {
              light.hide(i);
              continue;
            }
            point(l, u, p).setZ(p.z + (h(k, 2, li) - 0.5) * 0.2 * T);
            const y = p.y + (0.06 + 0.08 * h(k, 1, li)) * T;
            const s = Math.min((0.24 - 0.08 * u) * T, (guard.room(p.x, p.z, ms) - y) / 0.4);
            if (s < 0.04 * T) {
              light.hide(i);
              continue;
            }
            light.put(i, p.x, y, p.z, s, 1.0, 0.72, 0.24, 0.42 * (1 - 0.5 * u) * smooth(0, 0.15, u / Math.max(0.05, fr)));
            light.look(i, F.flame, -dir * 1.2 + (h(k, 3, li) - 0.5));
          }
          // Embers dropping out of the lane as the cut passes, one after another.
          point(l, 0.55 + 0.4 * h(li, 4, 3), p2);
          burst(light, DROP[li]!, NE, 40 + li, { sec: (ms - cutAt(0.6)) / 1000, at: p2.setY(p2.y + 0.3 * T), life: 0.8, speed: 0.9, up: 0.8, grav: 3, drag: 1, size: 0.09 * T, color: HOT, to: RED, frame: F.ember, spread: 0.3 });
          // Pale wisps rising where the peeled tongues were, born as the cut passes, thinning out one after another.
          wisps(smoke, li * NW, NW, 70 + li, ms, {
            at: (k, out) => {
              const u = 0.4 + 0.6 * h(k, 5, li + 70);
              guard.aside(point(l, u, out).setZ(out.z + (h(k, 6, li + 70) - 0.5) * 0.3 * T), k);
              out.y += (0.25 + 0.3 * h(k, 7, li + 70)) * T;
              return cutAt(u) + 60 + 260 * h(k, 8, li + 70);
            },
            life: 1300,
            rise: 1.4 * T,
            size: 0.22 * T,
            alpha: 0.34,
            color: [0.7, 0.62, 0.58],
            to: [0.86, 0.84, 0.84],
          });
        });

        // -- the hits: a low blast in front of each foe as the edge washes over it, a small glow that is gone within 100 ms --
        foes.forEach((f, i) => {
          const hitAge = ms - (impact + i * GAP);
          const last = i === N - 1;
          fireBurst(light, BURST[i]!, NB, 60 + i, hitAge / 1000, p.set(f.x, 0.1 * T, f.z + 0.25 * T), last ? 0.7 : 0.55);
          const g = hitAge >= 0 ? Math.exp(-hitAge / 40) : 0;
          light.put(HALO + i * 2, f.x, 0.2 * T, f.z + 0.3 * T, 0.45 * T, 1.0, 0.55, 0.18, 0.35 * g);
          light.look(HALO + i * 2, F.soft);
          // `_plus`: the coal's dark-red halo, smouldering, and a few cinders rising off it while it is hot.
          const heat = coalHeat(ms - i * GAP);
          const glowA = (0.42 + 0.2 * smooth(1.05, 1.3, heat)) * (0.85 + 0.15 * Math.sin(ms / 160 + i * 2));
          light.put(HALO + i * 2 + 1, f.x, 0.06 * T, f.z + 0.3 + 0.05 * T, 0.6 * T, 1.0, 0.22 + 0.3 * smooth(1.05, 1.3, heat), 0.06, plus ? glowA * coalFade(ms) : 0);
          light.look(HALO + i * 2 + 1, F.soft);
          if (plus) {
            rise(light, CINDER[i]!, NC, 80 + i, { sec: (hitAge - 60) / 1000, dur: 0.8, life: 0.7, at: () => p.set(f.x, 0.1 * T, f.z + 0.3), rise: 0.9 * T, jitter: 0.4 * T, size: 0.07 * T, color: HOT, to: RED, frame: F.ember });
            // Thin threads of smoke off the smouldering heap before the fire arrives.
            wisps(smoke, NW * lanes.length + i * NCW, NCW, 95 + i, ms, {
              at: (k, out) => {
                out.set(f.x + (h(k, 0, i + 95) - 0.5) * 0.4 * T, 0.08 * T, f.z + 0.3 + 0.05 * T);
                return k * 190 - 300 + 80 * h(k, 1, i + 95);
              },
              life: 900,
              rise: 0.7 * T,
              size: 0.08 * T,
              alpha: 0.4,
              color: [0.45, 0.4, 0.4],
              to: [0.8, 0.78, 0.78],
            });
          }
        });
        coals.forEach((c, i) => c.set(clamp(coalHeat(ms - i * GAP), 0, 1.3), coalFade(ms)));
        light.flush();
        body.flush();
        smoke.flush();
      },
      dispose() {
        env.scene.remove(root);
        disposeTree(root);
      },
    };

    /** The coal's heat (`ms` shifted by its foe's gap): smouldering red seams, warming as the fire nears, gold at the hit, pink-hot after. */
    function coalHeat(ms: number) {
      const dull = 0.85 + 0.1 * smooth(release, impact - 40, ms);
      const flare = 0.35 * smooth(impact - 30, impact + 20, ms) * (1 - smooth(impact + 120, impact + 520, ms));
      return dull + flare + 0.12 * smooth(impact, impact + 200, ms) * (1 - smooth(2150, end - 40, ms));
    }
    function coalFade(ms: number) {
      return smooth(0, 220, ms) * (1 - smooth(end - 160, end - 10, ms));
    }
  };
}

export const v6_005 = fireCarpet(false);
export const v6_005_plus = fireCarpet(true);
