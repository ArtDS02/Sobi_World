// v6_048 "Thiên Lôi Hỏa Vũ" (R4, docs/animation/vfx3d/v6/v6_048.md): fire and lightning on one foe, three beats. Charge: a large
// drop of molten fire (a lumpy sphere, dark cracked crust over glowing seams, tongues of flame licking up from behind its shell)
// flies on an arc from the caster to a spot over the foe and swells there; from the second ally a horizontal bolt runs out and
// stops just short of its shell, its tip sparking. Cast: the bolt breaks into two slashes across the drop and cuts it into three
// pieces stacked along their way down, two small ones below and the heavy one on top; each cut face is a molten cap with lightning
// crawling over it. Burst: the small pieces fall on the chest 210 ms apart (a short blast, sparks, a small ring); the heavy one
// lands at the feet and spreads into a fan of fire over the ground with a scorch and a wide ring. Fade: three streaks of fiery
// rain hang where the pieces fell, embers rise through the gaps between them, and the lightning runs back to its ally. Pure
// function of age; times come from V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { clamp, easeOut, easeOut3, smooth } from '../../effectParts';
import { HOT, RED, flame, type Flame } from '../../flameParts';
import { gather, h, rise } from '../../fxKit';
import { forked, lines } from '../../lines';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { BOLT, BOLT_HOT } from '../../stormParts';
import { rewindGuard } from './oceanStormParts';
import { splitHits } from './splitEmberHits';
import { emberDrop } from './splitEmberParts';

/** One foe, so no delay between targets (v6Gap of this key); the three beats are BEAT ms apart. */
export const GAP = 0;
const BEAT = 210;
/** The two cuts (ms) and where they cross the drop (its own units, -1 bottom .. 1 top). */
const CUT_AT = [1080, 1190] as const;
const CUT_Y = [-0.35, 0.2] as const;
/** Ms each piece takes to fall (small, small, heavy). */
const FALL = [90, 90, 110] as const;
const deg = (d: number) => (d * Math.PI) / 180;
/** Angles of the tongues round each piece (0 = straight up). */
const TONGUES = [[-45, 5, 50], [-50, 0, 45], [-70, -42, -14, 14, 42, 70]].map((l) => l.map(deg));

