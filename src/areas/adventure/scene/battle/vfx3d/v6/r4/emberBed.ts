// v6_044 "Rừng Hoa Rực Cháy" (R4, docs/animation/vfx3d/v6/v6_044.md), drawn with the plant and flame parts. Charge: green roots
// (round painted stems) creep over the ground from the caster's feet toward every foe while an orange ember flies in from the
// second ally and settles at the hub of the roots; beside each foe (on the caster's side) a living plant sprouts in place and
// carries a closed green bud. Cast: purple poison leaves grow round each bud and lean in toward it; the ember splits into three hot
// sparks with short flames that run along the three roots, scorching them, and climb the stems. Burst: as a spark touches its bud
// (100 ms apart, the last the largest) the poison leaves curl in and are gone, the petals turn from green to fire from the rim
// inward and the bud bursts open once into a fire flower — flame tongues standing in it, their feet hidden by the front petals —
// with a blast of fire at the foe's chest. Fade: the stems droop, the petals burn away one after another into embers that rise,
// pale smoke, the scorched roots die out from the caster toward the row; only a little ash is left. `_plus`: three poison leaves
// per bud instead of one, a thicker fiery rim, larger flowers, twice the embers. Pure function of age; times come from V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { clamp, easeOut, smooth } from '../../effectParts';
import { HOT, RED, fireBurst, flame, hotIron } from '../../flameParts';
import { h, mix3, rise, type Rgb } from '../../fxKit';
import { LEAF, POISON, stem } from '../../plantParts';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { bloom, placePlants } from './emberBedParts';
import { wisps } from './fireCarpetParts';
import { rewindGuard } from './oceanStormParts';
import { slots } from './steelFireKit';

/** Delay between one foe's flower and the next (v6Gap of this key). */
const GAP = 100;
const STALK_DARK: Rgb = [0.16, 0.36, 0.12];
const ROOT_DARK: Rgb = [0.2, 0.3, 0.1];
const ROOT_LIGHT: Rgb = [0.48, 0.72, 0.28];
const CHAR_DARK: Rgb = [0.22, 0.06, 0.02];
const CHAR_LIGHT: Rgb = [1.0, 0.38, 0.06];
const ASH: Rgb = [0.42, 0.38, 0.36];

