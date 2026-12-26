// v6_041 "Lụa Lửa Khai Hoa" (R4, docs/animation/vfx3d/v6/v6_041.md): a flower cut from fire-silk hangs behind the foes' row, high
// over their heads, its cup tipped toward the eye. Charge: one band of orange silk appears there and rolls round a hollow middle
// (nearly two turns, a rose of cloth), growing, its crimson reverse showing as it turns, embers drifting round it. Cast: petals of
// silk unfold out of the roll in two overlapping rings, each a curved scoop rising from the rim and curling out at the tip; fire
// catches along every petal's outer hem (white-gold at the foot, red at the torn top); soft dark streaks on the ground point from
// under the flower to each foe. Burst: the flower flares open from its heart; for each foe in turn (100 ms apart) a petal of the
// inner ring tears loose, flips over (gold face to crimson) and lands standing beside it, bursting into flame as a blast goes off
// on the foe, the last the largest. Fade: the petals burn away from the tip behind a charred band and a gold rim, rising and
// thinning to burning strips, smoke and staggered falling embers; the rolled heart goes out last. `_plus`: the first two foes
// smoulder on coal from the start; their petals keep coal grains at the root, fly back to the caster and close into a green silk
// bud over its shoulder, which opens as heal pluses rise. Pure function of age; times come from V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { clamp, easeOutBack, smooth } from '../../effectParts';
import { HOT, RED, smokeUp } from '../../flameParts';
import { burst, h, pulse } from '../../fxKit';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { rewindGuard } from './oceanStormParts';
import { healBud } from './silkBloomBud';
import { foeHits, LANDED, landSpots } from './silkBloomHits';
import { hemFire, silk, type HemFire, type Silk } from './silkBloomParts';
import { coilLocal, fitCup, petalLocal, petalWidth, world, type Coil, type Petal } from './silkBloomShape';
import { slots } from './steelFireKit';

/** Delay between one foe's hit and the next (v6Gap of this key). */
const GAP = 100;
const SEGS = 22;
/** Ms a petal takes to burn away; ms a torn petal takes from the flower to its foe. */
const BURN = 780;
/** The inner ring burns longer: its last strips and the heart are what is left at the end. */
const BURN_IN = 950;
const DROP = 220;
/** How far the flower flares open at the burst (rise lowered, radians). */
const FLARE = 0.22;

interface Band {
  d: Petal;
  s: Silk;
  fire: HemFire;
  inner: boolean;
  /** Foe index of a torn petal, −1 otherwise; when it starts to burn away. */
  foe: number;
  burn: number;
}

