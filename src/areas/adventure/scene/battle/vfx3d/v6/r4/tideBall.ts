// v6_042 "Rạp Xiếc Thủy Triều" (R4, docs/animation/vfx3d/v6/v6_042.md), drawn with water / boon parts and tideBallParts.
// Charge: a pool ripples before the caster, a clear water ball pops out and bounces, its shadow marking the way; three soft foam
// hoops appear in place over the field. Cast: a long swell carries the ball on its crest through the hoops to hang above the first
// foe. Burst: the skin opens and, one foe after another (108 ms apart), a wave rises behind the foe and breaks over it, its lip
// crashing down in front of the face in spray, with a crown and a pool — the last the largest. Fade: over every ally (behind, above) a glass lens forms, MP drops fall through its
// middle, its rim gathers into rising accuracy arrows; it breaks into drops, the pools dry. No cloud, no lightning. Pure of age.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { chevron, MP } from '../../boonParts';
import { clamp, easeInOut, easeOut, easeOut3, ripple, smooth } from '../../effectParts';
import { burst, h, type Rgb } from '../../fxKit';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { pool, waveRing } from '../../waterParts';
import { rewindGuard } from './crackedBellParts';
import { lens, rideWave, waterBall, waterCurl } from './tideBallParts';

/** Delay between one foe's pour and the next (v6Gap of this key). */
export const GAP = 108;
const [FOAM, TEAL, SHADOW]: [Rgb, Rgb, Rgb] = [[0.93, 1, 1], [0.3, 0.85, 0.9], [0.05, 0.25, 0.32]];
const [GOLD, DEEP]: [Rgb, Rgb] = [[1, 0.93, 0.55], [0.2, 0.5, 1]];

