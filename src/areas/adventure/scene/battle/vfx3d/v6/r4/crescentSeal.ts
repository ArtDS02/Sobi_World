// v6_040 "Ấn Mực Đêm" (R4, docs/animation/vfx3d/v6/v6_040.md): shade colours, shared particles / lines, crescentSealParts.
// Charge: a thick band of ink paint runs from the caster's feet along the ground's seams to the foe's feet; pale motes are drawn
// into it. Cast: it climbs into three separate ink arcs behind-left, above and behind-right of the foe (thick heads, dry tails).
// Burst: three beats 210 ms apart, each arc's head whipping into the chest (a splat, satellite blots, drops thrown wide); on the
// fourth the ink is drawn behind the foe into a crescent seal with body and a lit silver lip. Fade: spare ink flows home; the
// seal lies down behind the foe as a carved crescent. Ink is painted, never lit. Pure of age; times from V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { clamp, easeInOut, easeOut, easeOut3, smooth } from '../../effectParts';
import { burst, h, type Rgb } from '../../fxKit';
import { lines } from '../../lines';
import { quads } from '../../quads';
import { INK, PALE, VIOLET } from '../../shadeParts';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { rewindGuard } from './crackedBellParts';
import { inkArc, inkMoon } from './crescentSealParts';

/** One foe, so no delay between targets (v6Gap of this key); the four beats are BEAT ms apart. */
export const GAP = 0;
const BEAT = 210;
const TILT = -0.4;
const COS = Math.cos(TILT);
const SIN = Math.sin(TILT);
const RIM: Rgb = [0.78, 0.6, 1];
const DRIP: Rgb = [0.24, 0.14, 0.42]; // drops darken to violet as they fall
const deg = (d: number) => (d * Math.PI) / 180;
/** The three arcs, tail and head angles (caster on the left): behind-left, above, behind-right; wide gaps, the bottom left open. */
const ARCS: readonly [number, number][] = [
  [deg(216), deg(144)],
  [deg(126), deg(54)],
  [deg(36), deg(-36)],
];

