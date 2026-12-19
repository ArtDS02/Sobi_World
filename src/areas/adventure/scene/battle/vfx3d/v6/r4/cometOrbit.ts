// v6_050 "Ngân Hà Thức Giấc" (R4, docs/animation/vfx3d/v6/v6_050.md, design-L2 §B7). Charge: a slanted tear of starry night opens
// where it hangs over the middle of the field (its lips burn blue on one side, rose on the other) while a great gold star — a white
// heart, turning rays — flies in an arc from the caster to its near end; faint dotted paths show where it will go. Cast: the star runs
// through the tear and turns void blue-violet as it goes (half gold, half violet at the mouth), leaves by the far end and splits into
// strands, each winding into a leaning comet orbit round one foe (a lit ribbon, bright head, violet tail, dimmed behind the foe).
// Burst: foe by foe, 100 ms apart, the orbit tightens, its head dives into the chest and the ring breaks into pieces that hang, then
// go; the last is the largest. Fade: the tear closes in place, blue mana drops fly from the hits to above and behind each ally, and a
// small gold star dies over the caster. `_plus` (the rescue branch, shown on one ally): no orbit and no hit — one thick strand of
// stars runs from the tear to the ally, a clear column of starlight rises there with motes climbing it, one mana drop rests above.
// Pure function of age; times come from V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { clamp, easeInOut, easeOut, smooth } from '../../effectParts';
import { burst, rise } from '../../fxKit';
import { MP } from '../../boonParts';
import { quads } from '../../quads';
import { rift, VOID, VOID_HOT } from '../../riftParts';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { rewindGuard } from './oceanStormParts';
import { FACE } from './twinEclipseParts';
import { sash } from './twinEclipseSash';
import { bigStar, orbitPoint, starColumn } from './cometOrbitParts';

/** Delay between one foe's blow and the next (v6Gap of this key). */
const GAP = 100;
const DOTS = 9;
const GLINTS = 10;
const ARC = Math.PI * 1.7;

