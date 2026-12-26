// v6_045 "Thành Đồng Bất Diệt" (R4, docs/animation/vfx3d/v6/v6_045.md), drawn with the stone parts and a forged bronze bar
// (bronzeGateMetal). Charge: the ground cracks open round every ally's feet with a little dust; beside the second ally a long strip
// of forged bronze rises out of the ground wound in a loose coil, standing on edge, seams marking its plates and a glint running
// along it. Cast: two faceted stone pillars heave up in place a little behind and outside each ally (grit falling off them, rubble at
// their foot); the coil opens and its plates peel off its free end one by one and fly in arcs, turning over, to the pillars. Burst:
// each ally's arch locks in 220 ms (110 ms apart): the plates slot in from the bottom up and close in a thick pointed bronze arch
// over the head with a clang at the point and a glint sweeping round it, dust rings the feet and solid defence chevrons rise off the
// seam. The body stays clear between the pillars. Gates shrink by how close the allies stand on screen so they never overlap.
// Fade: the pillars sink, the arch draws in to a thin bronze rim and a small blue vein shows under its point; the rim dims and is
// gone. Pure function of age; times come from V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { DEF } from '../../boonParts';
import { clamp, easeInOut, easeOutBack, smooth } from '../../effectParts';
import { burst, h, pulse, rise, type Rgb } from '../../fxKit';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { clang } from '../../steelParts';
import { DUST, STONE, STONE_DARK, cracks, rock, rubble } from '../../stoneParts';
import { groundClip, rewindGuard } from './crackedBellParts';
import { ndc } from './guardTreeParts';
import { FRAME_Q, archPoint, bendCoil, bendPlate, coilFrame, flight, gatePoint, pillar, place, plateSpan, pose, type Arch } from './bronzeGateParts';
import { bar, bronzeMat, chevrons, frame } from './bronzeGateMetal';

/** Delay between one ally's arch and the next (v6Gap of this key). */
const GAP = 110;
/** Plates per half arch, how long an arch takes to lock, how long a plate flies, stations along one plate / the coil. */
const PER = 4;
const TILES = PER * 2;
const LOCK = 220;
const FLY = 430;
const SEG = 7;
const COIL = 150;
/** Aged bronze: dark enough that the painted sky band and the highlight read as metal. */
export const BRZ: Rgb = [0.74, 0.47, 0.2];
const GREY: Rgb = [0.56, 0.54, 0.5];
export const VEIN: Rgb = [0.45, 0.78, 1.7];
const DEF_TONE: Rgb = [DEF[0] * 0.62, DEF[1] * 0.7, DEF[2] * 0.72];
/** The arch at its full size, and the thin rim it draws in to (shares of the body). */
export const FULL: Arch = { halfW: 0.56, spring: 0.62, apex: 1.3 };
export const RIM: Arch = { halfW: 0.46, spring: 0.1, apex: 1.14 };
const mixArch = (a: Arch, b: Arch, t: number, T: number, out: Arch): Arch => {
  out.halfW = (a.halfW + (b.halfW - a.halfW) * t) * T;
  out.spring = (a.spring + (b.spring - a.spring) * t) * T;
  out.apex = (a.apex + (b.apex - a.apex) * t) * T;
  return out;
};

/** Where the second element comes from: the second ally (not the actor), else a spot 0.8 of a unit behind the actor. */
export function secondSource(env: { friends: THREE.Vector3[]; from: THREE.Vector3; unit: number }): THREE.Vector3 {
  const f = env.friends.find((p) => Math.hypot(p.x - env.from.x, p.z - env.from.z) > 0.1);
  return f ? new THREE.Vector3(f.x, 0, f.z) : new THREE.Vector3(env.from.x, 0, env.from.z - 0.8 * env.unit);
}

