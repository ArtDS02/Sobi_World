// v6_001 "Phân Thân Bóng Đêm" (R4, docs/animation/vfx3d/v6/v6_001.md), drawn with the approved shade parts and an ink print
// (inkTwinParts). A self buff: violet ink falls on the caster's tile and spreads into two pools (one under the caster, one beside it
// on the foes' side); out of the second grows a print of the caster — a standing silhouette about its height (round head with
// ears, body, stubby legs), ink-black paint with a thin violet rim, a slow noisy outline, two small pale eyes and a hollow pale curve
// in its chest — never over the caster itself. On the impact a thin thread of ink drops joining the two shadows snaps with a small
// blot and the print sinks halfway into its pool; the dim half-sunk print and the caster's pool, half a tile apart, fade one after
// the other.
// `_proc` (the dodge): the foe's blow runs through a hole it punches in the print's chest (rings ripple out), the print breaks into
// holes with ink thrown out, and a long brush stroke of ink — thick head, tapering tail — sweeps at chest height back to the
// attacker and lands on it in a blot; what is left of the print then slides into the caster's pool and the two merge and fade.
// Dark is painted, never lit: only the thin rim, the eyes and the pale strokes are light. Pure function of age; times from V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { clamp, easeOut, easeOut3, smooth } from '../../effectParts';
import { burst, h } from '../../fxKit';
import { lines } from '../../lines';
import { quads } from '../../quads';
import { INK, PALE, VIOLET, blot, murk } from '../../shadeParts';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { rewindGuard } from './crackedBellParts';
import { PRINT_ASPECT, inkPrint } from './inkTwinParts';

const TILT = -0.4;
const COS = Math.cos(TILT);
const SIN = Math.sin(TILT);