function tideBall(): Vfx3dFactory {
  const track = V6_TRACKS.get('v6_042')!;
  const { release, impact, settle, end } = track;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const foes = env.struck;
    const N = foes.length;
    const friends = env.friends;
    const src = env.from;
    const midX = foes.reduce((s, t) => s + t.x, 0) / N;
    const dir = Math.sign(midX - src.x) || 1;
    const R = Math.max(0.46 * T, 0.8);
    const hitAt = (i: number) => impact + i * GAP;
    const last = hitAt(N - 1);
    // -- the ball's way: out of the pool, two bounces, the wave's ride through the hoops, then from foe to foe above their heads --
    const D = Math.abs(foes[0]!.x - src.x);
    const p0 = new THREE.Vector3(src.x + dir * 0.17 * D, 0, src.z + 0.35);
    const p1 = p0.clone().setX(p0.x + dir * 0.09 * D);
    const s0 = p1.clone().setX(p1.x + dir * 0.07 * D);
    const above = (t: THREE.Vector3, out: THREE.Vector3, s = 1) => out.set(t.x, 1.2 * T + R * s, t.z - 0.25);
    const f1 = above(foes[0]!, new THREE.Vector3());
    const ctl = new THREE.Vector3((s0.x + f1.x) / 2, f1.y * 0.9, (s0.z + f1.z) / 2);
    const bez = (u: number, out: THREE.Vector3) => {
      const v = 1 - u;
      return out.set(v * v * s0.x + 2 * v * u * ctl.x + u * u * f1.x, v * v * R + 2 * v * u * ctl.y + u * u * f1.y, v * v * s0.z + 2 * v * u * ctl.z + u * u * f1.z);
    };
    const RIDE = 1550;
    const rideU = (ms: number) => easeInOut(clamp((ms - release) / (RIDE - release)));
    /** Scale of the ball: grows out of the pool, spends water at every pour, bursts after the last. */
    const ballScale = (ms: number) => (0.3 + 0.7 * easeOut3(clamp((ms - 60) / 270))) * (1 - 0.12 * foes.filter((_, i) => ms > hitAt(i)).length) * (1 - smooth(last + 30, last + 90, ms));
    const ballAt = (ms: number, out: THREE.Vector3) => {
      const s = ballScale(ms);
      if (ms < 330) return out.set(p0.x, R * s, p0.z);
      if (ms < 620) {
        const u = (ms - 330) / 290;
        return out.set(p0.x + (p1.x - p0.x) * u, R + 0.6 * T * 4 * u * (1 - u), p0.z);
      }
      if (ms < release) {
        const u = (ms - 620) / (release - 620);
        return out.set(p1.x + (s0.x - p1.x) * u, R + 0.3 * T * 4 * u * (1 - u), p0.z);
      }
      if (ms < RIDE) return bez(rideU(ms), out);
      // Above the foes: over foe i at its pour (lead 40 ms), gliding between them; a slow bob while it hangs.
      let i = 0;
      while (i < N - 1 && ms > hitAt(i) - 40) i++;
      const a = above(foes[Math.max(0, i - 1)]!, A, s);
      const b = above(foes[i]!, B, s);
      const u = i === 0 ? 1 : easeInOut(clamp((ms - (hitAt(i - 1) - 40)) / GAP));
      return out.lerpVectors(a, b, u).setY(a.y + (b.y - a.y) * u + 0.04 * T * Math.sin(ms / 90));
    };
    const [A, B] = [new THREE.Vector3(), new THREE.Vector3()];
    const ball = waterBall(root);
    const splitCrown = waveRing(root, 0.9, 0.25);
    const startPool = pool(root, 1.7 * T, 0.95 * T);
    startPool.mesh.position.set(p0.x, 0.015, p0.z);
    const startRipple = ripple(root, 1.9 * T, 1.05 * T, 0x22c8d8, 0xeafcff);
    startRipple.mesh.position.set(p0.x, 0.02, p0.z);
    // The hoops: standing rings of foam on the ride, turned so the camera sees them open; each has its passing moment.
    const YAW = dir * 0.55;
    const hoops = [0.12, 0.3, 0.95].map((u, k) => {
      const ring = waveRing(root, 0.3, 0);
      const at = bez(u, new THREE.Vector3());
      ring.mesh.rotation.set(0, YAW, Math.PI / 2);
      let pass = release;
      while (pass < RIDE && rideU(pass) < u) pass += 5;
      return { ring, at, pass, k };
    });
    // The riding wave: a long swell from the caster's feet to past the first foe, its crest under the ball.
    const wave = rideWave(root);
    const wx0 = src.x - dir * 0.35 * T;
    const WL = Math.abs(f1.x - wx0) + 0.6 * T;
    const WH = 2.4 * T;
    wave.mesh.position.set(wx0, 0, (src.z + foes[0]!.z) / 2 - 0.1);
    wave.mesh.scale.set(dir * WL, WH, 1);
    // Per foe: the breaking wave, a splash crown where its lip lands and a pool at its feet; sizes kept off the neighbours.
    const room = (t: THREE.Vector3) => Math.min(1.25 * T, ...foes.filter((o) => o !== t).map((o) => Math.hypot(o.x - t.x, (o.z - t.z) * 0.55) * 0.9));
    const pours = foes.map((t, i) => {
      const big = i === N - 1 ? 1.3 : 1;
      const S = Math.max(0.65 * T, Math.min(0.85 * T, 0.85 * room(t)));
      const x = { t: hitAt(i), big, S, curl: waterCurl(root, i + 1), crown: waveRing(root, 0.5, 0.6), wet: pool(root, 1.6 * T, 0.85 * T) };
      for (const [m, px, pz] of [[x.wet.mesh, 0, 0], [x.crown.mesh, -dir * 0.4 * S, 0.1], [x.curl.mesh, 0, 0.15]] as const) m.position.set(t.x + px, 0.01, t.z + pz);
      return x;
    });
    const lenses = friends.map(() => lens(root));
    // Each lens sits behind and above its ally's head; an ally with another one standing just behind it gets its lens moved toward
    // the open field instead, so no glass lies on a team-mate's body.
    const lensAt = friends.map((fr) => {
      const crowd = friends.some((o) => o !== fr && Math.abs(o.x - fr.x) < 0.6 * T && o.z < fr.z - 0.3);
      return new THREE.Vector3(fr.x + dir * (crowd ? 0.7 : 0.04) * T, (crowd ? 1.45 : 1.22) * T, fr.z - 0.4);
    });
    // A plain lens too close above a moved one steps aside toward the field as well.
    lensAt.forEach((l, j) => {
      const moved = lensAt.some((m, k) => k !== j && m.y > 1.3 * T && Math.abs(m.x - l.x) < 0.45 * T);
      if (l.y < 1.3 * T && moved) l.x += dir * 0.5 * T;
    });
    // Paint: the ball's shadow and its dots, splashes, the ball's burst; light: the sheen, the halos, MP drops, arrows, the lens drops.
    const [NSP, NBB, NHF, NA, NLD] = [Math.max(8, Math.round(16 * q)), Math.max(10, Math.round(18 * q)), Math.max(18, Math.round(30 * q)), 9, 6];
    const [I_SP, I_BB] = [6, 6 + N * NSP];
    const [I_LD, I_HF] = [I_BB + NBB, I_BB + NBB + 3 * NSP];
    const [I_AR, PS, LS] = [I_HF + 3 * NHF, 2 * NA + 3, 4 + NA + NLD];
    const paint = quads(root, I_AR + friends.length * PS, false, F.drop);
    const light = quads(root, 2 + N + friends.length * LS, true, F.soft);
    const reset = rewindGuard(root);
    const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        const pg = smooth(0, 120, ms) * (1 - smooth(release + 100, release + 500, ms));
        startPool.set(easeOut(clamp(ms / 300)), sec, 0.8 * pg);
        startRipple.set(sec, 0.7 * pg);
        const s = ballScale(ms);
        const bf = smooth(60, 140, ms) * (s > 0.05 ? 1 : 0);
        ballAt(ms, c);
        ball.group.position.copy(c);
        const land = ms > 600 && ms < 680 ? Math.sin(Math.PI * (ms - 600) / 80) : 0;
        ball.group.scale.set(R * s * (1 + 0.12 * land), R * s * (1 - 0.15 * land), R * s);
        ball.body.rotation.z = -dir * ((c.x - p0.x) / R);
        ball.set(sec, bf, 0.3 * smooth(impact - 200, impact, ms));
        for (let k = 0; k < 2; k++) {
          const ang = sec * 3.2 + k * Math.PI;
          if (bf <= 0.01) light.hide(k);
          else light.put(k, c.x + Math.cos(ang) * R * s * 0.72, c.y + Math.sin(ang) * R * s * 0.72, c.z + R * s, 0.22 * R * s, k ? 1.1 : 0.7, k ? 0.8 : 1.2, k ? 1.3 : 1, 0.55 * bf);
          light.look(k, F.soft);
        }
        const open = smooth(impact - 160, impact - 60, ms) * (1 - smooth(last + 20, last + 70, ms));
        splitCrown.mesh.position.set(c.x, c.y + R * s * 0.82, c.z);
        splitCrown.set(R * s * 0.4, R * 0.3 * open, sec, 0.7 * open);
        // The shadow on the ground under the ball, and dots ahead along where it will fly (charge and ride only).
        const shadowK = smooth(80, 200, ms) * (1 - smooth(RIDE - 150, RIDE, ms));
        for (let k = 0; k < 6; k++) {
          const ahead = k === 0 ? 0 : 60 + k * 90;
          ballAt(Math.min(RIDE - 1, ms + ahead), a);
          const g = shadowK * (k === 0 ? 0.55 : 0.4 * (1 - k / 7));
          if (g <= 0.01) {
            paint.hide(k);
            continue;
          }
          paint.put(k, a.x, 0.03, a.z + 0.05, k ? 0.16 * T : R * (1.4 - 0.35 * clamp(a.y / (2 * T))), SHADOW[0], SHADOW[1], SHADOW[2], g);
          paint.look(k, F.soft, 0, 0.45);
        }
        // -- the wave carrying the ball up toward the hoops, left behind in the middle of the field --
        const ride = rideU(ms);
        const wg = smooth(release - 80, release + 80, ms) * (1 - smooth(1260, 1450, ms));
        bez(Math.min(ride, 0.62), a);
        const crest = clamp(Math.abs(a.x - wx0) / WL);
        const top = clamp((a.y - R * ballScale(ms) * 1.05) / WH, 0.12, 0.92) * (1 - 0.6 * smooth(1260, 1450, ms));
        wave.set(sec * 1.4, wg * 0.95, crest, top);
        // -- the hoops: appear in place, ripple as the ball passes, then burst into foam --
        hoops.forEach((hp) => {
          const born = 280 + hp.k * 90;
          const grow = easeOut3(clamp((ms - born) / 360));
          // Once the ball is through, the hoop opens out and thins away within ~120 ms, so it never tangles with the ball.
          const bump = ms > hp.pass ? Math.exp(-(ms - hp.pass) / 140) : 0;
          const out = smooth(hp.pass, hp.pass + 80, ms);
          const fade = smooth(born, born + 120, ms) * (1 - smooth(hp.pass + 10, hp.pass + 80, ms));
          const rr = R * 1.15 * (0.5 + 0.5 * grow) * (1 + 0.6 * out);
          const hh = R * 0.22 * (1 + 0.6 * bump);
          hp.ring.mesh.position.set(hp.at.x + Math.cos(YAW) * hh * 0.5, hp.at.y, hp.at.z - Math.sin(YAW) * hh * 0.5);
          hp.ring.set(rr, hh, sec * 1.6 + hp.k + 3 * bump, 0.95 * fade);
          // Foam beads clinging round the hoop (white, turning slowly), so it reads as a ring of foam.
          for (let j = 0; j < NHF; j++) {
            const i = I_HF + hp.k * NHF + j;
            if (fade <= 0.01) {
              paint.hide(i);
              continue;
            }
            const ang = (j / NHF) * 6.2832 + sec * 0.8 * (hp.k % 2 ? 1 : -1);
            const r1 = rr * (1.02 + 0.08 * h(j, 1, 7 + hp.k));
            paint.put(i, hp.at.x + Math.sin(YAW) * Math.sin(ang) * r1, hp.at.y + Math.cos(ang) * r1, hp.at.z + Math.cos(YAW) * Math.sin(ang) * r1, T * (0.1 + 0.05 * h(j, 2, 7 + hp.k)), FOAM[0], FOAM[1], FOAM[2], 0.5 * fade);
            paint.look(i, F.soft, h(j, 3, 7) * 6.28, 0.7);
          }
          burst(paint, I_LD + hp.k * NSP, NSP, 70 + hp.k, { sec: (ms - hp.pass - 20) / 1000, at: hp.at, life: 0.5, speed: 2.2, up: 1.2, grav: 7, size: 0.1 * T, color: FOAM, to: TEAL, frame: F.drop, stretch: 0.03 });
        });
        // -- the pours: one per foe, 108 ms apart, the last the largest --
        pours.forEach((x, i) => {
          const foe = foes[i]!;
          const t = ms - x.t;
          // The wave: rises behind the foe (back on the far side), curls over the top and its lip falls in front of the face; the
          // back drains into the lip, the lip lands on the beat and all is gone 90 ms later (water over the foe about 130 ms).
          const rise = easeOut(clamp((t + 150) / 70));
          const lip = t < -80 ? 0.3 + 1.6 * rise : 1.9 + 1.7 * clamp((t + 80) / 80) ** 1.5;
          const sz = x.S * (0.8 + 0.2 * rise);
          x.curl.mesh.scale.set(dir * 2.2 * sz * (1 + 0.4 * (x.big - 1)), 1.75 * sz * x.big, 1);
          x.curl.set(sec * 1.3 + i, smooth(-150, -125, t) * (1 - smooth(60, 90, t)), lip, -0.2 + (lip + 0.2) * smooth(-10, 80, t));
          const ck = t / 240;
          x.crown.set(T * (0.1 + 0.18 * easeOut3(clamp(ck))) * x.big, 0.16 * T * x.big * Math.sin(Math.PI * clamp(ck) ** 0.6), sec + i, ck > 0 && ck < 1 ? smooth(0, 0.08, ck) * (1 - smooth(0.5, 1, ck)) : 0);
          const dry = Math.min(settle + 450 + i * 120, end - 600);
          x.wet.set(easeOut(clamp(t / 300)) * (1 - 0.5 * smooth(settle, dry + 400, ms)), sec + i, (t > 0 ? 0.85 : 0) * (1 - smooth(dry, dry + 450, ms)));
          // Spray thrown where the lip crashes, in front of the face; a small glint there, gone within 90 ms.
          b.set(foe.x - dir * 0.55 * x.S, 0.45 * x.S * x.big, foe.z + 0.2);
          burst(paint, I_SP + i * NSP, NSP, 50 + i, { sec: (t + 25) / 1000, at: b, life: 0.55, speed: 2.6 * x.big, up: 2.6 * x.big, grav: 10, size: 0.11 * T, color: FOAM, to: TEAL, frame: F.drop, stretch: 0.03 });
          const glare = t >= -5 && t < 85 ? Math.exp(-(t + 5) / 35) * (1 - smooth(55, 85, t)) : 0;
          if (glare > 0.01) {
            light.put(2 + i, b.x, b.y, b.z, 0.45 * T * x.big, 0.7, 1.1, 1.2, 0.4 * glare);
            light.look(2 + i, F.soft);
          } else light.hide(2 + i);
        });
        // The ball's burst after the last pour.
        ballAt(last + 40, a);
        burst(paint, I_BB, NBB, 60, { sec: (ms - last - 40) / 1000, at: a, life: 0.6, speed: 2.6, up: 1.5, grav: 9, size: 0.12 * T, color: FOAM, to: TEAL, frame: F.drop, stretch: 0.03 });
        // -- the lenses over the allies: form, an MP drop through the middle, the rim gathering into accuracy arrows, breaking up --
        friends.forEach((fr, j) => {
          const o = 2 + N + j * LS;
          const po = I_AR + j * PS;
          const born = last - 10 + j * 30;
          const form = easeOut3(clamp((ms - born) / 200));
          const gather = smooth(born + 300, born + 500, ms);
          const brk = born + 880;
          const lf = smooth(born, born + 100, ms) * (1 - 0.25 * gather) * (1 - smooth(brk, brk + 60, ms));
          const rad = 0.29 * T * (0.4 + 0.6 * form) * (1 - 0.2 * gather);
          const { x: lx, y: ly, z: lz } = lensAt[j]!;
          const ln = lenses[j]!;
          ln.mesh.position.set(lx, ly, lz);
          ln.mesh.scale.set(rad * 2.4, rad * 2.4, 1);
          ln.set(sec + j, lf);
          light.put(o + 3 + NA + NLD, lx - rad * 0.45, ly + rad * 0.5, lz + 0.1, rad * 0.35, 1.1, 1.2, 1.25, 0.45 * lf);
          light.look(o + 3 + NA + NLD, F.soft);
          // MP drops falling straight through the lens's middle into the ally: a deep blue core with a glow.
          for (let k = 0; k < 3; k++) {
            const u = (ms - born - 60 - k * 90) / 340;
            if (u <= 0 || u >= 1) {
              light.hide(o + k);
              paint.hide(po + 2 * NA + k);
              continue;
            }
            const y = ly + 0.6 * T - (ly + 0.1 * T) * easeInOut(u);
            const g = smooth(0, 0.15, u) * (1 - smooth(0.8, 1, u));
            const fx = lx + (fr.x - lx) * clamp((ly - y) / ly);
            const fz = lz + (fr.z - lz) * clamp((ly - y) / ly);
            paint.put(po + 2 * NA + k, fx, y, fz + 0.06, 0.16 * T, DEEP[0], DEEP[1], DEEP[2], 0.95 * g);
            paint.look(po + 2 * NA + k, F.drop, 0, 1.4);
            light.put(o + k, fx, y, fz + 0.08, 0.26 * T, MP[0], MP[1], MP[2], 0.8 * g);
            light.look(o + k, F.soft);
          }
          // The rim gathers into nine accuracy arrows that leave the glass and rise as a crown over it: five inner, four outer.
          for (let k = 0; k < NA; k++) {
            const t = (ms - born - 300 - k * 15) / 750;
            if (t <= 0 || t >= 1) {
              paint.hide(po + 2 * k);
              paint.hide(po + 2 * k + 1);
              light.hide(o + 3 + k);
              continue;
            }
            const outer = k >= 5;
            const ang = 1.5708 + (outer ? (k - 6.5) * 0.42 : (k - 2) * 0.42);
            const e = easeOut(clamp(t / 0.3));
            const reach = rad * (1 - e) + e * (rad + (outer ? 0.3 : 0.1) * T) + 0.15 * T * easeInOut(t);
            const x = lx + Math.cos(ang) * reach;
            const y = ly + Math.sin(ang) * reach;
            const g = smooth(0, 0.1, t) * (1 - smooth(0.75, 1, t));
            chevron(paint, po + 2 * k, x, y, lz + 0.12, 0.12 * T, GOLD, g);
            light.put(o + 3 + k, x, y, lz + 0.1, 0.15 * T, 1.3, 1.2, 0.7, 0.3 * g);
            light.look(o + 3 + k, F.soft);
          }
          burst(light, o + 3 + NA, NLD, 90 + j, { sec: (ms - brk) / 1000, at: a.set(lx, ly, lz), life: 0.55, speed: 1.4, up: 0.6, grav: 6, size: 0.09 * T, color: [0.7, 1.1, 1.2], frame: F.drop, stretch: 0.03, alpha: 0.8 });
        });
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

export const v6_042 = tideBall();