function cometOrbit(plus: boolean): Vfx3dFactory {
  const track = V6_TRACKS.get(plus ? 'v6_050_plus' : 'v6_050')!;
  const { release, impact, settle, end } = track;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const mean = (l: THREE.Vector3[]) => l.reduce((s, p) => s.add(p), new THREE.Vector3()).multiplyScalar(1 / l.length);
    const team = env.friends.map((p) => p.clone().setY(0));
    const tm = mean(team);
    // The rescue branch is played on one ally; the attack on the foes struck.
    const foes = plus ? [] : env.struck.map((p) => p.clone().setY(0));
    const ally = plus ? env.struck[0]!.clone().setY(0) : null;
    const N = foes.length;
    const dir = plus ? (tm.x <= 0 ? 1 : -1) : mean(foes).x >= env.from.x ? 1 : -1;
    const midX = plus ? tm.x + dir * 1.55 * T : (mean(foes).x + tm.x) / 2;
    const zMid = plus ? tm.z : (mean(foes).z + tm.z) / 2;
    // The tear: over the middle of the field, slanted ~29° (its far end up), opening in place.
    const tear = rift(root, 3);
    tear.mesh.position.set(midX, 1.25 * T, zMid - 0.1 * T);
    tear.mesh.rotation.set(FACE, 0, dir * 0.5);
    const star = bigStar(root);
    const ember = bigStar(root);
    // The attack enters at the near end and leaves by the far one; the rescue the other way, so its strand leaves toward the team.
    const sA = plus ? 0.5 : -0.5;
    const sB = -sA;
    const tearPt = (s: number, out: THREE.Vector3) => out.set(s, 0, 0).applyMatrix4(tear.mesh.matrix);
    const hand = env.from.clone().setY(0.6 * T);
    // Orbits: one leaning ring round each foe's chest, its size kept clear of the next foe.
    const orbits = foes.map((f, i) => {
      const last = i === N - 1;
      const near = Math.min(10, ...foes.filter((o) => o !== f).map((o) => Math.hypot(o.x - f.x, (o.z - f.z) * 1.6)));
      const rx = clamp(near * 0.4, 0.4 * T, 0.42 * T);
      return { f, i, last, t: impact + i * GAP, c: f.clone().setY(0.5 * T), rx, rz: rx * 0.55, tilt: dir * (0.36 + 0.06 * i), power: last ? 1.35 : 1 + 0.05 * i, strand: sash(root, 24, [0.8, 0.65, 1.45], [0.45, 0.35, 1.1], [1.4, 1.1, 0.5], true, 20 + i), ring: sash(root, 48, [1.45, 1.15, 0.65], [0.9, 0.6, 1.4], [1.5, 1.3, 0.8], true, 30 + i) };
    });
    for (const o of orbits) o.ring.tailTone([0.4, 0.28, 1.0], 1);
    const lifeline = plus ? sash(root, 32, [0.55, 0.45, 1.1], [0.3, 0.22, 0.8], [1.2, 0.85, 0.3], true, 9) : null;
    lifeline?.tailTone([1.5, 1.2, 0.55], 0.6);
    const column = plus ? starColumn(root, 0.36 * T, 1.4 * T) : null;
    if (column && ally) column.mesh.position.copy(ally);
    const goals = plus ? [ally!] : foes;
    const MOTES = plus ? Math.max(15, Math.round(22 * q)) : 0;
    const drops = plus ? 1 : team.length;
    const SPARKS = plus ? 8 : 0;
    const light = quads(root, goals.length * DOTS + N * (GLINTS + 3) + drops * 3 + MOTES + SPARKS, true, F.soft);
    const reset = rewindGuard(root);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const e = new THREE.Vector3();
    const bez = (p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, t: number, out: THREE.Vector3) => out.set(0, 0, 0).addScaledVector(p0, (1 - t) ** 2).addScaledVector(p1, 2 * t * (1 - t)).addScaledVector(p2, t * t);

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        // -- the tear: opens where it hangs, longer and wider, closes in place after the blows --
        const L = T * (0.4 + 1.15 * easeOut(smooth(0, 700, ms)));
        tear.mesh.scale.set(L, 1.05 * T, 1);
        tear.mesh.updateMatrix();
        tear.set(smooth(40, 520, ms) * (1 - smooth(settle - 310, settle + 90, ms)), smooth(0, 140, ms) * (1 - smooth(settle - 160, settle + 160, ms)), sec);
        const exit = tearPt(sB, e);
        // -- the star: an arc from the caster to the near end, through the tear (changing colour), gone into strands at the far end --
        const S = 1.05 * T;
        if (ms < release) {
          const k = easeInOut(clamp(ms / release));
          tearPt(sA, b);
          a.lerpVectors(hand, b, k);
          a.y += Math.sin(Math.PI * k) * 0.55 * T;
        } else {
          const k = smooth(release, 1500, ms);
          tearPt(sA + (sB - sA) * k, a);
          a.z += 0.05;
        }
        const through = smooth(release, 1580, ms);
        star.mesh.position.copy(a);
        star.mesh.scale.set(S * (plus ? -dir : dir) * (1 - 0.6 * smooth(1450, 1600, ms)), S * (1 - 0.6 * smooth(1450, 1600, ms)), 1);
        star.set(sec, smooth(0, 120, ms) * (1 - smooth(1480, 1620, ms)), 1.2 - 2.4 * through, 1);
        // The last small gold star, dying over the caster.
        ember.mesh.position.set(env.from.x, 1.05 * T, env.from.z - 0.2 * T);
        ember.mesh.scale.setScalar(0.34 * T * (1 - 0.4 * smooth(settle, end - 300, ms)));
        ember.set(sec, smooth(settle, settle + 160, ms) * (1 - smooth(settle + 500, end - 320, ms)), 1.2, 0.5);

        let l = 0;
        // Faint dotted paths to where the star will go, through the charge.
        const hint = 0.4 * smooth(200, 420, ms) * (1 - smooth(1050, 1300, ms));
        for (const g of goals) {
          c.copy(g).setY(plus ? 1.1 * T : 0.55 * T);
          b.lerpVectors(exit, c, 0.5).setY(Math.max(exit.y, c.y) + 0.35 * T);
          for (let k = 0; k < DOTS; k++) {
            if (hint <= 0.01) {
              light.hide(l++);
              continue;
            }
            bez(exit, b, c, (k + 0.5) / DOTS + 0.02 * Math.sin(sec * 3), a);
            light.put(l, a.x, a.y, a.z, 0.13 * T, 0.75, 0.65, 1.4, 1.4 * hint);
            light.look(l++, F.soft);
          }
        }
        // -- the attack: strands to the orbits, orbits tightening, dives, breaks --
        for (const o of orbits) {
          const age = ms - o.t;
          const t0 = 1080 + o.i * 40;
          const startTh = Math.PI * 0.6;
          orbitPoint(o.c, o.rx, o.rz, o.tilt, startTh, c);
          b.lerpVectors(exit, c, 0.5).setY(Math.max(exit.y, c.y) + 0.3 * T);
          o.strand.set((u, out) => bez(exit, b, c, u, out), (u) => 0.05 * T * (0.3 + 0.7 * u), smooth(t0, t0 + 180, ms), smooth(t0 + 150, t0 + 330, ms), 0.8, sec);
          // The ring: drawn from its start round the foe, turning; squeezed before the blow, broken by it, its pieces hang and go.
          const draw = smooth(t0 + 170, t0 + 360, ms);
          const turn = startTh + ARC * draw + Math.max(0, ms - t0 - 360) * 0.004;
          const squeeze = 1 - 0.52 * smooth(o.t - 100, o.t - 5, ms);
          const spread = age > 0 ? 0.5 * easeOut(clamp(age / 160)) + 0.15 * clamp(age / 600) : 0;
          const rr = squeeze + spread * (o.last ? 1.25 : 1);
          const gone = 1 - smooth(o.t + 260, o.t + 520, ms);
          const ring = (u: number, out: THREE.Vector3) => orbitPoint(o.c, o.rx * rr, o.rz * rr, o.tilt, turn - (1 - u) * ARC * draw, out).p;
          const back = (u: number) => (0.25 + 0.75 * u) * (1 - 0.75 * orbitPoint(o.c, o.rx, o.rz, o.tilt, turn - (1 - u) * ARC * draw, a).back);
          o.ring.crack(smooth(o.t - 5, o.t + 50, ms));
          o.ring.set(ring, (u) => 0.085 * T * o.power * Math.sin(Math.PI * u) ** 0.6, 1.001, 0, draw > 0.01 ? gone : 0, sec, back);
          // The head: a bright star at the ring's head, diving into the chest just before the blow.
          const dive = smooth(o.t - 60, o.t, ms);
          ring(1, a).lerp(o.c, dive);
          const hv = draw > 0.05 && age < 20 ? 1 : 0;
          light.put(l, a.x, a.y, a.z + 0.05, 0.26 * T * o.power, 1.5, 1.2, 0.6, 0.7 * hv);
          light.look(l++, F.soft);
          light.put(l, a.x, a.y, a.z + 0.06, 0.22 * T * o.power, 1.6, 1.4, 1, 0.8 * hv);
          light.look(l++, F.star, sec * 3 + o.i);
          // A small, brief glare (gone within 100 ms), and glints thrown slowly out that stop and hang.
          const glare = age >= 0 && age < 100 ? Math.exp(-age / 35) * (1 - smooth(70, 100, age)) : 0;
          light.put(l, o.c.x, o.c.y, o.c.z + 0.3, 0.6 * T * (o.last ? 1.1 : 1), 0.95, 0.85, 1.5, 0.5 * glare);
          light.look(l++, F.soft);
          burst(light, l, GLINTS, 60 + o.i, { sec: age / 1000, at: o.c, life: 0.65, speed: 2.4 * o.power, up: 0.6, grav: 0, drag: 4.5, size: 0.11 * T * Math.sqrt(o.power), color: VOID_HOT, to: VOID, frame: F.star, alpha: 0.85, flat: 0.5 });
          l += GLINTS;
        }
        // -- the rescue: one thick strand to the ally, a column of starlight, motes climbing --
        if (lifeline && column && ally) {
          c.copy(ally).setY(1.15 * T);
          b.lerpVectors(exit, c, 0.5).setY(Math.max(exit.y, c.y) + 0.25 * T);
          lifeline.set((u, out) => bez(exit, b, c, u, out), (u) => 0.22 * T * (0.78 + 0.22 * u) * smooth(1, 0.92, u), smooth(1150, 1450, ms), smooth(1680, 1900, ms), 0.8, sec);
          // Stars running down the strand toward the ally.
          const run = smooth(1150, 1250, ms) * (1 - smooth(1650, 1850, ms));
          for (let k = 0; k < SPARKS; k++) {
            const u = ((ms - 1150) / 700 + k / SPARKS) % 1;
            const shown = run * smooth(0, 0.1, u) * (u < smooth(1150, 1450, ms) ? 1 : 0);
            bez(exit, b, c, u, a);
            light.put(l, a.x, a.y, a.z + 0.04, 0.16 * T, 1.3, 0.95, 0.35, 0.8 * shown);
            light.look(l++, F.star, sec * 2 + k);
          }
          column.set(sec, smooth(1600, 1700, ms) * (1 - smooth(settle - 50, settle + 250, ms)) * 0.85, easeOut(smooth(1600, 1820, ms)));
          rise(light, l, MOTES, 77, { sec: (ms - 1650) / 1000, dur: 0.45, life: 0.85, at: (_b, k) => a.set(ally.x + Math.cos(k * 2.4) * 0.3 * T, 0.1 * T, ally.z + Math.sin(k * 2.4) * 0.2 * T), rise: 1.6 * T, jitter: 0.1 * T, size: 0.1 * T, color: VOID_HOT, to: [1.5, 1.2, 0.55], frame: F.star, alpha: 0.85, grow: 0.5 });
          l += MOTES;
        }
        // -- mana drops: from the hits (or the column's top) to above and behind each ally, resting there, then going --
        const homes = plus ? [ally!] : team;
        homes.forEach((f, j) => {
          const from = plus ? c.copy(ally!).setY(1.5 * T) : c.copy(foes[j % N]!).setY(0.6 * T);
          const to = b.set(f.x - dir * 0.22 * T, 1.22 * T, f.z - 0.35 * T);
          const t0 = settle - 40 + j * 70;
          const k = easeInOut(clamp((ms - t0) / 480));
          a.lerpVectors(from, to, k);
          a.y += Math.sin(Math.PI * k) * (plus ? 0.15 : 0.6) * T;
          const show = ms > t0 ? smooth(t0, t0 + 80, ms) * (1 - smooth(end - 650, end - 300, ms)) : 0;
          const bob = 0.03 * T * Math.sin(ms / 140 + j);
          light.put(l, a.x, a.y + bob, a.z, 0.36 * T, MP[0] * 0.6, MP[1] * 0.6, MP[2] * 0.7, 0.5 * show);
          light.look(l++, F.soft);
          light.put(l, a.x, a.y + bob, a.z + 0.02, 0.19 * T, MP[0], MP[1], MP[2], 0.95 * show);
          light.stretch(l, 0, k < 1 ? -0.08 : 0, 0);
          light.look(l++, F.drop, 0, 0.75);
          light.put(l, a.x - 0.02 * T, a.y + bob + 0.02 * T, a.z + 0.03, 0.06 * T, 1.4, 1.5, 1.7, 0.9 * show);
          light.look(l++, F.soft);
        });
        for (; l < light.n; l++) light.hide(l);
        light.flush();
      },
      dispose() {
        env.scene.remove(root);
        disposeTree(root);
      },
    };
  };
}

export const v6_050 = cometOrbit(false);
export const v6_050_plus = cometOrbit(true);
