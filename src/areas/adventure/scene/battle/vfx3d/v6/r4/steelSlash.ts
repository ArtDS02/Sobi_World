// v6_126 "Chém Thép" (R4, docs/animation/vfx3d/v6/v6_126.md), from the approved steel parts. Charge: a long steel blade grows by
// the caster, a glint runs down its edge, metal dust is drawn to its point. Cast: it swings and thins to a line of light that shoots
// to the start of the cut, where the edge tightens to a bright hair while grey dust packs round it. Burst: one wide crescent of
// polished steel (grey-blue body, reflective strip, white only on its sharp rim) sweeps through the foe in 80 ms; a star of steel
// rays bursts where it lands, a clang, chips of steel and bronze that hop on the ground with their shadows. Fade: the crescent is
// erased from its start over ~300 ms, ground sparks go out one by one, a pale scar stays. `_plus`: a straight dark split with a low
// red-orange glow lies across the foe's chest from 200 ms; the crescent runs down it and sparks burst at both of its ends.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { clamp, easeOutBack, smooth } from '../../effectParts';
import { burst, gather, h, pulse } from '../../fxKit';
import { lines } from '../../lines';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { SPARK, STEEL, clang, metal } from '../../steelParts';
import { shock } from '../../stormParts';
import { rewindGuard } from './oceanStormParts';
import { bounce, bounceShadows, slots } from './steelFireKit';
import { groove, steelArc } from './steelSlashParts';

const RING = [0.8, 0.95, 1.3] as const;
const DUST = [1.15, 1.2, 1.4] as const;
const GREY = [0.5, 0.56, 0.66] as const;
const CHIP = [0.85, 0.9, 1] as const;
const CHIP_COLD = [0.42, 0.46, 0.55] as const;
const BRASS = [0.95, 0.66, 0.32] as const;
const BRASS_COLD = [0.55, 0.36, 0.17] as const;
const EMBER = [1.2, 0.62, 0.25] as const;
/** When the caster's run passes through the foe: the staging's flash and shake of the original steel_slash. */
const PASS = 1132;
/** Points along the crescent and along the plus groove (its middle stretch, where the curve is all but straight). */
const N = 48;
const G0 = 0.2;
const G1 = 0.56;

/** A blade along +y from its grip at the origin: guard, grip and a long tapered edge, in world units. */
function blade(T: number, mat: THREE.Material) {
  const g = new THREE.Group();
  const L = 0.95 * T;
  const w = 0.085 * T;
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(-w / 2, L * 0.8);
  s.lineTo(0, L);
  s.lineTo(w / 2, L * 0.86);
  s.lineTo(w / 2, 0);
  s.closePath();
  const edge = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.02 * T, bevelEnabled: true, bevelSize: 0.012 * T, bevelThickness: 0.012 * T, bevelSegments: 1 }), mat);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.3 * T, 0.045 * T, 0.06 * T), mat);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * T, 0.03 * T, 0.2 * T, 8), mat);
  grip.position.y = -0.1 * T;
  g.add(edge, guard, grip);
  return { g, L };
}