/** How much each gate shrinks so neighbouring gates (and their pillars) stay apart on screen: by real distances, both axes. */
export function gateFits(allies: THREE.Vector3[], T: number): number[] {
  const p = new THREE.Vector3();
  const box = allies.map((at) => {
    const l = ndc(at.x - (FULL.halfW + 0.2) * T, 0, at.z);
    const r = ndc(at.x + (FULL.halfW + 0.2) * T, 0, at.z);
    const body = ndc(at.x + 0.42 * T, 0, at.z);
    gatePoint(at, 0, (FULL.apex + 0.1) * T, p);
    return { cx: (l.x + r.x) / 2, hw: (r.x - l.x) / 2, body: body.x - (l.x + r.x) / 2, foot: l.y, tall: ndc(p.x, p.y, p.z).y - l.y };
  });
  const fit = allies.map(() => 1);
  for (let i = 0; i < box.length; i++) {
    for (let j = i + 1; j < box.length; j++) {
      const A = box[i]!;
      const B = box[j]!;
      const dx = Math.abs(A.cx - B.cx);
      // Side by side: the two gates (a little overlap of the empty corners allowed) and a pillar off the other's body.
      const fx = Math.min((dx / (A.hw + B.hw)) * 1.1, (dx - B.body) / A.hw, (dx - A.body) / B.hw);
      // One in front of the other: the front gate's point stays under the feet of the one behind.
      const front = A.foot < B.foot ? i : j;
      const fy = Math.abs(A.foot - B.foot) / box[front]!.tall;
      if (Math.max(fx, fy) >= 1) continue;
      if (fx >= fy) {
        fit[i] = Math.min(fit[i]!, fx);
        fit[j] = Math.min(fit[j]!, fx);
      } else fit[front] = Math.min(fit[front]!, fy);
    }
  }
  return fit.map((f) => clamp(f, 0.68, 1));
}