function splitEmber(): Vfx3dFactory {
  const track = V6_TRACKS.get('v6_048')!;
  const { release, impact, end } = track;
  const HITS = [0, 1, 2].map((k) => impact + k * BEAT);
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const foe = env.struck[0]!.clone().setY(0);
    const dir = Math.sign(foe.x - env.from.x) || 1;
    const other = env.friends.find((f) => f.distanceTo(env.from) > 0.3);
    const src = other ? other.clone().setY(0) : env.from.clone().setX(env.from.x - dir * 0.8 * T);
    const A = new THREE.Vector3(src.x + dir * 0.3 * T, 0.8 * T, src.z + 0.1);
    // The drop: 1.2 tall across (the upper size of a one-foe blow); hung a little behind the foe so on screen it clears the head.
    // (`tall` is the caster's height; a foe is shorter, so heights are kept under the design's 1.5 tall to stay in the frame.)
    const R = 0.34 * T;
    // Nudged a quarter tall toward the caster so it never sits on a unit standing behind the foe.
    const C = new THREE.Vector3(foe.x - dir * 0.25 * T, 1.0 * T, foe.z - 0.25);
    // The pieces line up along their way down, the heavy one up and back toward the caster, 0.2 tall apart.
    const s = new THREE.Vector3(dir * 0.7, -0.71, 0).normalize();
    const g = 0.2 * T;
    const d1 = 0.55 * R;
    const d2 = d1 - 0.9 * R - g;
    const d3 = d2 - 1.15 * R - g;
    const P = [
      { r: 0.45, d: d1, lo: [-2, -2], hi: [CUT_Y[0], 0.4], t: CUT_AT[0], cap: CUT_AT[0] },
      { r: 0.45, d: d2, lo: [CUT_Y[0], -0.6], hi: [CUT_Y[1], 0.5], t: CUT_AT[1], cap: CUT_AT[0] },
      { r: 0.7, d: d3, lo: [CUT_Y[1], -0.55], hi: [2, 2], t: CUT_AT[1], cap: CUT_AT[1] },
    ].map((x, i) => ({ ...x, mesh: emberDrop(root, 3.7), tongues: TONGUES[i]!.map((_, j) => flame(root, i * 7 + j)) as Flame[] }));
    const MOUTH = new THREE.Vector3(env.from.x + dir * 0.45 * T, 0.8 * T, env.from.z + 0.1);
    const CTRL = new THREE.Vector3((MOUTH.x + C.x) / 2, Math.max(MOUTH.y, C.y) + 1.1 * T, (MOUTH.z + C.z) / 2);
    const FLY = [40, 560] as const;
    const bez = (u: number, out: THREE.Vector3) => {
      const v = 1 - u;
      return out.set(v * v * MOUTH.x + 2 * v * u * CTRL.x + u * u * C.x, v * v * MOUTH.y + 2 * v * u * CTRL.y + u * u * C.y, v * v * MOUTH.z + 2 * v * u * CTRL.z + u * u * C.z);
    };
    const flyU = (ms: number) => clamp((ms - FLY[0]) / (FLY[1] - FLY[0])) ** 0.85;
    /** The whole drop: its centre (arc, then hung in place with a slow bob, x/z fixed) and its radius. */
    const core = (ms: number, out: THREE.Vector3) => {
      if (ms < FLY[1]) bez(flyU(ms), out);
      else out.copy(C).setY(C.y + 0.03 * T * Math.sin((ms - FLY[1]) / 150));
      return 0.35 * R + 0.3 * R * smooth(FLY[0], FLY[1], ms) + 0.35 * R * easeOut(clamp((ms - FLY[1]) / (release - FLY[1])));
    };
    const hits = splitHits(root, { foe, at: HITS, T, U: env.unit, q, dir });
    const bolts = lines(root, 1100);
    bolts.mesh.renderOrder = 10;
    // Light: embers drawn in, the flight's trail, a warm glow behind each piece, the bolt's tip, fall trails, rain, rising embers.
    const NG = Math.round(30 * q) + 8;
    const NT = 12;
    const NR = Math.round(8 * q) + 5;
    const NE = Math.round(14 * q) + 12;
    const [I_T, I_GL, I_TIP, I_FT, I_R, I_E] = [NG, NG + NT, NG + NT + 4, NG + NT + 6, NG + NT + 6 + 3 * 6, NG + NT + 6 + 3 * 6 + 3 * NR];
    const light = quads(root, I_E + NE, true, F.ember);
    const reset = rewindGuard(root);
    const c = new THREE.Vector3();
    const [a, b, v] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const rest = P.map((x) => C.clone().addScaledVector(s, x.d));
    const target = [new THREE.Vector3(foe.x - dir * 0.05 * T, 0.27 * T, foe.z + 0.2), new THREE.Vector3(foe.x + dir * 0.05 * T, 0.24 * T, foe.z + 0.2), new THREE.Vector3(foe.x, 0.15 * T, foe.z + 0.3)];
    const pose = P.map(() => ({ c: new THREE.Vector3(), sphere: new THREE.Vector3(), r: 0, fall: 0, on: 0 }));

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        const Rn = core(ms, c);
        const heat = 0.7 + 0.3 * smooth(200, release, ms) + 0.2 * smooth(CUT_AT[0] - 20, CUT_AT[0] + 60, ms);
        // -- the pieces: one whole drop until the cuts, then each moves to its place, shrinks and rounds, keeping a molten cap --
        P.forEach((x, i) => {
          const k = easeOut3(clamp((ms - x.t) / 260));
          const yc0 = (Math.max(x.lo[0]!, -1) + Math.min(x.hi[0]!, 1)) / 2;
          const p = pose[i]!;
          p.c.set(c.x, c.y + yc0 * Rn, c.z).lerp(b.copy(rest[i]!).setY(rest[i]!.y + c.y - C.y), k);
          p.r = Rn * (1 + (x.r - 1) * k);
          const lo = x.lo[0]! + (x.lo[1]! - x.lo[0]!) * k;
          const hi = x.hi[0]! + (x.hi[1]! - x.hi[0]!) * k;
          // The fall: accelerating from its place onto the foe, pulled into a long drop; gone the moment it lands.
          const t0 = HITS[i]! - FALL[i]!;
          const u = clamp((ms - t0) / FALL[i]!);
          p.fall = u;
          if (u > 0) p.c.lerp(target[i]!, u * u);
          p.on = ms < HITS[i]! ? smooth(FLY[0] - 30, FLY[0] + 40, ms) : 0;
          v.copy(target[i]!).sub(rest[i]!).normalize().multiplyScalar(u > 0 ? 0.5 + 1.1 * u : 0);
          if (ms < FLY[1]) bez(Math.min(1, flyU(ms) + 0.02), v).sub(c).normalize().multiplyScalar(0.5 * (1 - smooth(FLY[1] - 160, FLY[1], ms)));
          const capHeat = smooth(x.cap - 10, x.cap + 50, ms) * (0.85 + 0.15 * Math.sin(ms / 40 + i * 2));
          x.mesh.set({ x: p.c.x, y: p.c.y, z: p.c.z, r: p.r, lo, hi, sec, heat: heat * (1 + 0.15 * u), cap: capHeat, fade: p.on, vel: v });
          p.sphere.copy(x.mesh.mesh.position);
          // Tongues of flame from behind the shell (their feet hidden by it); while it falls they stream up behind it.
          const grow = i === 2 ? smooth(150, 520, ms) : smooth(x.t, x.t + 140, ms);
          x.tongues.forEach((f, j) => {
            const th = TONGUES[i]![j]! * (1 - 0.8 * u);
            const r = p.r;
            const fl = 0.85 + 0.2 * Math.sin(sec * 11 + j * 2.3 + i);
            // Standing up (not radial), feet inside the shell, so the drop burns rather than bristles.
            f.mesh.position.set(p.sphere.x + Math.sin(th) * 0.68 * r * dir, p.sphere.y + Math.cos(th) * 0.45 * r, p.sphere.z - 0.35 * r);
            f.mesh.rotation.set(-0.35, 0, -th * dir * 0.15);
            f.set(r * (0.95 - 0.4 * u), r * (0.55 + 0.25 * h(j, i, 4)) * (1 + 2 * u) * fl, sec * 1.5 + j + i * 3, grow * p.on, 0.25 * Math.sin(sec * 6 + j));
          });
          // A warm glow behind the piece, so its dark crust reads on the night sky.
          light.put(I_GL + i, p.sphere.x, p.sphere.y, p.sphere.z - 0.5 * p.r - 0.1, 2.3 * p.r, 1.0, 0.42, 0.1, 0.3 * p.on * (i === 2 || k > 0.2 ? 1 : 0.6));
          light.look(I_GL + i, F.soft);
          // The fall's trail: streaks of fire behind it.
          for (let m = 0; m < 6; m++) {
            const j = I_FT + i * 6 + m;
            const uu = u - 0.12 * (m + 1);
            if (u <= 0 || p.on <= 0 || uu < -0.3) {
              light.hide(j);
              continue;
            }
            a.copy(rest[i]!).lerp(target[i]!, Math.max(0, uu) ** 2);
            light.put(j, a.x, a.y, a.z, (0.22 - 0.025 * m) * T * (i === 2 ? 1.4 : 1), 1.2, 0.55, 0.12, 0.7 * (1 - m / 6));
            light.stretch(j, 0, 0.12 * T * (i === 2 ? 1.6 : 1), 0);
            light.look(j, F.streak, 0, 0.5);
          }
        });

        // -- charge: embers drawn into the drop as it swells, and its trail over the arc --
        gather(light, 0, NG, 14, { k: smooth(380, release + 60, ms), to: c, radius: 1.5 * T, turns: 1.1, size: 0.09 * T, color: HOT, frame: F.ember, alpha: 0.9, tall: 1.2 * T });
        for (let m = 0; m < NT; m++) {
          const t = ms - 16 * (m + 1);
          if (t < FLY[0] || ms > FLY[1] + 120) {
            light.hide(I_T + m);
            continue;
          }
          bez(flyU(t), a);
          light.put(I_T + m, a.x, a.y, a.z, (0.3 - 0.018 * m) * T, 1.2, 0.5, 0.1, 0.6 * (1 - m / NT) * (1 - smooth(FLY[1], FLY[1] + 120, ms)));
          light.look(I_T + m, F.flame, m);
        }

        // -- lightning: from the ally to just short of the shell; two slashes across it; crawling over the cut faces; back home --
        let n = 0;
        const st = Math.floor(ms / 45);
        const stop = b.set(C.x - dir * (R + 0.22 * T), C.y - 0.25 * R, C.z + 0.1);
        const feed = smooth(220, 300, ms) * (1 - smooth(CUT_AT[1] + 160, CUT_AT[1] + 300, ms));
        if (feed > 0.01) {
          const tip = v.copy(A).lerp(stop, easeOut(clamp((ms - 240) / 460)));
          n = forked(bolts, n, A, tip, st, { width: 0.065, color: BOLT, forks: 3, jag: 0.1, gain: feed * (0.85 + 0.25 * h(st, 1, 2)) });
          const flick = 0.75 + 0.25 * h(st, 2, 2);
          light.put(I_TIP, tip.x, tip.y, tip.z + 0.05, 0.45 * T, 1.2, 1.05, 0.55, 0.55 * feed * flick);
          light.look(I_TIP, F.star, st * 0.7);
          light.put(I_TIP + 1, tip.x, tip.y, tip.z, 0.4 * T, 1.0, 0.85, 0.4, 0.35 * feed);
          light.look(I_TIP + 1, F.soft);
        }
        CUT_AT.forEach((t, k) => {
          const life = ms - (t - 40);
          if (life < 0 || life > 320) return;
          const gain = (life < 60 ? 1.3 : 1 - 0.6 * smooth(60, 320, life)) * (0.8 + 0.3 * h(st, k, 5));
          const y = C.y + CUT_Y[k]! * R;
          a.set(stop.x, y + 0.05 * T, C.z + 0.25);
          b.set(C.x + dir * (R + 0.22 * T), y - 0.05 * T, C.z + 0.25);
          n = forked(bolts, n, a, b, st * 5 + k * 13, { width: 0.1, color: BOLT_HOT, forks: 4, jag: 0.08, reveal: clamp(life / 40 + 0.15), gain });
        });
        // Arcs on the molten caps until each piece falls.
        P.forEach((x, i) => {
          const p = pose[i]!;
          if (ms < x.cap + 30 || p.on <= 0 || p.fall > 0.3) return;
          const caps = i === 1 ? [-1, 1] : [i === 0 ? 1 : -1];
          for (const side of caps) {
            const yy = side > 0 ? Math.min(1, x.hi[0]! + (x.hi[1]! - x.hi[0]!) * clamp((ms - x.t) / 260)) : Math.max(-1, x.lo[0]! + (x.lo[1]! - x.lo[0]!) * clamp((ms - x.t) / 260));
            const rho = Math.sqrt(Math.max(0, 1 - yy * yy)) * p.r * 0.9;
            const an = h(st, i, side + 3) * 6.2832;
            a.set(p.sphere.x + Math.cos(an) * rho, p.sphere.y + yy * p.r + 0.02, p.sphere.z + Math.sin(an) * rho * 0.6);
            b.set(p.sphere.x - Math.cos(an + 0.5) * rho, a.y, p.sphere.z - Math.sin(an + 0.5) * rho * 0.6);
            n = forked(bolts, n, a, b, st * 3 + i * 7 + side, { width: 0.04, color: BOLT_HOT, forks: 2, jag: 0.25, gain: 1.1 * (1 - smooth(0.1, 0.3, p.fall)) }, 1);
          }
        });
        // Home: from 2200 the bolt's head runs back from over the foe to the ally and dies.
        const back = smooth(2160, 2240, ms) * (1 - smooth(2800, 2980, ms));
        if (back > 0.01) {
          const tip = v.set(foe.x - dir * 0.4 * T, 0.7 * T, foe.z + 0.1).lerp(A, smooth(2220, 2900, ms) ** 1.3);
          n = forked(bolts, n, A, tip, st, { width: 0.07, color: BOLT, forks: 2, jag: 0.12, gain: back * (0.85 + 0.25 * h(st, 3, 2)) });
          light.put(I_TIP + 1, tip.x, tip.y, tip.z, 0.45 * T, 1.0, 0.9, 0.45, 0.45 * back);
          light.look(I_TIP + 1, F.star, st);
        }
        n = hits.update(ms, bolts, n);

        // -- fade: three streaks of fiery rain where the pieces fell (over the head only), embers rising through their gaps --
        const rain = (k: number) => smooth(HITS[k]! - 20, HITS[k]! + 60, ms) * (1 - smooth(2300 + 60 * k, 2950, ms));
        for (let k = 0; k < 3; k++) {
          for (let m = 0; m < NR; m++) {
            const j = I_R + k * NR + m;
            const ph = (ms / 330 + h(m, 0, k + 20)) % 1;
            const top = a.copy(rest[k]!).setY(rest[k]!.y + 0.3 * T);
            const y = top.y + (0.6 * T - top.y) * ph;
            const al = rain(k) * smooth(0, 0.15, ph) * (1 - smooth(0.75, 1, ph));
            if (al <= 0.01) {
              light.hide(j);
              continue;
            }
            const f = (top.y - y) / Math.max(0.01, top.y - target[k]!.y);
            light.put(j, top.x + (target[k]!.x - top.x) * f + (h(m, 1, k) - 0.5) * 0.12 * T, y, top.z + (target[k]!.z - top.z) * f, 0.26 * T, 1.35, 0.55, 0.1, al);
            light.stretch(j, 0, -0.35 * T, 0);
            light.look(j, F.streak, 0, 0.5);
          }
        }
        rise(light, I_E, NE, 31, { sec: (ms - HITS[2]! - 80) / 1000, dur: 0.6, life: 1.0, at: (_b, k) => a.set((rest[k % 2]!.x + rest[k % 2 + 1]!.x) / 2, 0.55 * T + 0.2 * T * h(k, 9, 31), (rest[0]!.z + foe.z) / 2), rise: 1.5 * T, jitter: 0.12 * T, size: 0.08 * T, color: HOT, to: RED, frame: F.ember, sway: 0.06 * T });
        bolts.show(n, 1);
        bolts.flush();
        light.flush();
      },
      dispose() {
        env.scene.remove(root);
        disposeTree(root);
      },
    };
  };
}

export const v6_048 = splitEmber();