function steelSlash(plus: boolean): Vfx3dFactory {
  const track = V6_TRACKS.get(plus ? 'v6_126_plus' : 'v6_126')!;
  const { release, impact, end } = track;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const foe = env.struck[0]!;
    const dir = foe.x >= env.from.x ? 1 : -1;
    const c = new THREE.Vector3(foe.x, 0.02 * T, foe.z + 0.25);
    // The path of the cut: a shallow curve from above the foe on the caster's side, down through its chest to its far side, bowed
    // up and away (its convex side carries the sharp rim).
    const A = new THREE.Vector3(c.x - dir * 0.8 * T, c.y + 0.46 * T, c.z);
    const B = new THREE.Vector3(c.x + dir * 1.28 * T, 0.03 * T, c.z);
    const along = B.clone().sub(A).normalize();
    const out = new THREE.Vector3(-along.y, along.x, 0);
    if (out.y < 0) out.negate();
    const bez = (u: number, lift: number, o: THREE.Vector3) => {
      const C = A.clone().lerp(B, 0.5).addScaledVector(out, (0.22 + lift) * T);
      const a0 = A.clone().addScaledVector(out, lift * 0.4 * T);
      const b0 = B.clone().addScaledVector(out, lift * 0.4 * T);
      const v = 1 - u;
      return o.set(v * v * a0.x + 2 * u * v * C.x + u * u * b0.x, v * v * a0.y + 2 * u * v * C.y + u * u * b0.y, c.z);
    };
    const path = (lift: number, u0 = 0, u1 = 1) => Array.from({ length: N + 1 }, (_, i) => bez(u0 + ((u1 - u0) * i) / N, lift, new THREE.Vector3()));

    const steel = metal(STEEL);
    const sword = blade(T, steel.mat);
    const grip = new THREE.Vector3(env.from.x + dir * 0.42 * T, 0.42 * T, env.from.z + 0.3);
    sword.g.position.copy(grip);
    root.add(sword.g);

    // `_plus`: the split in the armour, lying exactly under the middle of the crescent.
    const split = plus ? groove(root, path(0, G0, G1), 0.18 * T, out, [1.35, 0.5, 0.12]) : null;
    // The crescent and two thinner ghosts a beat behind it, a little off its line (staggered layers, not one solid band).
    const arcs = [steelArc(root, path(0), 0.32 * T, out, STEEL), steelArc(root, path(0.07), 0.19 * T, out, [0.7, 0.76, 0.86]), steelArc(root, path(-0.07), 0.15 * T, out, [0.66, 0.72, 0.84])];
    const mid = bez(plus ? (G0 + G1) / 2 : 0.42, 0, new THREE.Vector3());
    const lips = plus ? [G0 + 0.02, G1 - 0.02].map((u) => bez(u, 0, new THREE.Vector3())) : [mid];
    const ring = shock(root, new THREE.Vector3(foe.x, 0, foe.z), 1.5 * T, RING);

    const L = slots();
    const GLARE = L.take(2);
    const NC = Math.round(48 * q) + 4;
    const CLANG = lips.map(() => L.take(NC));
    const NP = Math.round(26 * q) + 4;
    const POP = L.take(NP);
    const STARS = L.take(6);
    const NE = Math.round(10 * q) + 6;
    const EMB = L.take(NE);
    const N1 = Math.round(36 * q) + 6;
    const D1 = L.take(N1);
    const light = quads(root, L.used, true, F.streak);
    const P = slots();
    const NCH = Math.round(8 * q) + 4;
    const SH = lips.map(() => P.take(NCH * 2));
    const CH = lips.map(() => P.take(NCH));
    const BR = lips.map(() => P.take(NCH));
    const N2 = Math.round(26 * q) + 6;
    const D2 = P.take(N2);
    const NK = Math.round(44 * q) + 16;
    const PACK = P.take(NK);
    const EDGE = P.take(1);
    const NR = 8;
    const RAY = P.take(NR * 2 + 1);
    const paint = quads(root, P.used, false, F.shard);
    const seam = lines(root, 40);
    const reset = rewindGuard(root);
    const tip = new THREE.Vector3();
    const tip0 = new THREE.Vector3();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const tipAt = (ang: number, o: THREE.Vector3) => o.set(grip.x - Math.sin(ang) * sword.L, grip.y + Math.cos(ang) * sword.L, grip.z);
    const angAt = (ms: number) => (ms < release ? dir * (0.25 + 0.45 * smooth(0, release, ms)) : dir * 0.7 - dir * 2.1 * smooth(release, release + 90, ms) ** 1.5);
    const head0 = bez(0.03, 0, new THREE.Vector3());
    const lead = bez(0.12, 0, new THREE.Vector3()).sub(head0).normalize();

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const hit = ms - impact;
        // -- the blade: grows in, is raised back through the charge, swings at release and thins away into a line of light --
        const ang = angAt(ms);
        sword.g.rotation.set(0, 0, ang);
        sword.g.scale.set(1, Math.max(0.05, easeOutBack(clamp(ms / 240))), 1);
        sword.g.position.set(grip.x, grip.y + 0.04 * T * Math.sin(ms / 150), grip.z);
        const bodyFade = smooth(0, 150, ms) * (1 - smooth(release + 30, release + 130, ms));
        const sweep = ms < release + 60 ? -0.2 * sword.L + ((ms % 190) / 190) * 1.6 * sword.L : 9;
        steel.set(bodyFade, 0.25 * smooth(release - 200, release, ms) + 0.8 * pulse(ms, release, 30, 80), sweep);
        tipAt(ang, tip);
        tipAt(angAt(release + 90), tip0);

        let n = 0;
        // The bright edge along the blade, thinning as it swings.
        if (bodyFade > 0.02) {
          const w = 0.018 * T * (1 - 0.6 * smooth(release - 120, release + 100, ms));
          seam.put(n++, a.copy(grip), b.copy(tip).lerp(grip, 0.03), w, w * 0.4, 0.95, 1.05, 1.3, 0.55 * bodyFade * (0.6 + 0.4 * Math.sin(ms / 60) ** 2));
        }
        // The line of light shooting from the blade to the start of the cut.
        const run = (ms - release - 40) / 150;
        if (run > 0 && run < 1.6) {
          const u1 = clamp(run) ** 1.4;
          const u0 = clamp(run - 0.45) ** 1.4;
          seam.put(n++, a.copy(tip0).lerp(head0, u0), b.copy(tip0).lerp(head0, u1), 0.008 * T, 0.03 * T, 1, 1.1, 1.4, 0.9 * (1 - smooth(1, 1.6, run)));
        }
        // At the start of the cut the edge tightens to a bright hair laid along the coming stroke, until the sweep takes it.
        if (ms > release + 100 && ms < impact + 10) {
          const k = smooth(release + 100, impact - 40, ms);
          const w = 0.07 * T * (1 - 0.85 * k);
          const on = smooth(release + 100, release + 200, ms) * (1 - smooth(impact - 20, impact + 10, ms));
          seam.put(n++, a.copy(head0).addScaledVector(lead, -0.55 * T), b.copy(head0).addScaledVector(lead, (0.55 + 0.45 * k) * T), w * 0.2, w, 1.05, 1.15, 1.45, (0.7 + 0.3 * k) * on);
          seam.put(n++, a.copy(head0).addScaledVector(lead, -0.16 * T), b.copy(head0).addScaledVector(lead, 0.24 * T), 0.1 * T * (1 - 0.5 * k), 0.04 * T, 0.8, 0.9, 1.3, 0.6 * on);
          // A painted steel sliver under the hair, so the tightening edge reads on a bright ground.
          paint.put(EDGE, head0.x, head0.y, head0.z + 0.02, (1 + 0.6 * k) * T, 0.36, 0.42, 0.52, 0.85 * on);
          paint.look(EDGE, F.streak, Math.atan2(lead.y, lead.x), 0.07 * (1 - 0.7 * k));
        }
        // The line of the cut, lit just inside the crescent, flaring once more as the caster runs through, then gone.
        if (hit > 10 && ms < PASS + 220) {
          const drawn = clamp((hit - 10) / 60);
          const flare = pulse(ms, PASS - 20, 30, 90);
          const fade = ((1 - smooth(impact + 130, impact + 240, ms)) * 0.6 + 0.9 * flare) * (1 - smooth(PASS + 60, PASS + 220, ms));
          for (let k = 0; k < 10; k++) {
            const u0 = (k / 10) * drawn;
            const u1 = ((k + 1) / 10) * drawn;
            const w = (u: number) => (0.005 + 0.016 * Math.sin(Math.PI * u)) * T * (1 + 0.6 * flare);
            seam.put(n++, bez(u0, -0.02, a), bez(u1, -0.02, b), w(u0), w(u1), 0.9, 1.05, 1.5, fade);
          }
        }
        // A pale scar on the ground under the foe, from the blow until the end.
        if (hit > 40) {
          const on = smooth(40, 120, hit) * (1 - smooth(650, end - impact, hit)) * 0.45;
          for (let k = 0; k < 6; k++) {
            const x = (u: number) => foe.x + dir * (-0.45 + 0.95 * u) * T;
            const w = (u: number) => (0.004 + 0.012 * Math.sin(Math.PI * u)) * T;
            seam.put(n++, a.set(x(k / 6), 0.02, foe.z + 0.12 + 0.05 * (k / 6)), b.set(x((k + 1) / 6), 0.02, foe.z + 0.12 + 0.05 * ((k + 1) / 6)), w(k / 6), w((k + 1) / 6), 1, 0.95, 0.85, on);
          }
        }
        seam.show(n, 1);
        seam.flush();

        // Metal dust: drawn to the blade's point through the charge, then grey grit drawn in and packed round the start of the cut.
        gather(light, D1, N1, 3, { k: clamp(ms / (release + 40)), to: tip, radius: 0.9 * T, turns: 0.6, size: 0.13 * T, color: DUST, frame: F.shard, tall: 0.7 * T, alpha: smooth(0, 120, ms) });
        gather(paint, D2, N2, 4, { k: clamp((ms - release - 60) / (impact - release)), to: head0, radius: 0.8 * T, turns: 0.9, size: 0.09 * T, color: GREY, frame: F.shard, tall: 0.6 * T, alpha: 0.95 });
        const pk = smooth(release + 100, impact - 30, ms);
        for (let k = 0; k < NK; k++) {
          const born = release + 80 + h(k, 0, 8) * 240;
          const on = smooth(born, born + 70, ms) * (1 - smooth(impact - 40, impact, ms));
          if (on <= 0.01) continue;
          const r = (0.06 + 0.2 * h(k, 1, 8)) * T * (1 - 0.6 * pk);
          const an = h(k, 2, 8) * 6.28 + ms / (160 + 120 * h(k, 3, 8));
          const bright = h(k, 4, 8) > 0.6 ? 1 : 0;
          paint.put(PACK + k, head0.x + Math.cos(an) * r, head0.y + Math.sin(an) * r * 0.8, head0.z + 0.05, (0.04 + 0.04 * h(k, 5, 8)) * T, bright ? 0.95 : GREY[0], bright ? 1 : GREY[1], bright ? 1.1 : GREY[2], on);
          paint.look(PACK + k, F.shard, an * 2);
        }
        // Glints at the point of the blade, then at the start of the cut, then riding the head of the sweep.
        for (let k = 0; k < 4; k++) {
          const at = ms < release + 100 ? tip : head0;
          const on = ms < release + 100 ? smooth(80, 200, ms) * (1 - smooth(release + 40, release + 100, ms)) : smooth(release + 160, release + 260, ms) * (1 - smooth(impact - 30, impact, ms));
          const tw = 0.5 + 0.5 * Math.sin(ms / 45 + k * 1.7);
          light.put(STARS + k, at.x + (h(k, 0, 5) - 0.5) * 0.12 * T, at.y + (h(k, 1, 5) - 0.5) * 0.12 * T, at.z + 0.1, (k ? 0.1 : 0.2) * T * (0.6 + 0.4 * tw), 1.1, 1.2, 1.5, on * (k ? 0.7 * tw : 0.75));
          light.look(STARS + k, F.star, ms / 300 + k);
        }
        const hd = clamp((hit + 40) / 80);
        bez(hd, 0.08, a);
        light.put(STARS + 4, a.x, a.y, a.z + 0.1, 0.16 * T, 1.5, 1.55, 1.7, hd > 0 && hd < 1 ? 0.9 : 0);
        light.look(STARS + 4, F.star, 0.3);

        // -- the sweep: the steel crescent drawn in 80 ms, its ghosts a beat behind; each is erased from its start (~220-320 ms) --
        const shine = -0.1 + 1.3 * clamp((hit + 20) / 200);
        arcs[0]!.set(hd * 1.06, -0.2 + 1.35 * smooth(70, 320, hit), hit > -40 ? 1 - smooth(230, 320, hit) : 0, shine);
        arcs[1]!.set(clamp((hit + 15) / 80) * 1.06, -0.2 + 1.35 * smooth(40, 250, hit), hit > -15 ? 0.7 * (1 - smooth(170, 250, hit)) : 0, shine - 0.15);
        arcs[2]!.set(clamp((hit - 5) / 80) * 1.06, -0.2 + 1.35 * smooth(20, 220, hit), hit > 5 ? 0.55 * (1 - smooth(140, 220, hit)) : 0, shine - 0.3);
        // The clang (one point, or both lips of the split): sparks thrown out, bits of steel and bronze falling and hopping.
        lips.forEach((p, i) => {
          const sec = (hit - i * 12) / 1000;
          clang(light, CLANG[i]!, NC, null, 0, 0, 11 + i * 5, sec, p, plus ? 0.62 : 0.72);
          const g = sec >= 0 ? Math.exp(-sec / 0.06) : 0;
          light.put(CLANG[i]!, p.x, p.y, p.z + 0.25, (0.14 + 0.2 * g) * T, 1.7, plus ? 1.05 : 1.6, plus ? 0.4 : 1.3, Math.max(g, 0.5 * (sec >= 0 ? 1 - smooth(0, 0.16, sec) : 0)));
          light.look(CLANG[i]!, F.star, 0.4 + i); // a small hard point: the clang's own glare is too wide for a held frame
          light.hide(CLANG[i]! + 1);
          const lean = dir * (plus ? 0.3 - i * 0.6 : 0.5);
          const low = new THREE.Vector3(p.x, 0.5 * p.y, p.z + 0.1);
          const oc = { sec, at: low, speed: 3.2, up: 1.2, size: 0.16 * T, color: CHIP, to: CHIP_COLD, frame: F.shard, rest: 0.75, lean };
          const ob = { sec: sec - 0.02, at: low, speed: 2.8, up: 1.5, size: 0.14 * T, color: BRASS, to: BRASS_COLD, frame: F.shard, rest: 0.7, lean };
          bounceShadows(paint, SH[i]!, NCH, 21 + i, oc, F.soft);
          bounceShadows(paint, SH[i]! + NCH, NCH, 41 + i, ob, F.soft);
          bounce(paint, CH[i]!, NCH, 21 + i, oc);
          bounce(paint, BR[i]!, NCH, 41 + i, ob);
        });
        const g = hit >= 0 ? Math.exp(-hit / 45) : 0;
        light.put(GLARE, mid.x, mid.y, mid.z + 0.3, (0.28 + 0.16 * g) * T, 1.6, 1.65, 1.8, 0.8 * g);
        light.look(GLARE, F.star, 0.4);
        light.put(GLARE + 1, mid.x, mid.y, mid.z + 0.3, 0.38 * T, 0.7, 0.85, 1.2, 0.4 * g);
        light.look(GLARE + 1, F.soft);
        // The star of the blow, on the cut where it meets the foe, the moment it lands: long sharp steel rays (painted, a dark rim
        // under a pale blade), a small white heart and a small light point (the hit stop holds this frame, so it stays small).
        const sb = hit + 15;
        const sOn = sb > 0 ? smooth(0, 25, sb) * (1 - smooth(80, 135, sb)) : 0;
        for (let k = 0; k < NR; k++) {
          const an = (k / NR) * 6.2832 + 0.3 + (h(k, 0, 13) - 0.5) * 0.4;
          const len = (0.4 + 0.28 * h(k, 1, 13)) * T * (k % 2 ? 0.7 : 1) * (0.55 + 0.45 * smooth(0, 30, sb)) * (1 - 0.35 * smooth(70, 135, sb));
          const x = mid.x + Math.cos(an) * len * 0.5;
          const y = mid.y + Math.sin(an) * len * 0.5;
          if (sOn <= 0.01) continue;
          paint.put(RAY + k, x, y, mid.z + 0.32, len * 1.1, 0.2, 0.24, 0.32, 0.9 * sOn);
          paint.look(RAY + k, F.streak, an, 0.36);
          paint.put(RAY + NR + k, x, y, mid.z + 0.33, len, 1.2, 1.22, 1.3, sOn);
          paint.look(RAY + NR + k, F.streak, an, 0.2);
        }
        paint.put(RAY + NR * 2, mid.x, mid.y, mid.z + 0.34, 0.2 * T, 1.2, 1.2, 1.25, sOn);
        paint.look(RAY + NR * 2, F.soft);
        light.put(STARS + 5, mid.x, mid.y, mid.z + 0.35, 0.22 * T, 1.5, 1.55, 1.7, 0.7 * sOn);
        light.look(STARS + 5, F.star, 0.8);
        // A few late sparks out of the line of the cut as it flares, and sparks lying on the ground going out one by one.
        burst(light, POP, NP, 31, { sec: (ms - PASS + 20) / 1000, at: mid, life: 0.42, speed: 3.6, up: 2.6, grav: 12, drag: 2, size: 0.11 * T, color: SPARK, to: [1.1, 0.6, 0.2], frame: F.streak, stretch: 0.05, spread: 0.12 });
        for (let k = 0; k < NE; k++) {
          const out1 = 220 + 520 * h(k, 0, 9);
          const on = smooth(60, 140, hit) * (1 - smooth(out1 - 60, out1, hit)) * (0.65 + 0.35 * Math.sin(ms / 35 + k * 2.3));
          light.put(EMB + k, foe.x + dir * (-0.5 + 1.1 * h(k, 1, 9)) * T, 0.03 * T, foe.z + 0.1 + 0.2 * h(k, 2, 9), (0.05 + 0.04 * h(k, 3, 9)) * T, EMBER[0], EMBER[1], EMBER[2], Math.max(0, on));
          light.look(EMB + k, F.star, k);
        }
        ring(hit / 300, hit > 0 ? 0.7 * (1 - smooth(140, 300, hit)) : 0);
        if (split) {
          // Shows by 200 ms, out from its middle, glowing low; burns hot under the cut, cools, and goes after the run-through.
          const heat = 0.3 + 0.08 * Math.sin(ms / 120) + 0.8 * pulse(ms, impact, 20, 220);
          split(easeOutBack(clamp((ms - 110) / 300)), smooth(110, 190, ms) * (1 - smooth(PASS + 100, PASS + 450, ms)), Math.min(1, heat));
        }
        light.flush();
        paint.flush();
      },
      dispose() {
        env.scene.remove(root);
        disposeTree(root);
      },
    };
  };
}

export const v6_126 = steelSlash(false);
export const v6_126_plus = steelSlash(true);
