// v6_046 "Nhật Nguyệt Giao Hòa" (R4, docs/animation/vfx3d/v6/v6_046.md, design-L2 §B6). Charge: a thick eclipse disc hangs over the
// middle of the field, behind the units — its gold half rises where it hangs (rays behind it, a glint running round its rim), and
// its ink half spreads in under it from the second ally, so at the release the two halves are one disc. Cast: they part along a soft
// bending cut, gold toward the team (back and up), ink toward the foes, ink dripping; a hollow core with a thin silver rim is left in
// the middle. Burst: the ink's edge sweeps each foe in turn as a curved blade of ink across the chest (100 ms apart, the last the
// largest), ink splashes, and each blow sends a mote of light to the core. Fade: the halves drift back and close where they began,
// the core fills, and one warm wash of light runs over the team with a few heal signs; only a thin eclipse ring is left, fading.
// `_plus`: the gold edge also lifts a violet ink scale off each ally — six motes, five fill the core, the sixth fades at its rim — and
// the wash is wider. Pure function of age; times come from V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { clamp, easeInOut, smooth } from '../../effectParts';
import { h, pulse } from '../../fxKit';
import { HEAL, signsUp } from '../../boonParts';
import { lines } from '../../lines';
import { quads } from '../../quads';
import { blot, INK, murk, VIOLET } from '../../shadeParts';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { rewindGuard } from './oceanStormParts';
import { DISC_PLANE, FACE, halfDisc, hollowCore, wash } from './twinEclipseParts';
import { sash } from './twinEclipseSash';

/** Delay between one foe's blow and the next (v6Gap of this key). */
const GAP = 100;
const SPLASH = 12;
const GLINT = 4;
const HEALS = 9;
const MOTE_FLIGHT = 380;