function crescentSeal(): Vfx3dFactory {
  const track = V6_TRACKS.get('v6_040')!;
  const { release, impact, end } = track;
  const HITS = [0, 1, 2, 3].map((k) => impact + k * BEAT);
  const SEAL = HITS[3]!;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const foe = env.struck[0]!;
    const src = env.from;
    const dir = Math.sign(foe.x - src.x) || 1;
    const chest = new THREE.Vector3(foe.x, 0.5 * T, foe.z + 0.12);
    // -- the stream's path: folds along the ground's seams from the caster's feet to the foe's feet --
    const x0 = src.x + dir * 0.35 * T;
    const x3 = foe.x - dir * 0.12 * T;
    const zf = (src.z + foe.z) / 2 + 0.3;
    const path = [
      new THREE.Vector3(x0, 0.03, src.z + 0.1),
      new THREE.Vector3(x0 + (x3 - x0) * 0.28, 0.03, src.z + 0.1),
      new THREE.Vector3(x0 + (x3 - x0) * 0.36, 0.03, zf),
      new THREE.Vector3(x0 + (x3 - x0) * 0.66, 0.03, zf),
      new THREE.Vector3(x0 + (x3 - x0) * 0.74, 0.03, foe.z + 0.05),
      new THREE.Vector3(x3, 0.03, foe.z + 0.05),
    ];
    const lens = path.slice(1).map((p, i) => p.distanceTo(path[i]!));
    const total = lens.reduce((s, l) => s + l, 0);
    /** Point at share `u` of the path, and the unit side vector there. */
    const along = (u: number, out: THREE.Vector3, side?: THREE.Vector3) => {
      let d = clamp(u) * total;
      for (let i = 0; i < lens.length; i++) {
        if (d <= lens[i]! || i === lens.length - 1) {
          const a = path[i]!;
          const b = path[i + 1]!;
          out.lerpVectors(a, b, clamp(d / lens[i]!));
          side?.set(-(b.z - a.z), 0, b.x - a.x).normalize();
          return out;
        }
        d -= lens[i]!;
      }
      return out;
    };
    // -- the arcs, on a circle round the foe's chest set back behind it; and the seal behind the foe --
    const SZ = 2.5 * T;
    const centre = new THREE.Vector3(foe.x, 0.65 * T, foe.z - 0.3);
    const arcs = ARCS.map(([a0, a1], k) => {
      const arc = inkArc(root, SZ, 0.8, a0, a1, 0.22, 0.015, RIM, 3 + k * 4, 5 + k);
      arc.mesh.position.copy(centre);
      arc.mesh.rotation.x = TILT;
      arc.mesh.scale.x = dir;
      return arc;
    });
    /** World point at share `t` of arc `k`. */
    const onArc = (k: number, t: number, out: THREE.Vector3) => {
      arcs[k]!.at(t, out);
      return out.set(centre.x + dir * out.x, centre.y + out.y * COS, centre.z + out.y * SIN);
    };
    // The seal stands behind the foe on its far side, hollow toward it, so the foe is held in the crescent, not covered.
    const MS = 1.35 * T;
    const seal = inkMoon(root, 5, 4);
    const stand = new THREE.Vector3(foe.x + dir * 0.8 * T, 0.08 * T, foe.z - 0.7);
    const sealMid = new THREE.Vector3(stand.x, stand.y + 0.55 * MS, stand.z);
    // Paint: the stream (violet rim under, ink body, ragged edges), whips, splats, drops, ink drawn to the seal, ground wave, ink home.
    const NT = Math.max(40, Math.round(64 * q));
    const NS = Math.max(24, Math.round(40 * q));
    const [ND, NG, NB] = [10, 10, Math.max(20, Math.round(30 * q))];
    const NR = Math.max(16, Math.round(30 * q));
    const NH = Math.max(14, Math.round(24 * q));
    const I_S = 3 * NT;
    const I_SP = I_S + 3 * NS;
    const I_D = I_SP + 16;
    const I_B = I_D + 3 * ND;
    const I_G = I_B + NB;
    const I_R = I_G + 3 * NG;
    const I_H = I_R + NR;
    const paint = quads(root, I_H + NH, false, F.smoke);
    const NM = Math.max(12, Math.round(22 * q));
    const light = quads(root, NM + 4, true, F.soft);
    const edge = lines(root, 26);
    const reset = rewindGuard(root);
    const [a, b, c, sd, ctl] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        // -- the stream: a thick band of ink paint running out along the seams, then drained from the caster's end into the arcs --
        const front = easeOut(clamp((ms - 20) / 420));
        const eat = smooth(release - 20, release + 330, ms);
        for (let k = 0; k < NT; k++) {
          const u = (k + 0.5) / NT;
          const show = u <= front && u >= eat ? smooth(0, 0.05, front - u) * smooth(0, 0.05, u - eat + 0.02) : 0;
          if (show <= 0.01) {
            paint.hide(k);
            paint.hide(NT + k);
            paint.hide(2 * NT + k);
            continue;
          }
          along(u, a, sd);
          const wob = (h(k, 1, 4) - 0.5) * 0.06 * T + 0.025 * T * Math.sin(sec * 1.6 + k);
          const head = 1 + 0.35 * smooth(0.12, 0, front - u) * (1 - eat); // the running front swells
          const x = a.x + sd.x * wob;
          const z = a.z + sd.z * wob;
          paint.put(k, x, 0.035, z, T * 0.62 * head, VIOLET[0], VIOLET[1], VIOLET[2], 0.32 * show);
          paint.look(k, F.soft, 0, 0.42);
          paint.put(NT + k, x, 0.04, z, T * 0.46 * head, INK[0], INK[1], INK[2], 0.92 * show);
          paint.look(NT + k, F.soft, 0, 0.45);
          // Ragged edges: smoky blots off either side of the band, turning slowly, so its outline is never a clean line.
          const sgn = k % 2 ? 1 : -1;
          const off = sgn * T * (0.13 + 0.06 * h(k, 6, 4));
          paint.put(2 * NT + k, x + sd.x * off, 0.045, z + sd.z * off, T * (0.2 + 0.1 * h(k, 2, 4)), INK[0], INK[1], INK[2], 0.85 * show);
          paint.look(2 * NT + k, F.smoke, h(k, 3, 4) * 6.28 + sec * 0.35 * (h(k, 5, 4) - 0.5), 0.55);
        }
        // Pale motes round the foe drawn into the stream's end.
        along(front, c);
        for (let k = 0; k < NM; k++) {
          const born = 80 + h(k, 0, 6) * 200;
          const pull = easeInOut(clamp((ms - 330 - h(k, 1, 6) * 220) / 420));
          const g = smooth(born, born + 150, ms) * (1 - smooth(0.85, 1, pull));
          if (g <= 0.01) {
            light.hide(k);
            continue;
          }
          const ang = h(k, 2, 6) * 6.28 + pull * 2.2;
          const rr = T * (0.5 + 0.55 * h(k, 3, 6)) * (1 - pull);
          a.set(foe.x + Math.cos(ang) * rr, T * (0.2 + 1.0 * h(k, 4, 6)) * (1 - pull) + 0.05, foe.z + Math.sin(ang) * rr * 0.5);
          a.lerp(c, pull * pull);
          light.put(k, a.x, a.y + 0.02 * T * Math.sin(sec * 4 + k), a.z, 0.15 * T, PALE[0] * 0.8, PALE[1] * 0.75, PALE[2], 0.85 * g);
          light.look(k, F.soft);
        }
        // -- the arcs: climb out of the stream, each whipped into the chest on its beat, all drawn to the seal on the fourth --
        const gone = smooth(SEAL - 110, SEAL - 5, ms);
        arcs.forEach((arc, k) => {
          const grow = easeOut3(clamp((ms - release - 30 - k * 70) / 400));
          const hit = HITS[k]!;
          const hi = grow * (1 - 0.56 * smooth(hit - 110, hit - 30, ms));
          const lo = hi * gone;
          const fade = smooth(release, release + 90, ms) * (1 - smooth(SEAL - 40, SEAL + 10, ms));
          arc.set({ sec: sec + k, fade, lo, hi });
          // The whip: from the arc's head, over a lifted curve, into the chest (there 30 ms before the beat); the tail dries away.
          const draw = clamp((ms - (hit - 110)) / 80);
          const dry = smooth(hit, hit + 100, ms);
          onArc(k, 1, a);
          ctl.set((a.x + chest.x) / 2, Math.max(a.y, chest.y) + 0.35 * T, (a.z + chest.z) / 2 + 0.1);
          for (let j = 0; j < NS; j++) {
            const i = I_S + k * NS + j;
            const u = j / (NS - 1);
            if (draw <= 0 || u > draw + 1e-6 || u < dry || dry >= 0.999) {
              paint.hide(i);
              continue;
            }
            const v = 1 - u;
            b.copy(a).multiplyScalar(v * v).addScaledVector(ctl, 2 * v * u).addScaledVector(chest, u * u);
            const near = clamp(1 - (draw - u) / Math.max(0.3, draw));
            paint.put(i, b.x, b.y, b.z + 0.05, T * (0.1 + 0.22 * near ** 1.4), INK[0], INK[1], INK[2], 0.95);
            paint.look(i, near > 0.4 ? F.smoke : F.soft, u * 5, 0.75);
          }
        });
        // -- each beat on the chest: a splat with satellite blots, drops thrown wide, a small violet halo gone within 90 ms; the last
        // splat is the largest but clears the foe's body fastest (gone 120 ms after it lands) --
        HITS.forEach((hit, k) => {
          const big = k === 3;
          const t0 = hit - 30;
          const g = smooth(t0, t0 + 25, ms) * (1 - (big ? smooth(hit + 20, hit + 90, ms) : smooth(hit + 90, hit + 170, ms)));
          for (let j = 0; j < 4; j++) {
            const i = I_SP + k * 4 + j;
            if (g <= 0.01) {
              paint.hide(i);
              continue;
            }
            const sz = j === 0 ? (big ? 1.0 : 0.5) : (big ? 0.34 : 0.2) * (0.8 + 0.4 * h(j, 1, 20 + k));
            const spread = (j === 0 ? 0 : (big ? 0.55 : 0.32) * T) * (0.6 + 0.4 * smooth(t0, t0 + 70, ms));
            // The big splat lands high on the foe's back (toward the seal) and throws its blots up and away, so it hides less of it.
            const ang = big ? 1.5708 - dir * 0.6 + (h(j, 2, 20 + k) - 0.5) * 2 : h(j, 2, 20 + k) * 6.28;
            const bx = chest.x + (big ? dir * 0.2 * T : 0);
            paint.put(i, bx + Math.cos(ang) * spread, chest.y + (big ? 0.3 * T : 0) + Math.sin(ang) * spread * 0.8, chest.z + 0.05, T * sz * (0.8 + 0.2 * smooth(t0, t0 + 80, ms)), INK[0] + 0.03, INK[1] + 0.01, INK[2] + 0.08, (big ? 0.8 : 0.9) * g);
            paint.look(i, F.foam, k * 1.7 + j);
          }
          const at = (ms - t0) / 1000;
          if (!big) burst(paint, I_D + k * ND, ND, 40 + k, { sec: at, at: chest, life: 0.55, speed: 3.4, up: 2.8, grav: 10, drag: 1.3, size: 0.12 * T, color: INK, to: DRIP, frame: F.drop, stretch: 0.04 });
          else burst(paint, I_B, NB, 47, { sec: at, at: chest, life: 0.5, speed: 5.2, up: 4, grav: 10, drag: 1.1, size: 0.17 * T, color: INK, to: DRIP, frame: F.drop, stretch: 0.04 });
          const glare = ms >= t0 && ms < t0 + 90 ? Math.exp(-(ms - t0) / 35) * (1 - smooth(60, 90, ms - t0)) : 0;
          if (glare > 0.01) {
            light.put(NM + k, chest.x, chest.y, chest.z + 0.1, T * (big ? 0.85 : 0.6), 0.75, 0.55, 1.2, 0.45 * glare);
            light.look(NM + k, F.soft);
          } else light.hide(NM + k);
        });
        // -- the fourth beat: what is left of the arcs is drawn behind the foe into the seal --
        for (let k = 0; k < 3; k++) {
          for (let j = 0; j < NG; j++) {
            const i = I_G + k * NG + j;
            const t = clamp((ms - (SEAL - 140) - h(j, 0, 8 + k) * 50) / 110);
            if (t <= 0 || t >= 1) {
              paint.hide(i);
              continue;
            }
            onArc(k, 0.45 * h(j, 1, 8 + k), a).lerp(sealMid, easeInOut(t));
            paint.put(i, a.x, a.y, a.z, T * 0.13 * (1 - 0.4 * t), INK[0], INK[1], INK[2], 0.92 * Math.sin(Math.PI * t));
            paint.look(i, F.soft);
          }
        }
        // The seal: grows behind the foe, stands through the hit-stop, then lies down flat on the field as a shallow carved crescent.
        const grow = 0.3 + 0.7 * easeOut3(clamp((ms - (SEAL - 100)) / 170));
        const lie = easeInOut(clamp((ms - (SEAL + 20)) / 140));
        const sf = smooth(SEAL - 100, SEAL - 40, ms) * (1 - 0.78 * smooth(2560, 2950, ms)) * (1 - smooth(end - 200, end - 20, ms));
        const ls = MS * (1 - 0.3 * lie);
        seal.mesh.rotation.x = TILT + (-Math.PI / 2 - TILT) * lie;
        seal.mesh.scale.set(dir * ls * (1 + 0.2 * lie), ls * (1 - 0.45 * lie), 1);
        // It falls back about its foot where it stood (behind the foe's far side), so the mark lies on the field away from the camera.
        seal.mesh.position.set(stand.x - dir * 0.15 * T * lie, stand.y + (0.03 - stand.y) * lie, stand.z + 0.2 * lie);
        seal.set(sec, sf, grow, smooth(SEAL + 100, SEAL + 200, ms), 1 - lie);
        // A wave of ink running out over the ground round the foe, its edge lit violet.
        const wk = (ms - SEAL) / 300;
        const wg = wk > 0 && wk < 1 ? smooth(0, 0.08, wk) * (1 - smooth(0.55, 1, wk)) : 0;
        const wr = T * (0.3 + 0.78 * easeOut3(clamp(wk)));
        for (let k = 0; k < NR; k++) {
          const i = I_R + k;
          if (wg <= 0.01) {
            paint.hide(i);
            continue;
          }
          const ang = (k / NR) * 6.2832;
          paint.put(i, foe.x + Math.cos(ang) * wr, 0.05, foe.z + Math.sin(ang) * wr * 0.55, T * (0.26 + 0.1 * h(k, 1, 9)), INK[0], INK[1], INK[2], 0.85 * wg);
          paint.look(i, F.smoke, h(k, 2, 9) * 6.28, 0.55);
        }
        let n = 0;
        for (let k = 0; k < 24 && wg > 0.01; k++) {
          const a0 = (k / 24) * 6.2832;
          const a1 = ((k + 1) / 24) * 6.2832;
          a.set(foe.x + Math.cos(a0) * wr * 1.12, 0.06, foe.z + Math.sin(a0) * wr * 0.62);
          b.set(foe.x + Math.cos(a1) * wr * 1.12, 0.06, foe.z + Math.sin(a1) * wr * 0.62);
          edge.put(n++, a, b, 0.016 * T, 0.016 * T, RIM[0], RIM[1], RIM[2], 0.6 * wg);
        }
        // -- the spare ink flowing home along the seams, gone before the seal fades --
        const back = clamp((ms - (SEAL + 10)) / 260);
        for (let k = 0; k < NH; k++) {
          const i = I_H + k;
          const u = 1.15 - 1.45 * easeInOut(back) + 0.3 * (k / NH);
          const g = back > 0 && back < 1 && u >= 0 && u <= 1 ? Math.sin(Math.PI * (k + 0.5) / NH) * (1 - smooth(0.8, 1, back)) : 0;
          if (g <= 0.01) {
            paint.hide(i);
            continue;
          }
          along(u, a);
          paint.put(i, a.x, 0.04, a.z, T * (0.26 + 0.08 * h(k, 1, 10)), INK[0], INK[1], INK[2], 0.9 * g);
          paint.look(i, F.smoke, h(k, 2, 10) * 6.28, 0.6);
        }
        edge.show(n, 1);
        edge.flush();
        paint.flush();
        light.flush();
      },
      dispose() {
        env.scene.remove(root);
        disposeTree(root);
      },
    };
  };
}

export const v6_040 = crescentSeal();