export const v6_045: Vfx3dFactory = (env) => {
  const { release, impact, settle, end } = V6_TRACKS.get('v6_045')!;
  const q = env.quality;
  // Sizes go by the body as it shows on screen (about 0.8 of `tall`, which includes the picture's margin).
  const T = env.tall * 0.8;
  const root = new THREE.Group();
  env.scene.add(root);
  // The gates stand a little behind the allies, so their pillars sit back and out from the body.
  const allies = env.targets.map((t) => new THREE.Vector3(t.x, 0, t.z + 0.12 - 0.1 * T));
  const N = allies.length;
  const midX = allies.reduce((s, a) => s + a.x, 0) / N;
  const toward = midX < 0 ? 1 : -1;
  const src = secondSource(env);
  const coilAt = new THREE.Vector3(src.x + toward * 1.75 * T, 0, src.z - 0.3);
  const CR0 = 0.06 * T;
  const CR1 = 0.3 * T;
  const CB = 0.21 * T;
  const stone = rock(GREY);
  groundClip(stone.mat);
  const total = N * TILES;
  const coilPaint = bronzeMat(BRZ, BRZ, total, true);
  const coil = bar(COIL);
  const coilMesh = new THREE.Mesh(coil.geo, coilPaint.mat);
  coilMesh.frustumCulled = false;
  root.add(coilMesh);
  const fits = gateFits(allies, T);
  // Launch order of every plate over all gates (the coil gives up its free end to each in turn).
  const launch = allies.flatMap((_, i) => Array.from({ length: TILES }, (_j, j) => ({ i, j, t: impact + i * GAP - LOCK + ((j + 1) * LOCK) / TILES - FLY }))).sort((x, y) => x.t - y.t);
  const rank = new Map(launch.map((l, r) => [l.i * TILES + l.j, r]));
  const gates = allies.map((at, i) => {
    const fit = fits[i]!;
    const pillars = [-1, 1].map((s) => {
      const lean = new THREE.Group();
      lean.quaternion.copy(FRAME_Q);
      lean.position.set(at.x + s * (FULL.halfW + 0.08) * T * fit, 0, at.z - 0.05 * T);
      const g = pillar(stone.mat, 11 + i * 2 + (s > 0 ? 1 : 0));
      g.scale.setScalar(1.02 * T * fit);
      lean.add(g);
      root.add(lean);
      return { lean, g };
    });
    const paint = bronzeMat(BRZ, BRZ, TILES);
    const tiles = Array.from({ length: TILES }, (_, j) => {
      const b = bar(SEG);
      const m = new THREE.Mesh(b.geo, paint.mat);
      m.frustumCulled = false;
      m.visible = false;
      root.add(m);
      return { b, m, span: plateSpan(j, PER), mid: new THREE.Vector2(), chord: new THREE.Vector3() };
    });
    const ground = cracks(root, new THREE.Vector3(at.x, 0, at.z + 0.1 * T), 0.95 * T, 3 + i, [0.9, 0.7, 0.4]);
    return { at, pillars, tiles, ground, fit, paint, key: -1 };
  });
  const CH = Math.max(4, Math.round(7 * q));
  const DU = Math.max(4, Math.round(7 * q));
  const chips = quads(root, N * 2 * CH * 2 + N * 6, false, F.shard);
  const dust = quads(root, N * DU + N * 2 * DU * 2 + N * 6, false, F.smoke);
  const light = quads(root, N * 14 + 3 + N * 3, true, F.soft);
  const signs = chevrons(root, N * 8);
  const reset = rewindGuard(root);
  const P0 = pose();
  const P1 = pose();
  const PT = pose();
  const CF = frame();
  const shape: Arch = { halfW: 0, spring: 0, apex: 0 };
  const a = new THREE.Vector3();
  const v2 = new THREE.Vector2();
  const w2 = new THREE.Vector2();

  return {
    update(age) {
      const ms = (age * end) / (env.durationMs || end);
      root.visible = ms >= 0 && ms < end;
      if (!root.visible) return;
      reset();
      const sec = ms / 1000;
      // The arches draw in to thin rims after the settle; the rims dim and are gone by the end.
      const morph = easeInOut(smooth(settle, settle + 420, ms));
      const rimFade = 1 - 0.6 * smooth(settle + 250, settle + 650, ms) - 0.4 * smooth(end - 200, end - 40, ms);
      const appear = smooth(260, 620, ms);
      const loose = smooth(release + 60, release + 330, ms);
      // -- the coil: rises out of the ground, opens, and shortens as its plates leave from the free end --
      const gone = launch.findIndex((l) => l.t > ms);
      const left = gone < 0 ? total : gone;
      const keep = 1 - (0.88 * left) / total;
      bendCoil(coil, COIL, loose, CR0, CR1, CB, 0.04 * T);
      coilMesh.position.set(coilAt.x, -CB * 1.05 * (1 - appear), coilAt.z);
      coilPaint.u.uKeep!.value = keep;
      const coilFade = smooth(240, 420, ms) * (1 - smooth(impact + (N - 1) * GAP - 120, impact + (N - 1) * GAP, ms));
      coilPaint.set(coilFade, 0.25 * pulse(ms, 830, 60, 160), -0.1 + (((ms - 380) / 900) % 1.3));
      coilMesh.visible = coilFade > 0.01;
      let lightN = 0;
      gates.forEach((g, i) => {
        const touch = impact + i * GAP;
        mixArch(FULL, RIM, morph, T * g.fit, shape);
        const band = (0.17 - 0.1 * morph) * T * g.fit;
        const thick = (0.11 - 0.05 * morph) * T * g.fit;
        // -- the ground opens round the feet, dust rises off it --
        g.ground(Math.min(1, smooth(80, 650, ms) * 1.05), smooth(60, 200, ms) * (1 - smooth(settle + 250, settle + 700, ms)), 0);
        rise(dust, i * DU, DU, 20 + i, { sec: (ms - 120) / 1000, dur: 0.6, life: 0.7, at: (_b, k) => a.set(g.at.x + Math.cos(k * 2.4) * 0.5 * T, 0.12, g.at.z + 0.1 * T + Math.sin(k * 2.4) * 0.22 * T), rise: 0.35, jitter: 0.2, size: 0.5 * T, color: DUST, to: [0.6, 0.53, 0.42], frame: F.smoke, grow: 1.6, alpha: 0.32 });
        // -- the pillars heave up in place (grit falls off their tops), then sink back into the ground after the settle --
        g.pillars.forEach((p, s) => {
          const t0 = release + 50 + i * 70 + s * 45;
          const up = easeOutBack(clamp((ms - t0) / 380));
          const down = smooth(settle + i * 40 + s * 30, settle + 420 + i * 40 + s * 30, ms);
          const shown = Math.min(1, up) * (1 - down);
          p.g.position.y = -1.05 * T * g.fit * (1 - Math.max(0, up) + down);
          p.lean.visible = shown > 0.01;
          const k = i * 2 + s;
          rubble(chips, k * CH * 2, CH, dust, N * DU + k * DU * 2, DU, 30 + k, (ms - t0 - 30) / 1000, a.set(p.lean.position.x, 0.1, p.lean.position.z + 0.1), 0.42);
          burst(chips, k * CH * 2 + CH, CH, 40 + k, { sec: (ms - t0 - 160) / 1000, at: a.set(p.lean.position.x, 0.85 * T, p.lean.position.z - 0.2 * T), life: 0.8, speed: 0.5, up: 0.6, grav: 10, drag: 0.5, size: 0.08 * T, color: STONE, to: STONE_DARK, frame: F.shard, spread: 0.3, shrink: 0.8 });
          rise(dust, N * DU + k * DU * 2 + DU, DU, 50 + k, { sec: (ms - settle - i * 40) / 1000, dur: 0.3, life: 0.7, at: (_b, j) => a.set(p.lean.position.x + (h(j, 0, k) - 0.5) * 0.4 * T, 0.12, p.lean.position.z + 0.12), rise: 0.3, jitter: 0.2, size: 0.42 * T, color: DUST, to: [0.62, 0.55, 0.44], frame: F.smoke, grow: 1.8, alpha: 0.36 });
        });
        stone.set(1, 0);
        // -- the plates: peeled off the coil, thrown in arcs to the pillars, slotted in from the bottom up to the point --
        const key = shape.apex + shape.halfW * 3 + band * 7;
        if (key !== g.key) {
          g.key = key;
          for (const t of g.tiles) bendPlate(t.b, SEG, shape, t.span[0], t.span[1], band, thick, t.mid, t.chord);
        }
        // A glint sweeps round the arch as it locks, and again, slower, as it draws in.
        const sweep = ms < settle ? -0.15 + ((ms - touch + 40) / 420) * 1.3 : -0.15 + ((ms - settle - 120 - i * 60) / 700) * 1.3;
        g.paint.set(rimFade, 0.45 * pulse(ms, touch - 30, 30, 110), sweep);
        g.tiles.forEach((t, j) => {
          const arrive = touch - LOCK + ((j + 1) * LOCK) / TILES;
          const t0 = arrive - FLY;
          gatePoint(g.at, t.mid.x, t.mid.y, P1.pos);
          P1.q.copy(FRAME_Q);
          P1.scale = 1;
          t.m.visible = ms >= t0 && rimFade > 0.01;
          if (!t.m.visible) return;
          if (ms >= arrive) {
            place(t.m, P1);
            return;
          }
          const r = rank.get(i * TILES + j)!;
          coilFrame(1 - (0.88 * r) / total, loose, CR0, CR1, CB, CF);
          P0.pos.copy(CF.p).add(coilAt);
          P0.q.copy(FRAME_Q);
          P0.scale = 0.7;
          place(t.m, flight(P0, P1, (ms - t0) / FLY, 0.3 * T + 0.08 * P0.pos.distanceTo(P1.pos), t.chord, PT));
        });
        // -- the lock: a clang at the point (its glare small and gone in 100 ms), dust round the feet, chevrons off the seam --
        archPoint(shape, 0.5, v2);
        gatePoint(g.at, v2.x, v2.y, a);
        const last = i === N - 1;
        clang(light, i * 14, 14, chips, N * 2 * CH * 2 + i * 6, 6, 60 + i, (ms - touch) / 1000, a, last ? 0.75 : 0.6);
        const gl = ms >= touch ? Math.exp(-(ms - touch) / 45) * (1 - smooth(touch + 60, touch + 100, ms)) : 0;
        light.put(i * 14, a.x, a.y, a.z + 0.2, (0.35 + 0.35 * gl) * T, 1.8, 1.7, 1.5, gl);
        light.put(i * 14 + 1, a.x, a.y, a.z + 0.15, (0.3 + 0.2 * gl) * T, 1.0, 0.8, 0.5, gl * 0.5);
        rubble(chips, N * 2 * CH * 2 + i * 6, 0, dust, N * DU + N * 2 * DU * 2 + i * 6, 6, 70 + i, (ms - touch) / 1000, a.set(g.at.x, 0.08, g.at.z + 0.1 * T + 0.1), last ? 0.42 : 0.34);
        for (let c = 0; c < 8; c++) {
          const si = i * 8 + c;
          const born = touch + 20 + h(c, 0, 80 + i) * 240;
          const l = (ms - born) / 760;
          if (l <= 0 || l >= 1) {
            signs.hide(si);
            continue;
          }
          const s = 0.12 + (0.76 * c) / 7;
          archPoint(shape, s, v2);
          w2.set(v2.x, v2.y - shape.spring * 0.6).normalize();
          const out = (0.1 + 0.16 * easeInOut(l)) * T * g.fit;
          gatePoint(g.at, v2.x + w2.x * out, v2.y + w2.y * out + 0.15 * T * l, a);
          const al = smooth(0, 0.15, l) * (1 - smooth(0.7, 1, l));
          signs.put(si, a.set(a.x, a.y, a.z + 0.1), 0.17 * T * g.fit * (0.85 + 0.3 * h(c, 1, 80 + i)), DEF_TONE, al, Math.sin(sec * 3 + c) * 0.15);
        }
        // -- a small blue vein under the point of the thin rim --
        for (let v = 0; v < 3; v++) {
          const li = N * 14 + 3 + i * 3 + v;
          const al = 0.75 * smooth(settle + 180, settle + 420, ms) * rimFade * (0.8 + 0.2 * Math.sin(sec * 5 + v));
          if (al <= 0.01) {
            light.hide(li);
            continue;
          }
          const s = 0.43 + 0.07 * v;
          archPoint(shape, s, v2);
          archPoint(shape, s + 0.01, w2);
          gatePoint(g.at, v2.x, v2.y - band * 1.1, a);
          light.put(li, a.x, a.y, a.z + 0.05, 0.13 * T, VEIN[0], VEIN[1], VEIN[2], al);
          light.look(li, F.soft, Math.atan2(w2.y - v2.y, w2.x - v2.x), 0.22);
        }
        lightN = N * 14;
      });
      // A hard glint running along the coil while it waits.
      for (let k = 0; k < 3; k++) {
        const li = lightN + k;
        const al = smooth(400, 520, ms) * (1 - smooth(release + 200, release + 400, ms));
        if (al <= 0.01) {
          light.hide(li);
          continue;
        }
        coilFrame(Math.min(keep, (((ms - 400) / 1100 + k * 0.33) % 1) * 0.5 + 0.5), loose, CR0, CR1, CB, CF);
        light.put(li, CF.p.x + coilAt.x, CF.p.y + coilMesh.position.y + CB * 0.45, CF.p.z + coilAt.z + 0.05, 0.16 * T, 1.7, 1.45, 0.9, al * 0.8);
        light.look(li, F.star, sec * 3 + k);
      }
      chips.flush();
      dust.flush();
      light.flush();
      signs.flush();
    },
    dispose() {
      env.scene.remove(root);
      disposeTree(root);
    },
  };
};