function twinEclipse(plus: boolean): Vfx3dFactory {
  const track = V6_TRACKS.get(plus ? 'v6_046_plus' : 'v6_046')!;
  const { release, impact, settle, end } = track;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const foes = env.struck.map((p) => p.clone().setY(0));
    const team = env.friends.map((p) => p.clone().setY(0));
    const N = foes.length;
    const mean = (l: THREE.Vector3[]) => l.reduce((s, p) => s.add(p), new THREE.Vector3()).multiplyScalar(1 / l.length);
    const fm = mean(foes);
    const tm = mean(team);
    const dir = fm.x >= env.from.x ? 1 : -1;
    // The second system's source: the second ally, or a spot behind the caster.
    const other = env.friends.find((f) => f.distanceTo(env.from) > 0.3);
    const src = other ? other.clone().setY(0) : env.from.clone().setX(env.from.x - dir * 0.8 * T);
    // The disc: over the middle of the field, behind the front of both rows.
    // Sized and hung so its top stays under the cutin's bars (about 30 % of the frame wide, its middle about 0.9 tall up).
    const D = 1.65 * T;
    const home = new THREE.Vector3((fm.x + tm.x) / 2, 1.2 * T, (fm.z + tm.z) / 2);
    // The gold half is the upper half on the team's side; the cut leans so that parting moves them apart across the field.
    const ang = Math.atan2(0.94, -dir * 0.35);
    const gold = halfDisc(root, false, ang, 1.3, 0, 0.35);
    const ink = halfDisc(root, true, ang, 4.1, src.x < home.x ? -0.7 : 0.7, -0.55);
    const core = hollowCore(root);
    core.mesh.position.copy(home).add(new THREE.Vector3(0, 0, 0.2));
    const CORE_R = D * 0.2;
    core.mesh.scale.setScalar((CORE_R * 2) / 0.78);
    // Where each half goes when they part: gold back and up over the team, ink across toward the foes.
    const goldAway = new THREE.Vector3(-dir * 0.8 * T, 0.16 * T, -0.1 * T);
    const inkAway = new THREE.Vector3(dir * 0.64 * T, 0.2 * T, 0);
    const stream = sash(root, 24, INK, [0.12, 0.07, 0.22], VIOLET, false, 2);
    const blows = foes.map((f, i) => {
      const last = i === N - 1;
      return { f, i, t: impact + i * GAP, last, chest: f.clone().setY(0.5 * T), blade: sash(root, 28, INK, [0.16, 0.08, 0.3], [1.05, 0.72, 1.7], false, 5 + i), power: last ? 1.3 : 1 + 0.06 * i };
    });
    // `_plus`: one gold sweep and one ink scale per ally (up to three), at the same beats.
    const lifts = (plus ? team.slice(0, 3) : []).map((a, j) => ({ a, t: impact + j * GAP, sweep: sash(root, 24, [1.5, 1.2, 0.55], [1.1, 0.7, 0.2], [1.7, 1.55, 1.1], true, 9 + j), scale: murk(root, 7 + j, 6) }));
    // Motes: one per blow, then (plus) one per lift; the sixth, if any, fades at the core's rim.
    const motes = [...blows.map((b) => ({ from: b.chest, t: b.t + 20 })), ...lifts.map((l) => ({ from: l.a.clone().setY(0.75 * T), t: l.t + 40 }))].map((m, k) => ({ ...m, k, rim: k === 5 }));
    const DRIPS = Math.max(6, Math.round(12 * q));
    const paint = quads(root, N * SPLASH + DRIPS, false, F.drop);
    const NA = team.length;
    const light = quads(root, N * (GLINT + 1) + motes.length * 2 + NA * HEALS * 2 + 2, true, F.soft);
    const trails = lines(root, motes.length * 3);
    const glow = wash(root);
    const span = Math.max(...team.map((p) => Math.abs(p.x - tm.x))) * 2 + 1.6 * T;
    const W = span * (plus ? 1.45 : 1.05);
    glow.mesh.scale.set(W, 1.5 * T, 1);
    glow.mesh.position.set(tm.x, 0.62 * T, tm.z + 0.4 * T);
    const reset = rewindGuard(root);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const mTo = new THREE.Vector3();
    const mOff = new THREE.Vector3();
    /** Where mote `m` is at `ms` (null before it leaves; after it lands it stays at its end). */
    const moteAt = (m: (typeof motes)[number], ms: number, out: THREE.Vector3) => {
      const k = clamp((ms - m.t) / MOTE_FLIGHT);
      const to = m.rim ? mTo.copy(home).add(mOff.set(-dir * CORE_R * 0.9, CORE_R * 0.5, 0.25)) : mTo.copy(home).add(mOff.set((h(m.k, 1, 3) - 0.5) * CORE_R * 0.6, (h(m.k, 2, 3) - 0.5) * CORE_R * 0.5, 0.25));
      const s = easeInOut(k);
      out.lerpVectors(m.from, to, s);
      out.y += Math.sin(Math.PI * s) * 0.8 * T;
      return out;
    };

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        // -- the disc: gold rises in place, ink spreads in from the second ally; they part, then close where they began --
        const part = smooth(release, release + 420, ms) * (1 - smooth(settle - 40, settle + 300, ms));
        const ringOnly = smooth(settle + 140, settle + 330, ms);
        const fade = 1 - smooth(settle + 290, end - 210, ms);
        const gScale = 0.62 + 0.38 * smooth(60, release - 60, ms);
        // At each blow the ink leans a little toward the foe it cuts.
        const lunge = Math.max(0, ...blows.map((x) => pulse(ms, x.t - 50, 40, 90)));
        gold.mesh.position.copy(home).addScaledVector(goldAway, part);
        gold.mesh.scale.setScalar(D * DISC_PLANE * gScale * (1 - 0.17 * part));
        gold.mesh.rotation.z = -dir * 0.12 * part;
        gold.set({ sec, fade: smooth(0, 160, ms) * fade, grow: smooth(20, 520, ms), body: 1 - ringOnly, lit: 0.75 + 0.25 * smooth(release - 200, release, ms) });
        ink.mesh.position.copy(home).addScaledVector(inkAway, part).add(a.set(dir * 0.25 * lunge, 0, 0));
        ink.mesh.position.z += 0.02;
        ink.mesh.scale.setScalar(D * DISC_PLANE * (0.94 + 0.06 * gScale) * (1 - 0.17 * part));
        ink.mesh.rotation.z = dir * 0.1 * part;
        ink.set({ sec: sec * 0.7, fade: smooth(160, 320, ms) * fade, grow: smooth(220, release - 20, ms), body: 1 - ringOnly, lit: 1 });
        // The ink pours in from the second ally: a sash rising from its shoulder into the lower half, gone by the release.
        const sp = (u: number, out: THREE.Vector3) => {
          a.set(src.x, 0.7 * T, src.z);
          b.copy(home).add(c.set(dir * 0.1 * D, -0.25 * D, 0.1));
          out.lerpVectors(a, b, u);
          out.y += Math.sin(Math.PI * u) * 0.55 * T;
          out.z += Math.sin(Math.PI * u) * 0.3;
          return out;
        };
        stream.set(sp, (u) => 0.16 * T * (0.35 + 0.65 * u) * smooth(1, 0.9, u), smooth(180, 560, ms), smooth(480, release + 40, ms), 1, sec);
        // The hollow core: opens as they part, fills as the motes land, gone with the body.
        const landed = motes.filter((m) => !m.rim && ms >= m.t + MOTE_FLIGHT).length;
        const fill = clamp(landed / 5) * (1 - smooth(settle + 260, settle + 520, ms));
        core.set(sec, fade * (1 - ringOnly), part, fill);

        let p = 0;
        let l = 0;
        // Ink drips from the lower half while it is apart.
        for (let k = 0; k < DRIPS; k++) {
          const j = N * SPLASH + k;
          const cyc = 420;
          const t0 = release + 200 + h(k, 0, 21) * cyc;
          const age = ms - t0;
          if (part < 0.3 || age < 0 || ms > settle) {
            paint.hide(j);
            continue;
          }
          const tt = (age % cyc) / 1000;
          a.copy(ink.mesh.position).add(c.set((h(k, 1, 21) - 0.5) * D * 0.6, -0.36 * D - 4.5 * tt * tt, 0.1));
          paint.put(j, a.x, a.y, a.z, 0.12 + 0.06 * h(k, 2, 21), INK[0] + 0.1, INK[1] + 0.06, INK[2] + 0.2, 0.9 * (1 - smooth(0.18, 0.3, tt)));
          paint.stretch(j, 0, -0.5, 0);
          paint.look(j, F.drop, 0, 0.6);
        }
        // -- the blows: a curved blade of ink across each foe's chest, a splash, a small brief glare --
        for (const x of blows) {
          const age = ms - x.t;
          const reach = 0.75 * T * x.power;
          // A crescent across the chest: part of a circle centred low behind the foe, from its field side over to its far side.
          const path = (u: number, out: THREE.Vector3) => {
            const th = Math.PI / 2 + dir * (0.85 - 1.5 * u);
            return out.set(x.f.x + Math.cos(th) * reach, x.chest.y - 0.75 * T + Math.sin(th) * reach * 1.15, x.f.z + 0.3 + 0.2 * Math.sin(Math.PI * u));
          };
          const head = smooth(-60, 40, age);
          const tail = smooth(10, 140, age);
          x.blade.set(path, (u) => 0.34 * T * x.power * (0.12 + 0.88 * u ** 1.4) * smooth(1, 0.86, u), head, tail, age > -60 && age < 150 ? 1 : 0, sec);
          blot(paint, x.i * SPLASH, SPLASH, light, l, GLINT, 30 + x.i, age / 1000, a.set(x.f.x, x.chest.y, x.f.z + 0.2), 0.75 * x.power);
          l += GLINT;
          const glare = age >= 0 && age < 100 ? Math.exp(-age / 35) * (1 - smooth(70, 100, age)) : 0;
          light.put(l, x.f.x, x.chest.y, x.f.z + 0.3, 0.6 * T * (x.last ? 1.1 : 1), 0.9, 0.7, 1.3, 0.5 * glare);
          light.look(l++, F.soft);
          p += SPLASH;
        }
        // -- `_plus`: a gold sweep up over each ally lifts a violet scale off it --
        for (const x of lifts) {
          const age = ms - x.t;
          // A gold crescent rising round the ally's field side, from its feet to over its head.
          const path = (u: number, out: THREE.Vector3) => {
            const th = -Math.PI / 2 + Math.PI * 0.95 * u;
            return out.set(x.a.x + dir * Math.cos(th) * 0.5 * T, 0.55 * T + Math.sin(th) * 0.5 * T, x.a.z + 0.3 + 0.15 * Math.sin(Math.PI * u));
          };
          x.sweep.set(path, (u) => 0.22 * T * (0.15 + 0.85 * u ** 1.3) * smooth(1, 0.86, u), smooth(-50, 60, age), smooth(40, 200, age), age > -50 && age < 220 ? 0.9 : 0, sec);
          const lift = clamp(age / 420);
          x.scale.mesh.position.set(x.a.x - dir * 0.1 * lift, (0.62 + 0.7 * lift) * T, x.a.z - 0.4 * lift);
          x.scale.mesh.rotation.x = FACE;
          x.scale.mesh.scale.setScalar(0.34 * T * (1 - 0.4 * lift));
          x.scale.set(sec, age > -150 ? smooth(-150, -60, age) * (1 - smooth(120, 420, age)) : 0, 0.75 - 0.5 * lift);
        }
        // -- motes: a star of light with a short streak, flying from each blow (and lift) to the core --
        let n = 0;
        for (const m of motes) {
          const k = (ms - m.t) / MOTE_FLIGHT;
          const gone = m.rim ? smooth(1, 1.6, k) : smooth(1.05, 1.3, k);
          const show = k > 0 ? smooth(0, 0.1, k) * (1 - gone) * (1 - smooth(settle + 200, settle + 400, ms)) : 0;
          if (show <= 0.01) {
            light.hide(l);
            light.hide(l + 1);
            l += 2;
            continue;
          }
          moteAt(m, ms, a);
          const s = 0.15 * T * (m.rim ? 1 + 0.8 * gone : 1);
          light.put(l, a.x, a.y, a.z, s * 2.2, 1.3, 1, 0.5, 0.55 * show);
          light.look(l++, F.soft);
          light.put(l, a.x, a.y, a.z, s * 1.3, 1.6, 1.45, 1, 0.7 * show);
          light.look(l++, F.star, sec * 2 + m.k);
          if (k < 1) {
            moteAt(m, ms - 45, b);
            trails.put(n++, b, a, 0.004, 0.05 * T, 1.3, 1, 0.45, 0.9 * show);
            moteAt(m, ms - 90, c);
            trails.put(n++, c, b, 0.002, 0.004, 1.2, 0.9, 0.4, 0.5 * show);
          }
        }
        trails.show(n, 1);
        trails.flush();
        // -- the release: one wash of warm light over the team, and a few heal signs over each ally (once) --
        const WASH0 = settle + 90;
        const WASH_MS = 460;
        const wk = clamp((ms - WASH0) / WASH_MS);
        const front = dir * (1.05 - 2.2 * wk);
        glow.set(front, (ms > WASH0 ? smooth(0, 0.08, wk) : 0) * (1 - smooth(0.8, 1, wk)), sec);
        team.forEach((f, j) => {
          // Each ally's signs rise as the wash's front passes it.
          const lx = (f.x - tm.x) / (W / 2);
          const pass = WASH0 + (WASH_MS * (dir * 1.05 - lx)) / (dir * 2.2);
          signsUp(light, l, HEALS, 40 + j, (ms - pass) / 1000, f, T, HEAL, 'plus', 0.2, 0.45, 0.2 * T);
          l += HEALS * 2;
        });
        for (; l < light.n; l++) light.hide(l);
        for (; p < N * SPLASH; p++) paint.hide(p);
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

export const v6_046 = twinEclipse(false);
export const v6_046_plus = twinEclipse(true);
