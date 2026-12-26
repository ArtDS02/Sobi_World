// v6_047 "Suối Nguồn Sự Sống" (R4, docs/animation/vfx3d/v6/v6_047.md), drawn with the water and plant parts. Charge: green vines
// (round painted stems) run from the caster's feet to behind every ally and climb, and each tip opens into a flower cup of thin
// white-pink petals behind and above that ally's head; beside the caster a spring wells up (ripples, drops jumping out of it).
// Cast: a column of clear water with a white rim and running bands of light shoots up there, foams at its crest and splits into
// three arcing streams that pour into the cups; the cups bow under the weight and their water rises. Burst: the cups fill one after
// another (110 ms apart): a small crown of water leaps at the lip and green plus signs rise over the ally; where a cup overflows the
// water runs over its petals and closes round that ally as a bell-shaped veil (only its rim and bands of light, the ally showing
// through). Fade: the column sinks into the ground and leaves a pool that soaks away, the vines draw back, each cup closes into a
// small green bud on its ally's shoulder, the veils break into drops and the last drop rings only under the veiled allies. Cast:
// only the first ally's cup overflows; `_plus`: all three do and the column is thicker. Pure function of age; times come from
// V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { HEAL, signsUp } from '../../boonParts';
import { clamp, easeOut, easeOut3, ripple, smooth } from '../../effectParts';
import { h, type Rgb } from '../../fxKit';
import { LEAF, stem } from '../../plantParts';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { pool, waveRing } from '../../waterParts';
import { rewindGuard, shedFoam } from './oceanStormParts';
import { flowerCup, placeCups, waterTube, waterVeil } from './springCupParts';
import { slots } from './steelFireKit';

/** Delay between one ally's cup and the next (v6Gap of this key). */
const GAP = 110;
const VINE_DARK: Rgb = [0.14, 0.34, 0.12];
const DROP: Rgb = [0.72, 0.92, 1.05];
const FOAM: Rgb = [0.95, 1, 1];
/** The cups lean toward the camera so the eye sees into them (radians). */
const TILT = 0.22;