function emberBed(plus: boolean): Vfx3dFactory {
  const track = V6_TRACKS.get(plus ? 'v6_044_plus' : 'v6_044')!;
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
    const hub = new THREE.Vector3(env.from.x + dir * 0.4 * T, 0.02, env.from.z + 0.12);
    // The second system's source: the second ally, or a spot behind the caster.
    const other = env.friends.find((f) => f.distanceTo(env.from) > 0.3);
    const src = other ? other.clone().setY(0) : env.from.clone().setX(env.from.x - dir * 0.8 * T);
    const LEAVES = plus ? 3 : 1;
    const SIZE = plus ? 1.3 : 1;
    const Ls = foes.map((_, i) => (0.47 + 0.06 * i) * T * SIZE);
    // Each plant stands beside its foe, its flower kept off every unit's body and inside the frame (see placePlants); placed for
    // the cast's flower size so `_plus` grows its larger flowers on the same plants.
    const spots = placePlants(foes, env.friends, dir, T, Ls.map((l) => l / SIZE));
    const plants = foes.map((f, i) => {
      const { base, H } = spots[i]!;
      const mid = hub.clone().lerp(base, 0.5);
      mid.z += (i - (N - 1) / 2) * 0.3 + 0.15;
      return {
        f,
        base,
        mid,
        t: impact + i * GAP,
        H,
        L: Ls[i]!,
        rootStem: stem(root, 30, ROOT_DARK, ROOT_LIGHT, 5),
        charStem: stem(root, 30, CHAR_DARK, CHAR_LIGHT, 3),
        stalk: stem(root, 22, STALK_DARK, LEAF, 7),
        bud: bloom(root, 11 + i * 3),
        spot: hotIron(0x401808),
        tongue: flame(root, 40 + i),
      };
    });
    const ball = new THREE.IcosahedronGeometry(1, 2);
    const spark = hotIron(0x401808);
    const balls = [spark, ...plants.map((p) => p.spot)].map((m) => {
      m.mat.depthTest = false;
      const mesh = new THREE.Mesh(ball, m.mat);
      mesh.renderOrder = 7;
      root.add(mesh);
      return mesh;
    });
    for (const p of plants) p.tongue.mesh.renderOrder = 6;
    const L = slots();
    const HALO = L.take(2 + N * 2);
    const NT = Math.round(10 * q) + 4;
    const TRAIL = plants.map(() => L.take(NT));
    const NB = Math.round(50 * q) + 10;
    const BURST = plants.map(() => L.take(NB));
    const GLARE = L.take(N);
    const NE = (Math.round(14 * q) + 4) * (plus ? 2 : 1);
    const EMBER = plants.map(() => L.take(NE));
    const light = quads(root, L.used, true, F.soft);
    const P2 = slots();
    const LEAF0 = P2.take(N * 3);
    const NW = Math.round(6 * q) + 3;
    const SMOKE = plants.map(() => P2.take(NW));
    const NA = 5;
    const ASHES = plants.map(() => P2.take(NA));
    const paint = quads(root, P2.used, false, F.leaf);
    const reset = rewindGuard(root);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    /** A point `u` along plant `p`'s root, on the ground, wavering a little. */
    const rootAt = (p: (typeof plants)[number], u: number, out: THREE.Vector3) => {
      const v = 1 - u;
      out.set(v * v * hub.x + 2 * v * u * p.mid.x + u * u * p.base.x, 0.02, v * v * hub.z + 2 * v * u * p.mid.z + u * u * p.base.z);
      out.z += 0.1 * Math.sin(u * 9.4 + p.t) * Math.sin(Math.PI * u);
      return out;
    };
    /** A point `u` up plant `p`'s stalk, `g` its grown share, drooping by `d`. */
    const stalkAt = (p: (typeof plants)[number], u: number, g: number, d: number, out: THREE.Vector3) => {
      const H = p.H * g * (1 - 0.4 * d);
      const v = 1 - u;
      const cx = p.base.x - dir * 0.14 * T;
      const ex = p.base.x - dir * (0.06 * T + 0.45 * T * d);
      out.set(v * v * p.base.x + 2 * v * u * cx + u * u * ex, 2 * v * u * 0.62 * H + u * u * H, p.base.z);
      return out;
    };

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        const out = 1 - smooth(end - 260, end - 40, ms);
        // -- the ember from the second ally: an arc onto the hub, where it sits and glows until it splits at release --
        const fly = clamp((ms - 60) / 420);
        a.copy(src).lerp(hub, easeOut(fly));
        a.y = 0.5 * T * (1 - fly) + 0.12 * T + 0.7 * T * Math.sin(Math.PI * fly);
        const sOn = smooth(0, 120, ms) * (1 - smooth(release, release + 60, ms));
        balls[0]!.position.copy(a);
        balls[0]!.scale.setScalar(0.12 * T * (1 + 0.12 * Math.sin(ms / 60)));
        spark.set(1.05 + 0.2 * smooth(400, release, ms), sOn);
        light.put(HALO, a.x, a.y, a.z, 0.75 * T, 1.0, 0.45, 0.1, 0.5 * sOn);
        light.look(HALO, F.soft);
        light.put(HALO + 1, a.x, a.y, a.z, 0.3 * T, 1.1, 0.8, 0.35, 0.6 * sOn);
        light.look(HALO + 1, F.soft);

        plants.forEach((p, i) => {
          const hitAge = ms - p.t;
          const last = i === N - 1;
          // -- the root: creeps from the hub (2/3 of the way by release), green; scorched behind the spark, dying out from the hub --
          const creep = smooth(0, 1, clamp((ms - 120) / (release + 220 - 120)) ** 0.8);
          const rootFade = out * (1 - smooth(settle + 300, end - 300, ms));
          p.rootStem.set((u, o) => rootAt(p, u, o), (u) => (0.045 - 0.015 * u) * T, creep, rootFade);
          const run = easeOut(clamp((ms - release) / (380 + 40 * i)));
          const cool = smooth(settle - 80, settle + 650, ms);
          const ch0 = cool;
          const ch1 = Math.max(run, cool);
          p.charStem.set((u, o) => rootAt(p, ch0 + (ch1 - ch0) * u, o).setY(0.03), (u) => (0.024 - 0.008 * u) * T, 1, ch1 - ch0 > 0.02 ? out * (0.95 - 0.5 * cool) : 0);
          // -- the plant: grows in place, droops after the settle --
          const g = 0.05 + 0.95 * smooth(220, 1150, ms);
          const droop = smooth(settle - 40, settle + 480, ms);
          const plantOn = smooth(150, 300, ms) * out * (1 - smooth(2450, 3000, ms));
          p.stalk.set((u, o) => stalkAt(p, u, g, droop, o), (u) => (0.05 - 0.032 * u) * T, 1, plantOn);
          const tip = stalkAt(p, 1, g, droop, b);
          const open = smooth(p.t - 10, p.t + 120, ms);
          const hot = smooth(p.t - 40, p.t + 50, ms);
          const fire = smooth(p.t, p.t + 80, ms) * (1 - smooth(settle + 60, settle + 650, ms));
          const budOn = smooth(380, 620, ms) * plantOn;
          const budL = p.L * (0.35 + 0.65 * smooth(400, 1150, ms));
          p.bud.set(tip, budL, open, hot, fire * (last ? 1.15 : 1), plus ? 0.11 : 0.07, budOn, (k) => smooth(settle + 20 + 60 * k, settle + 480 + 60 * k, ms), droop, sec + i);
          // -- the spark: runs along the root, climbs the stalk, waits just under the bud and touches it at the hit --
          const climb = 0.85 * smooth(release + 380 + 40 * i, 1450, ms) + 0.13 * smooth(1450, p.t, ms);
          if (run < 1) rootAt(p, run, a).setY(0.09 * T);
          else stalkAt(p, climb, g, droop, a);
          const spotOn = smooth(release, release + 40, ms) * (1 - smooth(p.t - 10, p.t + 30, ms));
          balls[i + 1]!.position.copy(a);
          balls[i + 1]!.scale.setScalar(0.075 * T * (1 + 0.15 * Math.sin(ms / 45 + i)));
          p.spot.set(1.15, spotOn);
          p.tongue.mesh.position.set(a.x, a.y - 0.02 * T, a.z);
          p.tongue.set(0.2 * T, 0.32 * T * (0.85 + 0.2 * Math.sin(sec * 13 + i)), sec * 1.5 + i, spotOn, -dir * 0.6 * (run < 1 ? 1 : 0.2));
          light.put(HALO + 2 + i * 2, a.x, a.y + 0.05 * T, a.z, 0.6 * T, 1.0, 0.45, 0.1, 0.55 * spotOn);
          light.look(HALO + 2 + i * 2, F.soft);
          // Embers shed behind the running spark.
          for (let k = 0; k < NT; k++) {
            const j = TRAIL[i]! + k;
            const lag = (k + 1) * 0.035;
            const life = ((ms / 300 + h(k, 0, i)) % 1) * spotOn;
            if (life <= 0.02 || run <= lag) {
              light.hide(j);
              continue;
            }
            if (run < 1) rootAt(p, run - lag, a).setY(0.06 * T);
            else stalkAt(p, Math.max(0, climb - lag * 0.8), g, droop, a);
            light.put(j, a.x + (h(k, 1, i) - 0.5) * 0.1 * T, a.y + life * 0.25 * T, a.z, 0.07 * T, HOT[0], HOT[1] * 0.8, HOT[2] * 0.5, 0.9 * (1 - life));
            light.look(j, F.ember, k);
          }
          // -- the poison leaves round the bud: grow, lean in, curl into the bud at the hit and are gone --
          for (let k = 0; k < 3; k++) {
            const j = LEAF0 + i * 3 + k;
            if (k >= LEAVES) {
              paint.hide(j);
              continue;
            }
            const ang = LEAVES === 1 ? -dir * 1.1 : [-1.15, 1.15, 0.05][k]!;
            const grow = smooth(release - 50 + 120 * k, release + 280 + 120 * k, ms);
            const curl = smooth(p.t - 20, p.t + 70, ms);
            const lean = 0.25 + 0.55 * smooth(release + 200, 1400, ms) + 0.8 * curl;
            const c = tip.y + budL * 0.45;
            const rr = budL * (0.46 - 0.36 * curl);
            a.set(tip.x + Math.sin(ang) * rr, c + Math.cos(ang) * rr * 0.85, tip.z + 0.06);
            const col = mix3(POISON, [0.35, 0.1, 0.2], curl);
            paint.put(j, a.x, a.y, a.z, 0.36 * T * grow * (1 - 0.8 * curl), col[0], col[1], col[2], 0.97 * grow * (1 - smooth(0.6, 1, curl)) * budOn);
            // The leaf points out from the bud, turned back toward it by `lean`.
            paint.look(j, F.leaf, Math.PI / 2 - ang + Math.sign(ang || 1) * lean, 0.55);
          }
          // -- the burst: a blast of fire off the flower's side at the foe's chest, a small glare gone within 100 ms --
          fireBurst(light, BURST[i]!, NB, 60 + i, hitAge / 1000, a.set(p.f.x - dir * 0.3 * T, 0.55 * T, p.f.z + 0.1), last ? 0.62 : 0.5);
          const glare = hitAge >= 0 && hitAge < 100 ? Math.exp(-hitAge / 35) * (1 - smooth(70, 100, hitAge)) : 0;
          light.put(GLARE + i, tip.x, tip.y + 0.3 * budL, tip.z + 0.1, 0.9 * T, 1, 0.6, 0.2, 0.45 * glare);
          light.look(GLARE + i, F.soft);
          // -- the fade: embers off the burning petals rising one after another, pale smoke, a little ash at the foot --
          rise(light, EMBER[i]!, NE, 80 + i, { sec: (ms - settle) / 1000, dur: 0.6, life: 0.9, at: (_b, k) => a.set(tip.x + (h(k, 0, 80 + i) - 0.5) * budL * 1.6, tip.y + h(k, 1, 80 + i) * budL, tip.z + 0.1), rise: 1.1 * T, jitter: 0.2 * T, size: 0.08 * T, color: HOT, to: RED, frame: F.ember, sway: 0.08 * T });
          wisps(paint, SMOKE[i]!, NW, 90 + i, ms, {
            at: (k, o) => {
              o.set(tip.x + (h(k, 0, 90 + i) - 0.5) * 0.4 * T, tip.y + 0.2 * T, tip.z);
              return settle + 40 + 120 * k;
            },
            life: 1000,
            rise: 0.9 * T,
            size: 0.2 * T,
            alpha: 0.3,
            color: [0.62, 0.55, 0.52],
            to: [0.85, 0.83, 0.82],
          });
          for (let k = 0; k < NA; k++) {
            const j = ASHES[i]! + k;
            const on = smooth(settle + 300, settle + 700, ms) * (1 - smooth(2950, end - 60, ms));
            if (on <= 0.01) {
              paint.hide(j);
              continue;
            }
            paint.put(j, p.base.x + (h(k, 0, 70 + i) - 0.5) * 0.5 * T, 0.03 * T, p.base.z + 0.15 + (h(k, 1, 70 + i) - 0.5) * 0.2, 0.14 * T, ASH[0], ASH[1], ASH[2], 0.55 * on);
            paint.look(j, F.smoke, h(k, 2, 70 + i) * 6, 0.45);
          }
        });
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

export const v6_044 = emberBed(false);
export const v6_044_plus = emberBed(true);
