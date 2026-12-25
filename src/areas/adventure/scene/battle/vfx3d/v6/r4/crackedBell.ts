// v6_120 "Đại Hồng Chung Rạn Vỡ" (R4, docs/animation/vfx3d/v6/v6_120.md): a monster's bell, drawn with the approved steel, storm and
// stone parts. A great cracked bronze bell (turned on a lathe: lip, waist, bands, crown loop) stands behind the row it threatens, off
// its end toward the caster and far enough back that its lip stays above every head (the 3D layer is drawn over the sprites). Two
// long stakes pierce its two cracks at a slant, each with a jagged thread of lightning stitched across its crack: a steel stake with
// a block head (it gives to blows) and a blue stake with a ball head (it gives to spells).
// `_tell`: the ground cracks and the bell rises out of it in place (rubble and dust at its lip), the stakes are hammered in one after
// the other with a clang each, lightning welds round its lip and a faint warning ring lies under the row; it holds, dims and sinks.
// cast: the bell rocks back while lightning gathers on the stakes, swings forward and tolls: a thick steel hoop is thrown out of its
// mouth onto each foe in turn (90 ms apart) and slams flat round its feet with a ripple of the ground and a clang; its mouth shivers
// after every ring. Then the stakes pop out spinning, fall and bounce, cracks run bright and the bell breaks into falling bronze.
// `_plus` (both stakes already broken): no stakes, lightning escapes upward out of the two empty slots, the hoops are half as thick
// and the sparks half as many (a hoarse toll). Pure function of age; times come from V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { clamp, smooth } from '../../effectParts';
import { burst, gather, h, pulse } from '../../fxKit';
import { forked, lines } from '../../lines';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { BRONZE, clang, metal } from '../../steelParts';
import { cracks as groundCracks, rubble } from '../../stoneParts';
import { BOLT, BOLT_HOT, shock } from '../../stormParts';
import { AGED, bronzeBell, crackPath, rewindGuard, stake } from './crackedBellParts';
import { bellShards, hoop, hoopPath, placeBell } from './crackedBellRing';

/** Delay between one foe's hoop and the next (v6Gap of this key). */
const GAP = 90;
/** How long a hoop flies from the bell's mouth to a foe's feet. */
const FLY = 160;
const CRACK: readonly [number, number, number] = [1.5, 1.1, 0.5];
/** Where the stakes go in (turn, height share): the block stake on the left crack, the ball stake on the right one. */
const PINS = [[-0.42, 0.5], [0.46, 0.56]] as const;