function springCup(plus: boolean): Vfx3dFactory {
  const track = V6_TRACKS.get(plus ? 'v6_047_plus' : 'v6_047')!;
  const { release, impact, settle, end } = track;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const allies = env.targets.map((t) => new THREE.Vector3(t.x, 0, t.z));
    const N = allies.length;
    const midX = allies.reduce((s, a) => s + a.x, 0) / N;
    const toward = midX < 0 ? 1 : -1;
    const from = env.from.clone().setY(0);
    // The spring: on the ground beside the caster, toward the middle of the stage and a little behind.
    const S = new THREE.Vector3(from.x + toward * 0.45 * T, 0, from.z - 0.15);
    const R = (plus ? 0.145 : 0.11) * T;
    const colCurve = new THREE.CatmullRomCurve3([S.clone(), S.clone().add(new THREE.Vector3(0.05 * T, 0.5 * T, 0)), S.clone().add(new THREE.Vector3(-0.05 * T, 1.0 * T, 0)), S.clone().add(new THREE.Vector3(-toward * 0.08 * T, 1.55 * T, 0))]);
    const top = colCurve.getPointAt(1);
    const column = waterTube(root, colCurve, 28, 14, (u) => R * (1.3 - 0.3 * smooth(0, 0.2, u)) * (1 + 0.15 * smooth(0.86, 1, u)), 3);
    const SIZE = 0.38 * T;
    // Each cup hangs behind and above its ally, kept off every unit's body, off the other cups and inside the frame.
    const others = env.friends.filter((f) => !allies.some((a) => a.distanceTo(f) < 0.3));
    const spots = placeCups(allies, [...others, ...env.struck.filter((f) => !allies.some((a) => a.distanceTo(f) < 0.3))], T, SIZE);
    const cups = allies.map((a, i) => {
      const at = spots[i]!;
      const mouth = at.clone().add(new THREE.Vector3(0, Math.cos(TILT) * 0.75 * SIZE, Math.sin(TILT) * 0.75 * SIZE));
      const apex = top.clone().lerp(mouth, 0.5).setY(Math.max(top.y, mouth.y) + 0.55 * T);
      const over = plus || i === 0;
      const v = {
        a,
        at,
        mouth,
        t: impact + i * GAP,
        over,
        cup: flowerCup(root, 3 + i, SIZE),
        vine: stem(root, 26, VINE_DARK, LEAF, 10),
        stream: waterTube(root, new THREE.QuadraticBezierCurve3(top.clone(), apex, mouth.clone()), 30, 8, (u) => (0.04 - 0.014 * u) * T, 7),
        crown: waveRing(root, 0.3, 1),
        veil: over ? waterVeil(root, 0.64 * T, at.y - 0.05 * T) : null,
        rings: over ? ripple(root, 1.1 * T, 0.6 * T, 0x2a9bff, 0xe8fbff) : null,
      };
      v.crown.mesh.position.copy(mouth);
      v.veil?.mesh.position.set(a.x, 0, a.z - 0.05);
      v.rings?.mesh.position.set(a.x, 0.02, a.z);
      return v;
    });
    const spring = ripple(root, 1.5 * T, 0.8 * T, 0x2a9bff, 0xe8fbff);
    spring.mesh.position.set(S.x, 0.02, S.z);
    const puddle = pool(root, 2 * T, 1.1 * T);
    puddle.mesh.position.set(S.x, 0.015, S.z);
    const L = slots();
    const SIGNS = cups.map(() => L.take(18));
    const GLINT = L.take(N + 1);
    const light = quads(root, L.used, true, F.soft);
    const W = slots();
    const NS = Math.max(12, Math.round(20 * q));
    const SPRING = W.take(NS);
    const NF = 8;
    const CREST = W.take(NF);
    const NSH = 12;
    const SHED = W.take(NSH);
    const ND = Math.round(10 * q) + 4;
    const VDROP = cups.map(() => W.take(ND));
    const NSP = 4;
    const SPLASH = cups.map(() => W.take(NSP));
    const NL = 3;
    const VLEAF = cups.map(() => W.take(NL));
    const drops = quads(root, W.used, false, F.drop);
    const reset = rewindGuard(root);
    const p = new THREE.Vector3();
    const c3 = (v: (typeof cups)[number], u: number, out: THREE.Vector3) => {
      // Vine: along the ground from the caster's feet, then up beside the ally (not over its body) to the cup's foot.
      const P0x = from.x, P0z = from.z + 0.05;
      const side = Math.sign(v.at.x - v.a.x) || toward;
      const P1x = (from.x + v.at.x) / 2, P1z = (from.z + v.at.z) / 2;
      const w = 1 - u;
      const b0 = w * w * w, b1 = 3 * w * w * u, b2 = 3 * w * u * u, b3 = u * u * u;
      out.set(b0 * P0x + b1 * P1x + b2 * (v.a.x + side * 0.62 * T) + b3 * v.at.x, b0 * 0.02 + b1 * 0.02 + b2 * 0.45 * v.at.y + b3 * v.at.y, b0 * P0z + b1 * P1z + b2 * (v.at.z - 0.05) + b3 * v.at.z);
      return out;
    };

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        const out = 1 - smooth(2450, 2800, ms);
        // -- the spring: ripples and drops jumping out of the ground, then the column shooting up and sinking back after the settle --
        const well = smooth(80, 260, ms) * (1 - smooth(release + 100, release + 300, ms));
        spring.set((ms - 80) / 1000, 0.8 * well);
        for (let k = 0; k < NS; k++) {
          const j = SPRING + k;
          const ph = (ms / 460 + h(k, 0, 7)) % 1;
          if (well <= 0.01) {
            drops.hide(j);
            continue;
          }
          const y = (0.15 + 0.45 * h(k, 1, 7)) * T * Math.sin(Math.PI * ph);
          drops.put(j, S.x + (h(k, 2, 7) - 0.5) * 0.5 * T * (0.4 + ph), 0.02 + y, S.z + (h(k, 3, 7) - 0.5) * 0.3, 0.12 * T, DROP[0], DROP[1], DROP[2], 0.95 * well * smooth(0, 0.1, ph) * (1 - smooth(0.85, 1, ph)));
          drops.stretch(j, 0, (ph < 0.5 ? 1 : -1) * 0.25 * T, 0);
          drops.look(j, F.drop, 0, 0.5);
        }
        const up = easeOut3(clamp((ms - release + 40) / 260));
        const sink0 = settle - 450;
        const sink = smooth(sink0, sink0 + 650, ms);
        column.set(0, up * (1 - sink), sec, 0.82 * out * smooth(release - 40, release, ms), 0.15 * Math.max(0, ...cups.map((v) => Math.exp(-Math.max(0, ms - v.t) / 60) * (ms > v.t ? 1 : 0))));
        puddle.set(easeOut(clamp((ms - sink0 - 150) / 450)), sec, 0.8 * out * smooth(sink0 + 150, sink0 + 300, ms) * (1 - smooth(sink0 + 650, sink0 + 1000, ms)));
        // Foam riding the crest while it stands; a spill of foam thrown off as it first tops out.
        const crestOn = smooth(release + 180, release + 260, ms) * (1 - smooth(sink0, sink0 + 140, ms));
        for (let k = 0; k < NF; k++) {
          const j = CREST + k;
          if (crestOn <= 0.01) {
            drops.hide(j);
            continue;
          }
          const an = (k / NF) * 6.28 + sec * 2.2;
          drops.put(j, top.x + Math.cos(an) * R * 1.2, top.y + 0.03 * T + 0.05 * T * Math.sin(ms / 70 + k), top.z + Math.sin(an) * R * 0.7, (0.12 + 0.05 * h(k, 0, 9)) * T, FOAM[0], FOAM[1], FOAM[2], 0.95 * crestOn);
          drops.look(j, F.foam, ms / 300 + k);
        }
        shedFoam(drops, SHED, NSH, ms - release - 200, 4, toward, (u, hk, o) => o.set(top.x + (u - 0.5) * 2.4 * R, top.y + 0.05 * T * hk, top.z + 0.05));

        cups.forEach((v, i) => {
          const hitAge = ms - v.t;
          // -- the vine and its cup: grow out, the cup opens, bows as it fills; after the settle it closes to a bud on the shoulder --
          const grow = smooth(40 + 40 * i, 660 + 40 * i, ms);
          const back = smooth(settle - 150, settle + 370, ms);
          v.vine.set((u, o) => c3(v, u, o), (u) => (0.036 - 0.018 * u) * T, grow * (1 - 0.98 * back), out * smooth(40, 120, ms));
          const open = smooth(420 + 40 * i, 780 + 40 * i, ms);
          const shut = smooth(settle - 150, settle + 250, ms);
          const fill = 0.25 * smooth(1080 + 30 * i, 1250 + 30 * i, ms) + 0.75 * smooth(1220, v.t, ms);
          const bow = 0.2 * smooth(1100, 1450, ms) * (1 - shut);
          const shoulder = p.set(v.a.x + toward * 0.2 * T, 0.64 * T, v.a.z + 0.06);
          v.cup.g.position.lerpVectors(v.at, shoulder, easeOut(shut));
          v.cup.g.rotation.set(TILT + bow - 0.3 * shut, 0, -toward * bow * 0.5);
          const sz = SIZE * (0.25 + 0.75 * easeOut(open)) * (1 - 0.5 * shut);
          v.cup.g.scale.set(sz * (1 - 0.45 * shut), sz, sz * (1 - 0.45 * shut));
          v.cup.set(out * open, fill * (1 - shut), shut, sec + i);
          // Leaves along the vine.
          for (let k = 0; k < NL; k++) {
            const j = VLEAF[i]! + k;
            const u = 0.35 + 0.2 * k;
            const on = smooth(u, u + 0.1, grow) * (1 - back) * out;
            if (on <= 0.01) {
              drops.hide(j);
              continue;
            }
            c3(v, u, p);
            drops.put(j, p.x + (k % 2 ? 0.08 : -0.08) * T, p.y + 0.06 * T, p.z, 0.2 * T * on, LEAF[0], LEAF[1], LEAF[2], on);
            drops.look(j, F.leaf, k % 2 ? 0.6 : Math.PI - 0.6, 0.55);
          }
          // -- the stream: drawn from the crest to the mouth, then runs out into the cup after it fills --
          const reach = easeOut(clamp((ms - 940 - 30 * i) / 170));
          const drain = smooth(v.t + 40, v.t + 260, ms);
          v.stream.set(drain, reach, sec * 1.4 + i, out * smooth(930, 960, ms) * (1 - sink));
          // Splash at the lip while the stream pours in.
          const pour = reach * (1 - drain) * out * (ms > 960 ? 1 : 0);
          for (let k = 0; k < NSP; k++) {
            const j = SPLASH[i]! + k;
            if (pour <= 0.05) {
              drops.hide(j);
              continue;
            }
            const ph = (ms / 210 + h(k, 0, 60 + i)) % 1;
            drops.put(j, v.mouth.x + (h(k, 1, 60 + i) - 0.5) * 0.3 * SIZE * 2, v.mouth.y + 0.1 * T * Math.sin(Math.PI * ph) + 0.02 * T, v.mouth.z + 0.03, 0.07 * T, FOAM[0], FOAM[1], FOAM[2], 0.9 * pour * (1 - smooth(0.7, 1, ph)));
            drops.look(j, F.drop, 0, 0.5);
          }
          // -- the hit: a small crown at the lip, plus signs over the ally, a brief glint (gone within 100 ms) --
          const ck = hitAge / 340;
          v.crown.set(0.2 * T * (0.7 + 0.5 * easeOut3(clamp(ck))), 0.2 * T * Math.sin(Math.PI * clamp(ck) ** 0.6), sec + i, ck > 0 && ck < 1 ? smooth(0, 0.08, ck) * (1 - smooth(0.5, 1, ck)) : 0);
          signsUp(light, SIGNS[i]!, 9, 20 + i, ms < 2600 ? (hitAge - 30) / 1000 : -1, v.a, T, HEAL, 'plus', 0.3, 0.6, 0.24 * T);
          const gl = hitAge >= 0 && hitAge < 100 ? Math.exp(-hitAge / 35) : 0;
          light.put(GLINT + i, v.mouth.x, v.mouth.y, v.mouth.z, 0.5 * T, 0.6, 0.95, 1, 0.5 * gl);
          light.look(GLINT + i, F.soft);
          // -- the overflow: a bell veil closing over the ally in 220 ms, holding, then breaking into drops; the last drop rings --
          if (v.veil && v.rings) {
            const close = easeOut(clamp(hitAge / 220));
            const brk = smooth(v.t + 200, v.t + 380, ms);
            v.veil.set(close, sec + i, out * (hitAge > 0 ? 0.95 : 0) * (1 - smooth(v.t + 210, v.t + 340, ms)), brk);
            for (let k = 0; k < ND; k++) {
              const j = VDROP[i]! + k;
              const t = (ms - v.t - 260 - 120 * h(k, 0, 40 + i)) / 1000;
              const an = h(k, 1, 40 + i) * 6.28;
              const y0 = (0.3 + 0.6 * h(k, 2, 40 + i)) * v.at.y;
              const y = y0 - 4.5 * t * t;
              if (t < 0 || y < 0.02) {
                drops.hide(j);
                continue;
              }
              drops.put(j, v.a.x + Math.cos(an) * 0.4 * T, y, v.a.z + Math.sin(an) * 0.3, 0.1 * T, DROP[0], DROP[1], DROP[2], 0.9 * out);
              drops.stretch(j, 0, -0.3 * T, 0);
              drops.look(j, F.drop, 0, 0.5);
            }
            v.rings.set((ms - v.t - 640) / 1000, 0.7 * (1 - smooth(v.t + 1000, v.t + 1400, ms)) * out);
          }
        });
        light.put(GLINT + N, top.x, top.y, top.z, 0.6 * T, 0.6, 0.9, 1, 0.3 * crestOn);
        light.look(GLINT + N, F.soft);
        light.flush();
        drops.flush();
      },
      dispose() {
        env.scene.remove(root);
        disposeTree(root);
      },
    };
  };
}

export const v6_047 = springCup(false);
export const v6_047_plus = springCup(true);