function silkBloom(plus: boolean): Vfx3dFactory {
  const track = V6_TRACKS.get(plus ? 'v6_041_plus' : 'v6_041')!;
  const { release, impact, end } = track;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const foes = env.struck.map((p) => p.clone().setY(0));
    const N = foes.length;
    const mx = foes.reduce((s, f) => s + f.x, 0) / N;
    const dir = mx >= env.from.x ? 1 : -1;
    const hitAt = (i: number) => impact + i * GAP;
    const comes = (i: number) => plus && i < 2;
    // Two rings: nine long spread petals outside, seven short upright ones inside, set between them.
    const defs: (Petal & { inner: boolean })[] = [
      ...Array.from({ length: 9 }, (_, j) => ({ th: j * 0.698 + 0.17, root: 0.12, len: 1, rise: 0.72, curl: 1.05, wide: 0.2, inner: false })),
      ...Array.from({ length: 7 }, (_, j) => ({ th: j * 0.898 + 0.52, root: 0.1, len: 0.6, rise: 1.15, curl: 0.85, wide: 0.15, inner: true })),
    ];
    // Torn petals: inner ones at the back on the foes' side (their gold face shows), so the flip to crimson reads on the way down.
    const pick = defs.map((d, k) => ({ k, d })).filter((x) => x.d.inner).sort((a, b) => dir * Math.cos(b.d.th) - Math.sin(b.d.th) - (dir * Math.cos(a.d.th) - Math.sin(a.d.th)));
    const torn = new Map(pick.slice(0, N).map((x, i) => [x.k, i]));
    const order = [4, 0, 6, 2, 8, 1, 5, 3, 7];
    const bands: Band[] = defs.map((d, k) => {
      const foe = torn.get(k) ?? -1;
      const s = silk(root, SEGS, k + 1);
      const fire = hemFire(root, 20, k + 3);
      // Back petals first, then the heart, then the front ones: the cup overlaps itself as it would.
      s.mesh.renderOrder = 4 + (d.inner ? 0.25 : 0) + (Math.sin(d.th) > 0 ? 0.6 + (d.inner ? -0.45 : 0.3) : 0) + 0.01 * Math.sin(d.th);
      fire.mesh.renderOrder = s.mesh.renderOrder + 0.005;
      // Inner petals brighter than the outer ring; both dark deep in the cup.
      s.look(d.inner ? 1.2 : 0.95, d.inner ? 0.6 : 0.75);
      // Burning away starts round the last blow, the petals one by one (outer ring first, the inner ring after).
      return { d, s, fire, inner: d.inner, foe, burn: d.inner ? 1850 + 35 * (k % 7) : 1700 + 22 * order[k]! };
    });
    const heart = silk(root, 64, 40);
    heart.mesh.renderOrder = 4.5;
    heart.look(1, 0, -0.5);
    // Two turns round a hollow middle, the band twisting one and a half times so its crimson reverse shows where it turns over.
    const heartCoil: Coil = { outer: 0.5, inner: 0.16, band: 0.1, turns: 2, spin: 0, rise: 0.45, twist: 2, phase: 0.6 };
    // Fit to the frame: the full bloom (flared, its hem fire) and the largest coil, sampled.
    const pts: THREE.Vector3[] = [];
    const c0 = new THREE.Vector3();
    const s0 = new THREE.Vector3();
    for (const d of defs)
      for (const u of [0.3, 0.6, 0.85, 1]) {
        petalLocal(d, 1.05, FLARE, 0, u, c0, s0);
        const w = d.wide * petalWidth(u);
        pts.push(c0.clone().addScaledVector(s0, w), c0.clone().addScaledVector(s0, -w), c0.clone().setZ(c0.z + 0.2));
      }
    for (let k = 0; k <= 16; k++) pts.push(coilLocal({ ...heartCoil, outer: 0.66, band: 0.12 }, k / 16, c0, s0).clone().setZ(c0.z + 0.17));
    const cup = fitCup({ pts, width: 1.12, top: 0.64, foes, others: [env.from, ...env.friends], tall: T, dir });
    const S = cup.s;
    const lands = landSpots(foes, T, dir);
    const hits = foeHits(root, { foes, lands, hub: cup.hub, T, dir, q, hitAt, release, end, coal: comes });
    // The bud: over the caster's shoulder, a little behind it (the 3D layer is drawn over the sprites).
    const bud = new THREE.Vector3(env.from.x - dir * 0.08 * T, 1.0 * T, env.from.z - 0.25);
    const heal = plus ? healBud(root, T, dir) : null;

    const L = slots();
    const NE = Math.round(40 * q) + 10;
    const EMB = L.take(NE);
    const HALO = L.take(3);
    const NF = Math.round(8 * q) + 3;
    const FALL = bands.map(() => L.take(NF));
    const HFALL = L.take(NF * 2);
    const GRAIN = L.take(8);
    const light = quads(root, L.used, true, F.ember);
    const D = slots();
    const NS = Math.round(6 * q) + 3;
    const SMOKE = bands.map(() => D.take(NS));
    const CSMOKE = D.take(NS);
    const paint = quads(root, D.used, false, F.smoke);
    const reset = rewindGuard(root);
    const p = new THREE.Vector3();
    const p2 = new THREE.Vector3();
    const a1 = new THREE.Vector3();
    const a2 = new THREE.Vector3();
    const w1 = new THREE.Vector3();
    const w2 = new THREE.Vector3();
    const way = new THREE.Vector3();
    const UP = new THREE.Vector3(0, 1, 0);
    const toCam = new THREE.Vector3(0, 0.55, 0.84);
    const hubTop = world(cup, 0, 0, 0.18, new THREE.Vector3());

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        const show = smooth(80, 320, ms);
        const boom = easeOutBack(clamp((ms - impact + 120) / 220));
        const grow = 0.78 * smooth(release - 60, release + 560, ms) + 0.22 * boom;
        const flare = FLARE * boom;
        const fire = smooth(release + 120, release + 420, ms);

        // -- the rolled heart: grows in place through the charge, tightens to the flower's heart as the petals unfold --
        const shrink = smooth(release - 40, release + 600, ms);
        heartCoil.outer = (0.3 + 0.36 * smooth(60, release, ms)) * (1 - shrink) + 0.17 * shrink;
        heartCoil.band = 0.1 - 0.03 * shrink;
        heartCoil.inner = 0.16 - 0.1 * shrink;
        heartCoil.phase = 0.6 + 0.8 * sec;
        const hb = smooth(2500, 2950, ms);
        // Going out: the heart unwinds upward into a thin burning curl (never a flat ring left standing).
        const unw = smooth(2150, 2700, ms);
        heartCoil.rise = 0.45 - 0.25 * shrink + 0.9 * unw;
        heartCoil.outer += 0.08 * unw;
        heartCoil.spin = 0.9 * sec + 1.6 * shrink + 1.5 * unw;
        heart.pose((u, c, sd) => {
          coilLocal(heartCoil, u, c, sd);
          world(cup, c.x, c.y, c.z, c);
          const { x, y, z } = sd;
          // Turned so the gold face is inside the roll and the crimson one outside.
          sd.copy(cup.ex).multiplyScalar(-x).addScaledVector(cup.ez, -y).addScaledVector(cup.ay, -z);
        }, (u) => heartCoil.band * S * (0.75 + 0.25 * Math.sin(Math.PI * u)) * (1 - 0.75 * unw), () => -0.25);
        heart.set(sec, show, hb, 0, (0.55 + 0.35 * smooth(300, release, ms)) * (1 - 0.5 * unw));
        const glowA = show * (1 - smooth(2450, 2950, ms));
        light.put(HALO, hubTop.x, hubTop.y, hubTop.z + 0.2, (0.5 + 0.2 * shrink) * S, 1.2, 0.68, 0.22, 0.3 * glowA * (0.85 + 0.15 * Math.sin(ms / 90)));
        light.look(HALO, F.soft);
        // The flare from the heart: a short gold swell, small and quick.
        light.put(HALO + 1, hubTop.x, hubTop.y, hubTop.z + 0.25, 0.8 * S, 1.3, 0.8, 0.32, 0.38 * pulse(ms, impact - 120, 50, 140));
        light.look(HALO + 1, F.soft);
        smokeUp(paint, CSMOKE, NS, 5, (ms - 2600) / 1000, hubTop, 0.25 * S, 0.45);
        burst(light, HFALL, NF * 2, 6, { sec: (ms - 2560) / 1000, at: hubTop, life: 1.1, speed: 0.6, up: 0.4, grav: 2.4, drag: 1, size: 0.08 * T, color: HOT, to: RED, frame: F.ember, spread: 0.4 });

        // -- the petals --
        bands.forEach((b, m) => {
          const d = b.d;
          const i = b.foe;
          const keep = i >= 0 && comes(i);
          const burn = keep ? 0 : smooth(b.burn, b.burn + (b.inner ? BURN_IN : BURN), ms);
          const g = grow * (b.inner ? smooth(release + 40, release + 420, ms) : 1) * (1 + 0.08 * burn);
          const fade = show * smooth(release - 60, release + 180, ms) * (1 - smooth(0.8, 1, burn));
          const breathe = 0.05 * Math.sin(sec * 2.6 + m * 1.3);
          const rise = 0.35 * T * burn ** 0.9;
          let pose = (u: number, c: THREE.Vector3, sd: THREE.Vector3) => {
            petalLocal(d, g, flare - breathe, 0.6 * burn, u, c, sd);
            // Burning petals come loose: they drift out from the heart as they rise.
            c.x *= 1 + 0.4 * burn ** 0.6;
            c.y *= 1 + 0.4 * burn ** 0.6;
            const sx = sd.x;
            const sy = sd.y;
            c.z += 0.03 * u * Math.sin(u * 7 - sec * 5.5 + m);
            world(cup, c.x, c.y, c.z, c).addScaledVector(UP, rise * (0.4 + 0.6 * u));
            sd.copy(cup.ex).multiplyScalar(sx).addScaledVector(cup.ez, sy);
          };
          let wide = (u: number) => d.wide * S * g * petalWidth(u) * (1 - 0.9 * burn ** 0.65);
          let cupK = 0.45;
          let tint = 0;
          let heat = Math.max(fire * (0.6 + 0.4 * boom), burn);
          let alpha = fade;
          let fireTall = (0.11 + 0.04 * boom) * T * (1 + 0.3 * smooth(0, 0.2, burn));
          let fireA = fire * (1 - smooth(0.15, 0.5, burn));
          if (i >= 0) {
            // A torn petal: falls, flips and lands standing beside its foe; it blazes there (or, `_plus`, flies home into a bud).
            const ti = hitAt(i);
            const f = clamp((ms - (ti - DROP - 40)) / DROP);
            const fe = f * f * (3 - 2 * f);
            const back = keep ? clamp((ms - 1990 - 60 * i) / 330) : 0;
            const be = back * back * (3 - 2 * back);
            const side = Math.sign(lands[i]!.x - foes[i]!.x) || -dir;
            const flowerPose = pose;
            pose = (u, c, sd) => {
              if (fe <= 0) return flowerPose(u, c, sd);
              flowerPose(u, a1, w1);
              // Standing low beside the foe, leaning away from it, its crimson back to the camera.
              a2.copy(lands[i]!).addScaledVector(p2.set(side * 0.35, 1, 0.05).normalize(), (LANDED - 0.14) * T * u).addScaledVector(toCam, 0.05 * T * Math.sin(Math.PI * u));
              w2.set(1, 0, 0);
              if (be > 0) {
                // Home: up and back over the caster, folding into the bud on its shoulder.
                p.copy(bud).addScaledVector(UP, 0.42 * T * u);
                a2.lerp(p, be).addScaledVector(UP, 1.2 * T * Math.sin(Math.PI * be));
              }
              c.copy(a1).lerp(a2, fe).addScaledVector(UP, 0.7 * T * Math.sin(Math.PI * fe) * (1 - u * 0.3));
              // The flip: the across line turns through the view on the way down.
              sd.copy(w1).lerp(w2, fe).addScaledVector(toCam, 1.6 * Math.sin(Math.PI * fe));
            };
            const flowerW = wide;
            wide = (u) => flowerW(u) * (1 - fe) + fe * T * (be > 0 ? 0.08 * (0.55 + 0.45 * Math.sin(Math.PI * u)) : 0.11 * petalWidth(u)) * (1 - 0.7 * (keep ? 0 : smooth(ti + 20, ti + 150, ms)));
            cupK = 0.45 + 0.4 * be;
            // A landed petal burns out fast: down and gone within about 120 ms of its blow.
            const own = keep ? 0 : smooth(ti + 20, ti + 150, ms);
            const blaze = smooth(ti - 60, ti, ms) * (1 - smooth(ti + 40, ti + 110, ms));
            heat = Math.max(heat * (1 - fe), fe * (1 - be), own);
            tint = smooth(0.2, 0.9, back);
            // Home petals melt into the bud as they reach it.
            alpha = show * (1 - smooth(0.8, 1, own)) * (keep ? 1 - smooth(0.75, 1, back) : 1);
            fireTall = fe > 0 ? (0.05 + 0.09 * blaze) * T : fireTall;
            fireA = fe > 0 ? (1 - smooth(0.3, 0.7, own)) * (1 - tint) * Math.max(blaze, 0.4 * (1 - be)) : fireA;
            b.s.set(sec + m, alpha, own, tint, heat);
            if (keep) {
              // Coal grains held at the petal's root from the hit until the bud closes.
              const gr = smooth(ti - 20, ti + 40, ms) * (1 - smooth(2300, 2420, ms));
              for (let k = 0; k < 4; k++) {
                pose(0.05 + 0.06 * k, p, way);
                light.put(GRAIN + i * 4 + k, p.x + (h(k, 1, i) - 0.5) * 0.1 * T, p.y + 0.03 * T, p.z + 0.05, (0.11 + 0.05 * h(k, 2, i)) * T, 1.5, 0.45 + 0.3 * h(k, 3, i), 0.12, gr * (0.75 + 0.25 * Math.sin(ms / 70 + k * 2)));
              }
            }
          } else b.s.set(sec + m, alpha, burn, tint, heat);
          b.s.pose(pose, wide, () => cupK);
          const tg = 3 + 4 * d.len;
          b.fire.pose((t, foot, w) => b.s.edge(t, 0.32, foot, w), (t) => fireTall * (0.55 + 0.45 * Math.sin(Math.PI * t)) * (0.85 + 0.3 * h(Math.floor(t * 6), m, 3)));
          b.fire.set(sec * 1.2 + m, fireA * alpha, tg);
          const sb = keep ? -9 : (ms - (i >= 0 ? hitAt(i) + 60 : b.burn) - 120) / 1000;
          pose(0.6, p, way);
          smokeUp(paint, SMOKE[m]!, NS, 10 + m, sb, p, 0.25 * S, 0.4);
          pose(0.9, p2, way);
          burst(light, FALL[m]!, NF, 20 + m, { sec: sb + 0.02, at: p2, life: 1.1, speed: 0.6, up: 0.3, grav: 2.4, drag: 1, size: 0.08 * T, color: HOT, to: RED, frame: F.ember, spread: 0.45 });
        });

        // Embers drifting round the roll while it winds and opens.
        const drift = smooth(60, 320, ms) * (1 - smooth(impact - 300, impact, ms));
        for (let k = 0; k < NE; k++) {
          if (drift <= 0.01) {
            light.hide(EMB + k);
            continue;
          }
          const an = heartCoil.spin * (0.8 + 0.4 * h(k, 1, 9)) - h(k, 2, 9) * 6.28;
          const r = (heartCoil.outer + 0.08 + 0.25 * h(k, 0, 9) + 0.4 * grow) * (1 + 0.12 * Math.sin(sec * 3 + k));
          world(cup, Math.cos(an) * r, Math.sin(an) * r * 0.6, 0.05 + 0.4 * h(k, 3, 9) + 0.1 * Math.sin(sec * 2 + k), p);
          light.put(EMB + k, p.x, p.y, p.z, (0.06 + 0.05 * h(k, 4, 9)) * T, 1.4, 0.6, 0.15, drift * (0.45 + 0.45 * Math.sin(ms / 60 + k * 1.3)));
          light.look(EMB + k, F.ember, k);
        }

        hits.update(ms);
        // `_plus`: the two home petals fold into a green bud on the caster's shoulder; it opens and lets heal pluses go.
        if (heal) {
          const bg = smooth(2250, 2330, ms) * (1 - smooth(3250, 3480, ms));
          heal.update(sec, bud, smooth(2240, 2420, ms), smooth(2760, 3020, ms), bg, env.from, (ms - 2760) / 1000);
          light.put(HALO + 2, bud.x, bud.y + 0.25 * T, bud.z + 0.1, 0.6 * T, 0.5, 1.2, 0.45, 0.25 * bg);
          light.look(HALO + 2, F.soft);
        } else light.hide(HALO + 2);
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

export const v6_041 = silkBloom(false);
export const v6_041_plus = silkBloom(true);