function crackedBell(mode: 'tell' | 'cast' | 'plus'): Vfx3dFactory {
  const track = V6_TRACKS.get(mode === 'cast' ? 'v6_120' : `v6_120_${mode}`)!;
  const { impact, settle, end } = track;
  const tell = mode === 'tell';
  const plus = mode === 'plus';
  const TOLL = impact - 20;
  /** The bell breaks (cast and `_plus`). */
  const BREAK = settle + 420;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const foes = env.struck;
    const N = foes.length;
    const mid = new THREE.Vector3(foes.reduce((s, t) => s + t.x, 0) / N, 0, foes.reduce((s, t) => s + t.z, 0) / N);
    const span = Math.max(3, ...foes.map((t) => Math.abs(t.x - mid.x) * 2 + 1.8));
    // It never moves in x or z (only rises, rocks, shivers and sinks or breaks).
    const { home, H, dir } = placeBell(foes, [...env.targets, ...foes, ...env.friends], env.friends, T);
    // The hoarse `_plus` bell is a duller, browner bronze and rocks less.
    const bell = bronzeBell(H, plus ? [AGED[0] * 0.72, AGED[1] * 0.66, AGED[2] * 0.62] : AGED);
    const AMP = plus ? 0.55 : 1;
    bell.g.position.copy(home);
    root.add(bell.g);
    const floor = groundCracks(root, home, 1.15 * H, 5);
    const cracks = [crackPath(PINS[0][0], 0.02, 0.78, 3), crackPath(PINS[1][0], 0.02, 0.74, 7), crackPath(PINS[0][0], 0.5, 0.95, 11, 6), crackPath(PINS[1][0], 0.56, 0.2, 13, 6)];
    const stakes = plus ? [] : PINS.map((_, k) => {
      const s = stake(k === 0, H);
      root.add(s.g);
      return s;
    });
    // Each stake leans out sideways and up from its crack, so its whole length shows (bell-local direction).
    const aim = PINS.map(([th]) => new THREE.Vector3(Math.sin(th) + Math.sign(th) * 0.75, 0.85, Math.cos(th) * 0.55).normalize());
    // One hoop and one ground ripple per foe, each sized by the nearest other foe so neighbours never overlap.
    const radius = foes.map((f) => Math.min(0.25 * T, 0.4 * Math.min(9, ...foes.filter((o) => o !== f).map((o) => Math.hypot(o.x - f.x, o.z - f.z)))));
    const hoops = foes.map(() => hoop(root, metal([0.52, 0.57, 0.66]), plus));
    const rings = foes.map((f, i) => shock(root, f, 3.8 * radius[i]!, [1.2, 1.05, 0.75]));
    const wave = shock(root, home, 1.5 * H, [1.1, 0.95, 0.6]);
    const warn = shock(root, mid, span * 1.3, [0.9, 0.7, 0.25]);
    const shards = tell ? null : bellShards(root, home, H, AGED, Math.max(14, Math.round((plus ? 20 : 32) * q)), dir);
    const bolts = lines(root, 520);
    const C = Math.max(10, Math.round((plus ? 14 : 28) * q)) + 2;
    const G = Math.max(8, Math.round(22 * q));
    const light = quads(root, 2 * C + N * C + 2 * G + 6, true, F.streak);
    const RC = Math.max(6, Math.round(14 * q));
    const RD = Math.max(4, Math.round(9 * q));
    const FR = Math.max(10, Math.round(34 * q));
    const chips = quads(root, 4 * RC + 2 * FR, false, F.shard);
    const dust = quads(root, 8 * RD, false, F.smoke);
    const reset = rewindGuard(root);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const d = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    const qn = new THREE.Quaternion();
    // Stakes: hammered in at 480 and 780 in the tell (they land 130 ms later); already in during the cast; popped just before `settle`.
    const drive = (k: number) => (tell ? 480 + 300 * k : -999);
    const pop = settle - 100;
    // Every ring of the bell makes its mouth shiver, fading (the stakes landing in the tell; the toll and each hoop in the cast).
    const rings0 = tell ? [610, 910].map((t) => [t, 0.03]) : [[TOLL, 0.06 * AMP], ...foes.map((_, i) => [impact + i * GAP, 0.035 * AMP * 0.8 ** i])];
    const sc = H / 2.6;

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        // -- the bell's pose: rises out of cracking ground; in the cast it rocks back, swings forward with an overshoot, tolls --
        const rise = tell ? smooth(20, 540, ms) : smooth(0, 300, ms);
        const sink = tell ? smooth(1640, end - 30, ms) ** 1.3 : 0;
        let tilt = 0;
        if (!tell) {
          const back = 0.25 * AMP * smooth(300, 700, ms) * (1 - smooth(1100, 1250, ms));
          const swing = 0.15 * AMP * smooth(1130, 1260, ms) * (1 - smooth(1260, 1520, ms));
          const sway = ms > 1260 ? -0.07 * AMP * Math.sin((ms - 1260) / 70) * Math.exp(-(ms - 1260) / 260) : 0;
          const hum = 0.007 * Math.sin(ms / 23) * smooth(450, 700, ms) * (1 - smooth(1000, 1100, ms));
          tilt = dir * (swing + sway - back + hum);
        }
        let wob = 0;
        for (const [t0, amp] of rings0) if (ms > t0!) wob += amp! * Math.sin((ms - t0!) / 16) * Math.exp(-(ms - t0!) / 150);
        bell.g.position.y = -1.04 * H * (1 - rise) - 1.05 * H * sink;
        bell.g.rotation.set(0, 0, tilt);
        bell.g.scale.set(1 + wob, 1, 1 - 0.6 * wob);
        bell.g.updateMatrixWorld(true);
        const charge = tell ? 0 : smooth(300, 1100, ms) * (1 - smooth(TOLL, TOLL + 80, ms));
        const toll = tell ? 0 : pulse(ms, TOLL, 20, plus ? 120 : 200) * (plus ? 0.5 : 1);
        const broken = tell ? 0 : smooth(BREAK, BREAK + 80, ms);
        const fade = (1 - smooth(end - 160, end - 20, ms)) * (1 - broken);
        const strain = tell ? 0 : smooth(BREAK - 200, BREAK, ms);
        const dim = tell ? -0.4 * smooth(1300, 1500, ms) : plus ? -0.18 : 0;
        bell.set(fade, dim + 0.35 * toll + 0.12 * charge + 0.4 * strain + (tell ? 0.25 * pulse(ms, 1020, 40, 220) : 0), -0.6 * H + (ms / 900) * 1.1 * H);
        floor(tell ? smooth(0, 480, ms) : smooth(0, 300, ms), 0.85 * (1 - smooth(end - 420, end - 80, ms)), 0.3 * rise * (1 - rise) * 4 + toll);

        let n = 0;
        const lit = (tell ? 0.45 + 0.55 * smooth(900, 1020, ms) - 0.5 * smooth(1400, 1700, ms) : 0.55 + 0.5 * charge + 1.2 * toll + 0.9 * pulse(ms, pop, 30, 300) + 1.1 * strain) * (1 - broken);
        // Cracks: the two pinned ones always; the two late ones run up and down from the stakes when they pop.
        cracks.forEach((path, k) => {
          const reveal = k < 2 ? (tell ? 0.55 + 0.45 * smooth(200, 900, ms) : 1) : tell ? 0 : clamp((ms - pop + 20) / 260);
          const shown = Math.ceil((path.length - 1) * reveal);
          for (let s = 0; s < shown && n < bolts.max; s++) {
            const p = path[s]!;
            const p2 = path[s + 1]!;
            bell.g.localToWorld(bell.surf(p[0], p[1], a));
            bell.g.localToWorld(bell.surf(p2[0], p2[1], b));
            if (a.y < 0.01 || b.y < 0.01) continue;
            const w = 0.034 * H * (1 - 0.5 * (s / path.length));
            bolts.put(n++, a, b, w, w * 0.8, CRACK[0], CRACK[1], CRACK[2], Math.max(0, lit) * (0.8 + 0.2 * h(s, k, Math.floor(ms / 90))));
          }
        });
        const step = Math.floor(ms / 45);
        // The stakes: hammered in along their slant (a clang); lightning stitched across their crack; popped, falling, bouncing in the cast.
        stakes.forEach((s, k) => {
          const [th, y] = PINS[k]!;
          const inAge = ms - drive(k);
          const popAge = tell ? -1 : ms - pop;
          let head: THREE.Vector3;
          if (popAge < 0) {
            const kk = clamp(inAge / 130);
            const lift = (1 - kk * kk) * 0.7 * H;
            const dl = c.copy(aim[k]!);
            bell.g.localToWorld(bell.surf(th, y, a, 0.99).addScaledVector(dl, lift));
            s.g.position.copy(a);
            qn.setFromUnitVectors(up, dl);
            s.g.quaternion.copy(bell.g.quaternion).multiply(qn);
            s.g.scale.setScalar(1);
            head = b.copy(a).addScaledVector(dl.applyQuaternion(bell.g.quaternion), s.head);
          } else {
            // Popped: thrown out sideways and up, spinning, it falls, bounces once and lies on the ground.
            const t = popAge / 1000;
            bell.surf(th, y, a, 1).add(home);
            const side = Math.sign(th);
            const vy = 2.2 * sc;
            const g = 14 * sc;
            const t1 = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, a.y - 0.05))) / g;
            const v2 = 0.32 * (g * t1 - vy);
            const t2 = (2 * v2) / g;
            let y2 = 0.05;
            let tx = t1 + 0.6 * t2;
            if (t < t1) {
              y2 = a.y + vy * t - 0.5 * g * t * t;
              tx = t;
            } else if (t < t1 + t2) {
              const tb = t - t1;
              y2 = 0.05 + v2 * tb - 0.5 * g * tb * tb;
              tx = t1 + 0.6 * tb;
            }
            const rest = smooth(t1, t1 + t2, t);
            s.g.position.set(a.x + side * 3.4 * sc * tx, Math.max(0.05, y2), a.z + 0.4 * sc * tx);
            s.g.rotation.set(-tx * 7 * side * (1 - rest), 0, (tx * 12 * side) * (1 - rest) + side * (Math.PI / 2 + 0.2) * rest);
            head = b.copy(s.g.position);
          }
          s.set((tell ? smooth(0, 60, inAge) : 1) * (1 - smooth(end - 380, end - 120, ms)), 0.6 * pulse(ms, drive(k) + 130, 15, 120) + 0.5 * charge);
          // Lightning stitched across the crack under the stake and up to its head, re-drawn every 45 ms; brighter while the bell gathers.
          if (popAge < 0 && inAge > 110 && head.y > 0.08) {
            const gl = (0.75 + 0.7 * charge) * fade * (tell ? 1 - smooth(1480, 1640, ms) : 1);
            for (const side of [-1, 1]) {
              bell.g.localToWorld(bell.surf(th - 0.15, y + side * 0.05 + 0.04, c));
              bell.g.localToWorld(bell.surf(th + 0.15, y + side * 0.05 - 0.04, d));
              n = forked(bolts, n, c, d, step * 7 + k * 3 + side, { width: 0.07 * H, color: BOLT, forks: 1, jag: 0.4, gain: 1.3 * gl * (0.75 + 0.35 * h(step, k, side + 2)) }, 1);
            }
            bell.g.localToWorld(bell.surf(th + 0.15, y, c));
            n = forked(bolts, n, head, c, step * 13 + k, { width: 0.06 * H, color: BOLT, forks: 1, jag: 0.3, gain: gl * (0.7 + 0.4 * h(step, k, 7)) }, 1);
            gather(light, 2 * C + N * C + k * G, G, 40 + k, { k: tell ? 0 : clamp((ms - 300) / 800), to: head, radius: 0.8 * H, size: 0.1, color: BOLT_HOT, frame: F.streak, alpha: charge });
          }
          clang(light, k * C, C, null, 0, 0, 60 + k, (tell ? inAge - 130 : popAge) / 1000, head, tell ? 0.6 : 0.75);
        });
        if (plus) {
          // The empty slots: short bolts escaping upward out of each, re-struck every 45 ms.
          PINS.forEach(([th, y], k) => {
            bell.g.localToWorld(bell.surf(th, y, a, 1));
            if (a.y < 0.08) return;
            for (let j = 0; j < 4; j++) {
              b.set(a.x + (h(step, j, k) - 0.5 + (j - 1.5) * 0.3) * 0.7 * H, a.y + (0.3 + 0.5 * h(step, j + 4, k)) * H, a.z + 0.1);
              n = forked(bolts, n, a, b, step * 5 + j + k * 17, { width: 0.045 * H, color: BOLT, forks: 2, jag: 0.4, gain: (0.75 + 0.4 * charge) * fade * (1 - smooth(end - 500, end - 100, ms)) }, 1);
            }
          });
        }
        // Lightning welding round the lip (the tell's warning beat; in the cast while it gathers).
        const weld = (tell ? smooth(940, 1020, ms) * (1 - smooth(1380, 1600, ms)) : 0.6 * charge * smooth(600, 900, ms)) * fade;
        if (weld > 0.02) {
          for (let k = 0; k < 6; k++) {
            bell.g.localToWorld(bell.surf(-1.35 + k * 0.45, 0.04, a, 1.04));
            bell.g.localToWorld(bell.surf(-1.35 + (k + 1) * 0.45, 0.04, b, 1.04));
            n = forked(bolts, n, a, b, step * 11 + k, { width: 0.03 * H, color: BOLT, forks: 1, jag: 0.3, gain: weld * (0.7 + 0.5 * h(step, k, 9)) }, 1);
          }
        }
        warn(0.35 + 0.6 * ((ms - 1000) / 460 % 1), tell && ms > 1000 ? 0.22 * (1 - smooth(1500, 1800, ms)) * smooth(1000, 1080, ms) : 0);
        // The toll: a ring over the ground at the bell, then a steel hoop thrown from its mouth onto each foe in turn, landing with a clang.
        wave((ms - TOLL) / 440, !tell && ms > TOLL ? (plus ? 0.3 : 0.5) * (1 - smooth(220, 440, ms - TOLL)) : 0);
        bell.g.localToWorld(bell.surf(0, 0.1, d, 0.85));
        foes.forEach((f, i) => {
          const last = i === N - 1;
          const land = impact + i * GAP;
          const hit = ms - land;
          const r = radius[i]! * (last ? 1.08 : 1);
          const on = tell ? 0 : hit < 0 ? smooth(-FLY, -FLY + 40, hit) : 1 - smooth(50, 130, hit);
          // A short bright trail behind the hoop in flight.
          if (on > 0.02 && hit < 0) {
            const k0 = clamp((hit + FLY) / FLY);
            for (let s = 0; s < 3 && n < bolts.max; s++) {
              hoopPath(d, a.set(f.x, 0, f.z), Math.max(0, k0 - 0.07 * s), 0.35 * H, b);
              hoopPath(d, a, Math.max(0, k0 - 0.07 * (s + 1)), 0.35 * H, c);
              bolts.put(n++, b, c, (0.06 - 0.016 * s) * H, (0.045 - 0.016 * s) * H, 0.8, 0.85, 1, on * (0.7 - 0.2 * s));
            }
          }
          hoops[i]!.set(d, a.set(f.x, 0, f.z), (hit + FLY) / FLY, hit, r, 0.35 * H, on, (last ? 0.25 : 0.6) * pulse(hit, 0, 10, 110));
          rings[i]!((hit + 20) / 380, !tell && hit > -20 ? (plus ? 0.35 : 0.6) * (1 - smooth(180, 380, hit)) : 0);
          clang(light, 2 * C + i * C, C, null, 0, 0, 80 + i, tell ? -1 : hit / 1000, b.set(f.x, T * 0.3, f.z + 0.15), (plus ? 0.6 : 1.15) * (last ? 0.9 : 1));
          // A small glint only (the final blow is frozen by the hit-stop: no wide glare left round the foe).
          for (const j of [0, 1]) {
            const g = !tell && hit >= 0 ? Math.exp(-hit / 45) : 0;
            light.put(2 * C + i * C + j, f.x, T * 0.3, f.z + 0.3, (j ? 0.5 : 0.8) * T * (0.5 + 0.5 * g) * (last ? 0.5 : 1), 1.4, 1.3, 1, g * (j ? 0.3 : 0.6) * (last ? 0.45 : 1));
          }
        });
        bolts.show(n, 1);
        bolts.flush();
        light.flush();
        // Rubble and dust round the lip as the bell rises; dust when it tolls, when it sinks and when it breaks; bronze flaking and falling.
        for (let k = 0; k < 3; k++) {
          bell.surf(-0.9 + 0.9 * k, 0, a).add(home);
          rubble(chips, k * RC, RC, dust, k * RD, RD, 5 + k, (ms - 40 - 70 * k) / 1000, a, 0.75);
        }
        rubble(chips, 3 * RC, 0, dust, 3 * RD, RD, 31, tell ? -1 : (ms - TOLL) / 1000, b.set(home.x, 0.1, home.z + 0.5 * H), 1.1);
        rubble(chips, 3 * RC, tell ? 0 : RC, dust, 4 * RD, 2 * RD, 33, tell ? (ms - 1640) / 1000 : (ms - BREAK - 120) / 1000, c.set(home.x, 0.1, home.z + 0.45 * H), 1.2);
        for (let k = 0; k < 2; k++) {
          if (k) a.set(home.x, 0.5 * H, home.z + 0.3 * H);
          else bell.g.localToWorld(bell.surf(-0.25, 0.75, a));
          burst(chips, 4 * RC + k * FR, FR, 90 + k, { sec: tell ? -1 : (ms - (k ? BREAK : pop + 60)) / 1000, at: a, life: 1.0, speed: (k ? 3.2 : 1.8) * sc, up: (k ? 2.4 : 1.2) * sc, grav: 9, drag: 1, size: (k ? 0.09 : 0.06) * H, color: [BRONZE[0] * 1.1, BRONZE[1] * 1.0, BRONZE[2] * 0.9], to: [0.3, 0.2, 0.1], frame: F.shard, flat: 0.5, spread: 0.12, shrink: 0.7 });
        }
        shards?.set((ms - BREAK) / 1000, 1 - smooth(end - 360, end - 60, ms));
        // Bronze dust blown out of the break.
        burst(dust, 6 * RD, 2 * RD, 97, { sec: tell ? -1 : (ms - BREAK) / 1000, at: c.set(home.x, 0.5 * H, home.z + 0.2 * H), life: 1.1, speed: 1.6 * sc, up: 0.6 * sc, grav: 0.4, drag: 1.5, size: 0.3 * H, color: [0.62, 0.46, 0.27], to: [0.45, 0.38, 0.3], frame: F.smoke, flat: 0.4, alpha: 0.5, shrink: 1.6 });
        chips.flush();
        dust.flush();
      },
      dispose() {
        env.scene.remove(root);
        disposeTree(root);
      },
    };
  };
}

export const v6_120_tell = crackedBell('tell');
export const v6_120 = crackedBell('cast');
export const v6_120_plus = crackedBell('plus');