function inkTwin(proc: boolean): Vfx3dFactory {
  const track = V6_TRACKS.get(proc ? 'v6_001_proc' : 'v6_001')!;
  const { impact, settle, end } = track;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const H = T;
    const root = new THREE.Group();
    env.scene.add(root);
    const self = env.from;
    const src = env.struck[0]!;
    // The foes' side: toward the attacker when there is one, else toward the middle of the stage.
    const dir = proc && Math.abs(src.x - self.x) > 0.1 ? Math.sign(src.x - self.x) : self.x <= 0 ? 1 : -1;
    const twin = new THREE.Vector3(self.x + dir * (0.3 + 1.05 * T), 0, self.z + 0.05);
    // The two pools lying on the ground, the print standing on the second (pivot at its feet, leaning back like the units).
    const pools = [0, 1].map((k) => {
      const m = murk(root, 4 + k, 3);
      m.mesh.rotation.x = -Math.PI / 2;
      return m;
    });
    const print = inkPrint(root, 7, 5);
    print.mesh.rotation.x = TILT;
    const curve = lines(root, 40);
    const ND = Math.max(10, Math.round(18 * q));
    const NB = Math.max(10, Math.round(16 * q));
    const NS = Math.max(40, Math.round(72 * q));
    const BL = Math.max(10, Math.round(22 * q));
    const NM = Math.max(6, Math.round(12 * q));
    const NF = Math.max(14, Math.round(26 * q));
    // Paint: falling drops, the thread of drops, the brush stroke, the blots, motes off the print, the splat on the foe, the ink
    // flowing home; light: ripples and a few glints.
    const I_BL = ND + NB + NS;
    const I_M = I_BL + 3 * BL;
    const I_SP = I_M + NM;
    const I_F = I_SP + 4;
    const paint = quads(root, I_F + NF, false, F.drop);
    const light = quads(root, 8 + 8, true, F.soft);
    const reset = rewindGuard(root);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    /** Drops of ink thrown out at `at`, `sec` after, darkening to violet as they fall (no smoky shreds). */
    const splash = (from: number, count: number, seed: number, sec: number, at: THREE.Vector3, power: number) =>
      burst(paint, from, count, seed, { sec, at, life: 0.5, speed: 3 * power, up: 2.6 * power, grav: 10, drag: 1.4, size: 0.13 * Math.sqrt(power) * T, color: INK, to: [0.22, 0.12, 0.4], frame: F.drop, stretch: 0.035 });
    /** A point on the print: `lx` across (toward the foes), `ly` up its height, both in print heights, lowered by `lift`. */
    const onPrint = (v: THREE.Vector3, x: number, lx: number, ly: number, lift: number) => {
      const y = Math.max(0, ly - lift) * H;
      return v.set(x + dir * lx * H, y * COS, twin.z + 0.05 + y * SIN + 0.02);
    };
    const chest = onPrint(new THREE.Vector3(), twin.x, -0.05, 0.4, 0);
    const foe = new THREE.Vector3(src.x, 0.48 * T, src.z + 0.1);
    const reach = new THREE.Vector3(src.x + dir * 0.25 * T, 0.5 * T, src.z + 0.1);
    const base = new THREE.Vector3(twin.x - dir * 0.6 * T, 0.28 * T, twin.z + 0.1);
    const lift = new THREE.Vector3((twin.x + src.x) / 2, 0.95 * T, (twin.z + src.z) / 2 + 0.1);
    // Moments: the blow pierces the print (proc), the print breaks / sinks, the stroke lands.
    const PIERCE = proc ? 100 : -1;
    const BREAK = proc ? 330 : impact;
    const STROKE = proc ? impact : -1;

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        const out = 1 - smooth(end - (proc ? 200 : 70), end - 5, ms);
        // -- the print: grows out of its pool (cast) or already stands (proc); sinks halfway (cast) or breaks (proc) --
        const merge = proc ? smooth(settle + 250, end - 40, ms) : 0;
        const px = twin.x + (self.x - twin.x) * merge;
        const rise = proc ? 1 : easeOut3(clamp((ms - 300) / 400));
        const sink = proc ? 0.3 * smooth(BREAK, BREAK + 160, ms) + 0.5 * merge : 0.4 * smooth(impact, impact + 200, ms);
        const dim = proc ? 1 - 0.3 * smooth(BREAK, BREAK + 200, ms) - 0.45 * merge : 1 - 0.4 * smooth(impact, impact + 200, ms) - 0.5 * smooth(1350, 1700, ms);
        const pf = (proc ? 1 : smooth(300, 360, ms)) * dim * out;
        const wob = proc ? 0.08 * Math.sin((ms - PIERCE) / 28) * Math.exp(-Math.max(0, ms - PIERCE) / 150) * (ms > PIERCE ? 1 : 0) : 0;
        const breathe = 1 + 0.015 * Math.sin(ms / 210);
        print.mesh.position.set(px, 0, twin.z + 0.05);
        print.mesh.scale.set(dir * PRINT_ASPECT * H * (1 + wob) * (1 - 0.35 * merge), H * breathe, 1);
        print.set({
          sec,
          fade: pf,
          lift: 1 - rise + sink,
          eye: proc ? 1 - 0.8 * smooth(BREAK, BREAK + 100, ms) : smooth(500, 640, ms) * (1 - 0.5 * smooth(impact, impact + 150, ms)),
          curve: proc ? 1 - smooth(PIERCE + 40, PIERCE + 120, ms) : smooth(520, 680, ms),
          hole: proc ? smooth(PIERCE + 20, PIERCE + 120, ms) * (1 + 0.6 * smooth(BREAK, BREAK + 120, ms)) : 0,
          broken: proc ? 0.5 * easeOut(clamp((ms - BREAK) / 110)) : 0,
        });
        // -- the pools: spread from where the ink lands; the caster's fades before the print does (cast), they merge (proc) --
        const spread = proc ? smooth(0, 90, ms) : easeOut(clamp((ms - 110) / 300));
        pools.forEach((p, k) => {
          const x = k ? px : self.x - dir * 0.05 * T;
          p.mesh.position.set(x, 0.015, (k ? twin.z : self.z) + 0.05);
          const g = proc ? 1 : easeOut(clamp((ms - 110 - 70 * k) / 300));
          const fat = k ? 1 : 1 + 0.3 * merge;
          p.mesh.scale.set((k ? 1.05 : 0.95) * T * (0.4 + 0.6 * g) * fat, 0.42 * T * (0.4 + 0.6 * g) * fat, 1);
          const late = proc ? (k ? 1 - 0.7 * merge : 1) : k ? 1 - smooth(1350, 1710, ms) : 1 - 0.85 * smooth(1100, 1600, ms);
          p.set(sec + k * 2, 0.72 * spread * out * late, 0.45 + 0.5 * g);
        });
        let n = 0;
        if (proc) {
          // The foe's blow: a small pale streak that runs from the attacker into the hollow and dies there.
          const run = clamp((ms - 20) / 110);
          const g = smooth(20, 50, ms) * (1 - smooth(140, 200, ms));
          if (g > 0.01) {
            a.copy(foe).lerp(chest, Math.max(0, run * 1.2 - 0.35));
            b.copy(foe).lerp(chest, run * 1.2);
            curve.put(n++, a, b, 0.01 * T, 0.04 * T, PALE[0], PALE[1], PALE[2], 0.7 * g);
          }
        }
        // Ink falling onto the tile (cast): drops from above the caster and above the twin's spot.
        for (let k = 0; k < ND; k++) {
          const born = h(k, 0, 3) * 130;
          const t = (ms - born) / 170;
          if (proc || t <= 0 || t >= 1) continue;
          const at = k % 2 ? twin : self;
          paint.put(k, at.x + (h(k, 1, 3) - 0.5) * 0.7 * T, 1.5 * T * (1 - t * t), at.z + (h(k, 2, 3) - 0.3) * 0.3, 0.16 * T, INK[0], INK[1], INK[2], 0.95);
          paint.stretch(k, 0, -0.5, 0);
          paint.look(k, F.drop, 0, 0.45);
        }
        // The thin thread of ink joining the caster's shadow to the print's feet; it snaps on the impact, each half drawn home.
        const snap = smooth(impact, impact + 150, ms);
        const x0 = self.x + dir * 0.32 * T;
        const x1 = twin.x - dir * 0.3 * T;
        for (let k = 0; k < NB && !proc; k++) {
          const u = (k + 0.5) / NB;
          const half = u < 0.5 ? 0 : 1;
          const back = snap * (half ? u - 0.5 : 0.5 - u) * 1.7;
          const uu = u + (half ? back : -back);
          const show = smooth(450, 620, ms) * (1 - smooth(impact + 100, impact + 220, ms)) * out;
          if (show <= 0.01 || Math.abs(u - 0.5) < 0.07 * snap) continue;
          const sag = 0.1 * T * (1 - 0.6 * snap) * Math.sin(Math.PI * uu) + 0.04 * T;
          paint.put(ND + k, x0 + (x1 - x0) * uu, sag, self.z + 0.08, 0.07 * T * (0.8 + 0.4 * h(k, 4, 5)), INK[0] + 0.06, INK[1] + 0.03, INK[2] + 0.14, 0.9 * show);
          paint.look(ND + k, F.soft);
        }
        // The blot where the thread snaps (cast), where the print breaks and where the stroke lands (proc).
        a.set((x0 + x1) / 2, 0.08 * T, self.z + 0.1);
        if (!proc) blot(paint, I_BL, BL, light, 8, 4, 20, (ms - impact) / 1000, a, 0.55);
        else {
          // Proc: only thrown drops (no grey shreds): where the print breaks, and a big splash up the foe's body when the stroke lands.
          splash(I_BL, BL, 20, (ms - BREAK) / 1000, chest, 0.85);
          splash(I_BL + BL, 2 * BL, 21, (ms - STROKE - 20) / 1000, foe, 1.25);
          burst(light, 8, 6, 22, { sec: (ms - STROKE - 20) / 1000, at: foe, life: 0.35, speed: 2.6, up: 1.6, grav: 0, drag: 3, size: 0.16, color: [1, 0.75, 1.5], to: VIOLET, frame: F.star, alpha: 0.7 });
          // The splat itself: a few big soft blots of ink on the foe's body, gone within ~240 ms (never covers the foe longer).
          for (let k = 0; k < 4; k++) {
            const g = smooth(STROKE + 10, STROKE + 50, ms) * (1 - smooth(STROKE + 170, STROKE + 250, ms));
            if (g <= 0.01) continue;
            const grow = 0.7 + 0.3 * smooth(STROKE + 10, STROKE + 140, ms);
            paint.put(I_SP + k, foe.x + (h(k, 1, 23) - 0.5) * 0.5 * T, foe.y + (h(k, 2, 23) - 0.35) * 0.45 * T, foe.z + 0.1, T * (0.42 + 0.2 * h(k, 3, 23)) * grow, INK[0] + 0.03, INK[1] + 0.01, INK[2] + 0.08, 0.85 * g);
            paint.look(I_SP + k, F.foam, h(k, 4, 23) * 6);
          }
        }
        // Motes of ink lifting off the top of the print while it stands (paint).
        const moteK = pf * (1 - smooth(0.25, 0.5, 1 - rise + sink)) * (proc ? 1 - smooth(BREAK, BREAK + 80, ms) : 1);
        for (let k = 0; k < NM && moteK > 0.01; k++) {
          const t = ((ms + h(k, 0, 24) * 700) % 700) / 700;
          const lx = -0.3 + 0.6 * h(k, 1, 24);
          const top = lx > 0.02 ? 0.82 : 0.52;
          onPrint(b, px, lx, top + 0.3 * t, 1 - rise + sink);
          paint.put(I_M + k, b.x + Math.sin(t * 5 + k) * 0.03 * T, b.y, b.z, 0.05 * T * (1 - 0.5 * t), 0.2, 0.12, 0.36, 0.85 * Math.sin(Math.PI * t) * moteK);
          paint.look(I_M + k, F.soft);
        }
        // Proc, at the end: what is left of the print flows home along the ground as a stream of ink into the caster's pool.
        const flow = proc ? smooth(settle + 200, settle + 320, ms) * (1 - smooth(end - 120, end - 20, ms)) : 0;
        for (let k = 0; k < NF && flow > 0.01; k++) {
          const u = (k / NF + ms / 450) % 1;
          const x = twin.x + (self.x - twin.x) * (merge * 0.6 + u * (1 - merge * 0.6));
          const y = (0.05 + 0.06 * Math.sin(Math.PI * u) * (1 - merge)) * T;
          paint.put(I_F + k, x, y, twin.z + (self.z - twin.z) * u + 0.08, T * (0.27 - 0.08 * u) * (0.8 + 0.4 * h(k, 1, 25)), INK[0] + 0.05, INK[1] + 0.03, INK[2] + 0.13, 0.92 * flow * Math.sin(Math.PI * Math.min(1, u * 1.15)));
          paint.look(I_F + k, F.soft, 0, 0.55);
        }
        // The blow running through the hollow (proc): three faint pale rings ripple out of it.
        for (let k = 0; k < 3; k++) {
          const t = (ms - PIERCE - 40 - k * 45) / 280;
          if (!proc || t <= 0 || t >= 1) continue;
          light.put(k, chest.x, chest.y, chest.z + 0.15, T * (0.2 + 0.55 * easeOut(t)), PALE[0] * 0.5, PALE[1] * 0.42, PALE[2] * 0.7, 0.4 * (1 - t));
          light.look(k, F.ring);
        }
        if (proc) {
          // The brush stroke: from the broken print back to the attacker at chest height, its head arriving on the impact; the tail
          // then dries away from the print's end.
          const draw = clamp((ms - (STROKE - 80)) / 80);
          const dry = smooth(STROKE + 90, STROKE + 420, ms);
          let prev = false;
          for (let k = 0; k < NS; k++) {
            const u = k / (NS - 1);
            if (draw <= 0 || u > draw + 1e-6 || u < dry * 1.02 || dry >= 0.999) continue;
            const v = 1 - u;
            a.copy(base).multiplyScalar(v * v).addScaledVector(lift, 2 * v * u).addScaledVector(reach, u * u);
            // The tail curls: its first part hooks up and back in a small loop.
            const cu = clamp(1 - u / 0.16);
            a.x -= dir * 0.18 * T * Math.sin(cu * Math.PI * 0.9) * cu;
            a.y += 0.2 * T * (1 - Math.cos(cu * Math.PI * 0.9)) * cu;
            // Thick at the head (the latest drawn), tapering to the tail.
            const near = clamp(1 - (draw - u) / Math.max(0.25, draw));
            const s = T * (0.07 + 0.4 * near ** 1.5) * (1 - 0.45 * dry);
            paint.put(ND + NB + k, a.x, a.y, a.z, s, INK[0], INK[1], INK[2], 0.96 * (1 - smooth(0.6, 1, dry)));
            paint.look(ND + NB + k, near > 0.3 ? F.smoke : F.soft, u * 6 + h(k, 0, 8), 0.8);
            // A thin pale edge along the top of the stroke's head half, quick to go (the hit-stop freezes this frame).
            b.copy(a).setY(a.y + s * 0.4);
            const edge = 0.55 * near * (1 - smooth(STROKE + 20, STROKE + 160, ms));
            if (prev && near > 0.35 && edge > 0.01 && n < 40) curve.put(n++, c, b, 0.008 * T, 0.008 * T, PALE[0], PALE[1], PALE[2], edge);
            c.copy(b);
            prev = true;
          }
          // Ink thrown out of the print as it breaks.
          burst(paint, ND, ND, 31, { sec: (ms - BREAK) / 1000, at: chest, life: 0.55, speed: 3, up: 2, grav: 9, size: 0.12 * T, color: INK, to: [0.22, 0.12, 0.4], frame: F.drop, stretch: 0.03 });
        }
        curve.show(n, 1);
        curve.flush();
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

export const v6_001 = inkTwin(false);
export const v6_001_proc = inkTwin(true);
