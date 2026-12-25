// v6_037 "Đảo Đón Bình Minh" (R4, docs/animation/vfx3d/v6/v6_037.md), drawn with the stone, boon, glow and plant parts. Charge:
// three bold contour lines of gold light open round the team's feet one after another and widen; stone dust and motes rise off them
// and stream to a spot behind the team, where the ground cracks and glows. Cast: a terraced isle of faceted stone (sunlit tops, warm
// faces, shadowed flanks, a gold lip of light on every ledge) heaves up there tier after tier, tears loose from the ground and floats,
// jagged roots of rock hanging under it, chips and dust falling off; a dawn sun rises behind its peak in a wide warm sky. Burst:
// broad warm shafts of sunlight slant down onto the court, a warm light sweeps the ground toward the team, and a shaft reaches each
// ally in turn (110 ms apart): a stone-gold dome of hexagon cells closes on them, dust rings their feet, defence chevrons climb.
// Fade: the isle sinks tier by tier (the top one last) with dust at its foot, the shafts draw back up to the sinking sun, and a faint
// warm glow and settling dust are the last things left. `_plus`: the first ally keeps a faint gold shell from the start; when the
// light touches it, grass bursts at its feet, leaves fly up round it and a large green plus rises. Pure function of age; times come
// from V6_TRACKS. Sky objects keep one x / z (only y and scale move).
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { DEF, HEAL, dome, signsUp } from '../../boonParts';
import { clamp, easeOut, easeOutBack, smooth } from '../../effectParts';
import { burst, gather, h, rise, type Rgb } from '../../fxKit';
import { dazzle } from '../../glowParts';
import { lines } from '../../lines';
import { LEAF, LEAF_PALE, leafBurst } from '../../plantParts';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { DUST, STONE, STONE_DARK, boulder, cracks, rock, rubble } from '../../stoneParts';
import { dawnLight, type Shaft } from './dawnIsleLight';
import { contours, guardArrows, lip, onContour, rimOf, rimmedPlus, roots, terrace } from './dawnIsleParts';
import { rewindGuard } from './oceanStormParts';

/** Delay between one ally's dome and the next (v6Gap of this key). */
const GAP = 110;
const GOLD_LINE: Rgb = [0.88, 0.5, 0.1];
const LIP: Rgb = [1.7, 1.15, 0.4];
const DOME: Rgb = [1.05, 0.85, 0.42];
const OLD: Rgb = [1.0, 0.8, 0.3];
/** Each terrace: radius share of the base, height share of `tall`, when it starts to rise (after release) and to sink (after settle). */
const TIERS = [
  { r: 1, hgt: 0.25, up: 20, down: 40 },
  { r: 0.7, hgt: 0.22, up: 170, down: 260 },
  { r: 0.44, hgt: 0.2, up: 320, down: 480 },
];
const RISE = 460;
const SINK = 420;
const SIDES = 9;

function dawnIsle(plus: boolean): Vfx3dFactory {
  const track = V6_TRACKS.get(plus ? 'v6_037_plus' : 'v6_037')!;
  const { release, impact, settle, end } = track;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const allies = env.targets.map((t) => new THREE.Vector3(t.x, 0, t.z));
    const N = allies.length;
    const xs = allies.map((a) => a.x);
    const mid = new THREE.Vector3((Math.min(...xs) + Math.max(...xs)) / 2, 0, allies.reduce((s, a) => s + a.z, 0) / N);
    const span = Math.max(2.4, Math.max(...xs) - Math.min(...xs) + 1.6);
    const toward = mid.x < 0 ? 1 : -1;
    // The isle: behind the team, leaning into the middle of the stage; its x / z never change.
    const R = clamp(span * 0.62, 2.3, 2.9);
    const D = R * 0.5;
    const LIFT = T * 0.36;
    const isle = new THREE.Vector3(mid.x + toward * (span * 0.5 + R * 0.7), 0, mid.z - 4);
    // Three tones of warm sandstone: sunlit tops, the faces, the roots in shade (the shader shades each facet by its own normal).
    const side = rock([0.66, 0.5, 0.34], [1.4, 0.95, 0.3]);
    const top = rock([0.84, 0.68, 0.45], [1.4, 0.95, 0.3]);
    const under = rock([0.44, 0.33, 0.24]);
    const geo = terrace(11, SIDES);
    const rim = rimOf(geo, SIDES);
    const tiers = TIERS.map((t, k) => {
      const g = new THREE.Group();
      g.position.set(isle.x + toward * 0.12 * k, 0, isle.z - 0.12 * k);
      const body = new THREE.Mesh(k === 0 ? geo : terrace(11 + k * 5, SIDES), [side.mat, top.mat, under.mat]);
      body.scale.set(R * t.r, 1, D * t.r);
      g.add(body);
      // Boulders on the ledge break its outline (front half, where the camera sees them).
      const rocks = Array.from({ length: k === 2 ? 3 : 4 }, (_, j) => {
        const m = new THREE.Mesh(boulder(30 + k * 7 + j, 1), side.mat);
        const a = k === 2 ? (j - 1) * 0.9 + Math.PI / 2 : 0.35 + j * 0.8 + 0.2 * h(j, k, 3);
        const rr = k === 2 ? 0.25 * R * t.r * (j === 1 ? 0 : 1) : R * t.r * 0.86;
        const s = (k === 2 ? (j === 1 ? 0.2 : 0.12) : 0.08 + 0.04 * h(j, 1, k)) * T;
        m.position.set(Math.cos(a) * rr, 1, Math.sin(a) * rr * (D / R));
        m.rotation.set(h(j, 2, k) * 3, h(j, 3, k) * 3, 0);
        g.add(m);
        return { m, s };
      });
      root.add(g);
      return { ...t, g, rocks, rim: k === 0 ? rim : rimOf(body.geometry, SIDES), H: t.hgt * T };
    });
    const hang = roots(under.mat, R * 0.92, D * 0.92);
    hang.position.set(isle.x, 0, isle.z);
    root.add(hang);
    const ground = cracks(root, isle.clone().setZ(isle.z + 0.2), R * 2.2, 5, [1.5, 1.05, 0.35]);
    const sunAt = new THREE.Vector3(isle.x + toward * 0.25, 0, isle.z - D * 0.6 - 0.3);
    const light = dawnLight(root, 4 + N, 6 + 4 + N + 1);
    const domes = allies.map(() => dome(root, DOME));
    const old = plus ? dome(root, OLD) : null;
    const wires = lines(root, 3 * 34 * 2);
    const lips = lines(root, 3 * SIDES);
    const CH = Math.max(6, Math.round(12 * q));
    const DU = Math.max(5, Math.round(10 * q));
    const RD = Math.max(6, Math.round(14 * q));
    const PB = Math.max(8, Math.round(18 * q));
    const chips = quads(root, 3 * CH * 3 + N * 6, false, F.shard);
    // Dust: under each rising ledge, every ally's feet, off the contour lines, at the foot of each sinking ledge, the last settling.
    const dSink = 3 * DU + N * 6 + RD;
    const dust = quads(root, dSink + 3 * DU + DU * 2, false, F.smoke);
    const pebbles = quads(root, PB, false, F.shard);
    const leaves = quads(root, plus ? 38 : 1, false, F.leaf);
    const MO = Math.max(12, Math.round(30 * q));
    const motes = quads(root, MO * 2, true, F.soft);
    const signs = quads(root, N * 18 + (plus ? 12 : 0), true, F.disc);
    const mark = quads(root, 4, false, F.disc);
    const DZ = Math.max(7, Math.round(11 * q));
    const glare = quads(root, N * DZ, true, F.soft);
    const reset = rewindGuard(root);
    const c = new THREE.Vector3(mid.x + toward * 0.5, 0, mid.z);
    const behind = new THREE.Vector3(mid.x + toward * 0.3, 0, mid.z - 1.5);
    const front = new THREE.Vector3(isle.x - toward * R * 0.2, 0, isle.z + D + 0.6);
    // Where the four open shafts land: the team's side of the court, the gap before the isle, the middle of the stage.
    const lands = [
      new THREE.Vector3(mid.x + toward * span * 0.15, 0, mid.z + 1.1),
      new THREE.Vector3(mid.x + toward * (span * 0.5 + 0.7), 0, mid.z + 0.4),
      new THREE.Vector3(isle.x - toward * R * 0.1, 0, mid.z + 1.3),
      new THREE.Vector3(isle.x + toward * R * 0.9, 0, mid.z - 0.4),
    ];
    const shaft: Shaft = { to: new THREE.Vector3(), w0: 0, w1: 0, head: 0, fade: 0 };
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const sv = new THREE.Vector3();
    const sw = new THREE.Vector3();

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        // -- charge: three bold contour lines open round the team's feet, inside out, widening until the isle takes their light --
        const lineGain = smooth(40, 200, ms) * (1 - smooth(release + 350, release + 750, ms));
        const widen = 0.72 + 0.45 * easeOut(smooth(350, 1300, ms));
        const radii = [0, 1, 2].map((k) => (span * 0.3 + 0.25 + k * 0.42) * widen);
        const draw = [0, 1, 2].map((k) => smooth(40 + k * 90, 330 + k * 110, ms));
        const lift = [0, 1, 2].map((k) => lineGain * (0.75 + 0.25 * Math.sin(ms / 140 - k * 1.3)) * (1 + 0.3 * smooth(release - 250, release, ms)));
        wires.show(contours(wires, 0, c, radii, 0.42, draw, lift, 7, GOLD_LINE, 0.025), 1);
        wires.flush();
        // Motes and stone dust rise off the lines; motes and grit then stream to the spot where the isle will come up.
        rise(motes, 0, MO, 21, { sec: (ms - 150) / 1000, dur: 0.7, life: 0.7, at: (_b, k) => onContour(c, radii[k % 3]!, 0.42, h(k, 9, 21), k % 3, 7, a), rise: 0.9, jitter: 0.1, size: 0.16, color: [1.6, 1.2, 0.45], to: [1.2, 0.7, 0.3], frame: F.soft, alpha: 0.9 });
        gather(motes, MO, MO, 23, { k: smooth(320, release + 60, ms), to: b.set(isle.x, 0.35, isle.z), radius: R * 1.6, turns: 0.4, size: 0.22, color: [1.6, 1.15, 0.4], frame: F.soft, alpha: 0.9, tall: T });
        motes.flush();
        rise(dust, 3 * DU + N * 6, RD, 25, { sec: (ms - 200) / 1000, dur: 0.6, life: 0.8, at: (_b, k) => onContour(c, radii[k % 3]!, 0.42, h(k, 8, 25), k % 3, 7, a), rise: 0.6, jitter: 0.25, size: 0.42, color: DUST, to: [0.86, 0.72, 0.5], frame: F.smoke, grow: 1.8, alpha: 0.4 * (1 - smooth(release, release + 300, ms)) });
        gather(pebbles, 0, PB, 27, { k: smooth(380, release + 120, ms), to: b.set(isle.x, 0.25, isle.z), radius: R * 2, turns: 0.25, size: 0.16, color: [0.92, 0.74, 0.5], frame: F.shard, alpha: 1, tall: T * 0.8 });
        pebbles.flush();
        ground(easeOut(smooth(280, release + 100, ms)), smooth(280, 420, ms) * (1 - smooth(release + 500, impact, ms)), 0.8 + 0.2 * smooth(500, release, ms));

        // -- the isle: every terrace grows up from the top of the one below, then the whole isle tears loose and floats on its roots;
        // it settles back and the terraces sink from the bottom, the top one last --
        const vein = Math.max(0, 0.03 + 0.05 * smooth(release + 200, impact, ms) - 0.05 * smooth(settle, settle + 500, ms));
        const fadeAll = 1 - smooth(end - 520, end - 260, ms);
        const on = ms > release - 100 ? fadeAll : 0;
        side.set(on, vein);
        top.set(on, 0);
        under.set(on, 0);
        const float = LIFT * easeOut(smooth(release + 250, release + 800, ms)) * (1 - smooth(settle, settle + 900, ms));
        hang.visible = float > 0.01;
        hang.position.y = float;
        hang.scale.set(1, Math.max(0.001, float * 1.15), 1);
        const dawn = smooth(release + 350, release + 650, ms) * (1 - smooth(settle + 200, settle + 800, ms)) * fadeAll;
        let base = float;
        let lipN = 0;
        tiers.forEach((t, k) => {
          const up = easeOutBack(clamp((ms - release - t.up) / RISE)) * 0.97 + 0.03 * smooth(release + t.up, release + t.up + RISE, ms);
          const down = smooth(settle + t.down, settle + t.down + SINK, ms);
          const hh = t.H * clamp(up) * (1 - down) + t.H * Math.max(0, up - 1);
          t.g.visible = hh > 0.004;
          t.g.position.y = base;
          // It widens as it comes up, so its first moment is a hump of stone, never a flat plate.
          const shown = clamp(up) * (1 - down);
          const wide = 0.6 + 0.4 * easeOut(shown);
          t.g.scale.set(wide, Math.max(0.001, hh), wide);
          t.rocks.forEach((r, j) => {
            const s = r.s * smooth(0.35 + 0.1 * j, 0.9, shown);
            r.m.visible = s > 0.01;
            r.m.scale.set(s, Math.max(0.001, s * 0.8) / Math.max(0.001, hh), s);
          });
          const rim = R * t.r;
          // Chips break off the ledge as it rises (twice the size, in a bank of dust); dust rolls round its foot as it goes down.
          rubble(chips, k * CH * 3, CH, dust, k * DU, DU, 40 + k, (ms - release - t.up - 40) / 1000, b.set(t.g.position.x, base + 0.15, t.g.position.z + D * t.r * 0.7), 0.8 + 0.2 * (2 - k));
          burst(chips, k * CH * 3 + CH, CH, 50 + k, { sec: (ms - release - t.up - 160) / 1000, at: a.set(t.g.position.x - toward * rim * 0.75, base + hh * 0.95, t.g.position.z + D * t.r * 0.5), life: 1.0, speed: 1.2, up: 1.3, grav: 11, drag: 0.6, size: 0.3, color: STONE, to: STONE_DARK, frame: F.shard, spread: 0.5, shrink: 0.8 });
          burst(chips, k * CH * 3 + CH * 2, CH, 55 + k, { sec: (ms - settle - t.down) / 1000, at: a.set(t.g.position.x - toward * rim * 0.5, base + hh * 0.6, t.g.position.z + D * t.r * 0.6), life: 0.8, speed: 1.6, up: 1.5, grav: 12, drag: 0.8, size: 0.24, color: STONE, to: STONE_DARK, frame: F.shard, spread: 0.3, shrink: 0.8 });
          rise(dust, dSink + k * DU, DU, 57 + k, { sec: (ms - settle - t.down) / 1000, dur: 0.4, life: 0.75, at: (_b, j) => a.set(t.g.position.x + Math.cos(j * 2.4) * rim * 0.95, Math.max(0.12, base + 0.05), t.g.position.z + Math.sin(j * 2.4) * D * t.r * 0.9 + 0.3), rise: 0.45, jitter: 0.3, size: 0.95, color: DUST, to: [0.88, 0.78, 0.6], frame: F.smoke, grow: 1.8, alpha: 0.38 * (1 - smooth(3150, 3420, ms)) });
          if (t.g.visible) lipN = lip(lips, lipN, t.rim, t.g.position, R * t.r * wide, base + hh, D * t.r * wide, 0.035, LIP, (0.35 + 0.65 * dawn) * shown * on);
          base += hh;
        });
        lips.show(lipN, 1);
        lips.flush();
        rise(dust, dSink + 3 * DU, DU * 2, 61, { sec: (ms - 2900) / 1000, dur: 0.25, life: 0.55, at: (_b, k) => a.set(isle.x + (h(k, 0, 61) - 0.5) * R * 1.8, 0.12, isle.z + D * 0.7), rise: 0.15, jitter: 0.5, size: 1.0, color: DUST, to: [0.86, 0.76, 0.58], frame: F.smoke, grow: 1.6, alpha: 0.16 * (1 - smooth(3300, 3480, ms)) });
        // -- the dawn: the sun rises behind the peak (x / z fixed) in a wide warm sky; it sinks with the isle --
        const body = TIERS.reduce((s, t) => s + t.hgt, 0) * T;
        const sunR = 1.05 * body * (0.85 + 0.15 * smooth(release + 400, impact, ms));
        const sunY = float + body * 0.18 + T * 0.08 * easeOut(smooth(release + 400, impact, ms)) - T * 0.9 * smooth(settle, settle + 700, ms);
        light.sun(a.set(sunAt.x, Math.max(0.2, sunY), sunAt.z), sunR, dawn, sec);
        // The shafts come out past the isle's shoulders (they never cross the stone in front of the camera).
        const near = sv.set(isle.x - toward * R * 0.6, float + body * 0.8, isle.z + 0.3);
        const far = sw.set(isle.x + toward * R * 0.6, float + body * 0.75, isle.z + 0.3);
        // Four open shafts slant down onto the court as the sun comes up; one more reaches each ally in turn. They draw back up
        // toward the sun as it sinks, the far ones first.
        const back = (k: number) => 1 - smooth(settle + 60 + k * 70, settle + 560 + k * 70, ms);
        lands.forEach((to, k) => {
          shaft.to.copy(to);
          shaft.w0 = 0.14 * T;
          shaft.w1 = (0.3 + 0.06 * h(k, 0, 4)) * T;
          shaft.head = easeOut(smooth(release + 480 + k * 90, release + 860 + k * 90, ms)) * back(3 - k);
          shaft.fade = dawn * (0.8 + 0.2 * h(k, 1, 4));
          light.shaft(k, k === 3 ? far : near, shaft, sec);
        });
        // The light sweeps the ground from the isle's foot toward the team, then lies there warm and fades last of all.
        const sweep = smooth(release + 500, impact + 200, ms);
        const stay = 0.8 + 0.2 * (1 - smooth(settle + 200, settle + 800, ms));
        const last = 1 - smooth(3360, 3495, ms);
        for (let j = 0; j < 6; j++) {
          const u = j / 5;
          b.copy(front).lerp(behind, u);
          b.z += 0.4 * Math.sin(j * 1.9);
          light.wash(j, b, (2.4 + 0.6 * h(j, 0, 6)) * T, 0.1 * smooth(u - 0.05, u + 0.15, sweep) * stay * last);
        }
        lands.forEach((to, k) => light.wash(6 + k, to, 1.5 * T, 0.12 * smooth(release + 700 + k * 90, release + 900 + k * 90, ms) * back(3 - k) * dawn * last));
        light.wash(6 + 4 + N, front, R * 1.7, 0.16 * smooth(350, release + 200, ms) * (1 - smooth(impact, settle + 400, ms)));

        // -- burst: a shaft reaches each ally, a stone-gold dome closes on them, dust rings their feet, chevrons climb --
        let gi = 0;
        allies.forEach((al, i) => {
          const touch = impact + i * GAP;
          const t0 = touch - 40;
          shaft.to.set(al.x, 0.1, al.z - 0.8);
          shaft.w0 = 0.14 * T;
          shaft.w1 = 0.3 * T;
          shaft.head = easeOut(smooth(touch - 260, touch, ms)) * back(i);
          shaft.fade = dawn * (1 - 0.4 * smooth(touch + 300, touch + 700, ms));
          light.shaft(4 + i, near, shaft, sec);
          light.wash(6 + 4 + i, b.set(al.x, 0, al.z - 0.8), 1.4 * T, 0.12 * smooth(touch - 60, touch + 60, ms) * stay * last);
          dazzle(glare, i * DZ, DZ, 70 + i, (ms - touch) / 1000, b.set(al.x, T * 1.0, al.z + 0.35), 0.22, [0.9, 0.7, 0.3]);
          const d = domes[i]!;
          d.mesh.position.set(al.x, T * 0.5, al.z + 0.3);
          d.mesh.rotation.x = -0.22;
          d.mesh.scale.setScalar(1 + T * 0.6);
          // The rim stays inside the quad (its overshoot is capped), so the dome is always a round shell.
          d.set(Math.min(0.95, easeOutBack(clamp((ms - t0) / 220)) * 0.93), 0.85 * smooth(t0, t0 + 60, ms) * (1 - smooth(t0 + 780, t0 + 1020, ms)), sec, ms > t0 + 160 ? 0.25 * Math.exp(-(ms - t0 - 160) / 110) : 0);
          rubble(chips, 3 * CH * 3 + i * 6, 6, dust, 3 * DU + i * 6, 6, 80 + i, (ms - t0 - 170) / 1000, b.set(al.x, 0.08, al.z + 0.25), 0.42);
          guardArrows(signs, i * 18, 9, 90 + i, ms, t0 + 180, t0 + 1020, al, T, [DEF[0] * 0.68, DEF[1] * 0.72, DEF[2] * 0.7], 0.54);
          gi = (i + 1) * 18;
        });
        glare.flush();
        light.flush();

        if (plus && old && N > 0) {
          // The first ally's old shell: a faint gold dome from the start; the light reaches it and grass and leaves burst at its feet.
          const al = allies[0]!;
          const t0 = impact;
          old.mesh.position.set(al.x, T * 0.5, al.z + 0.28);
          old.mesh.rotation.x = -0.22;
          old.mesh.scale.setScalar(1.08 + T * 0.6);
          old.set(0.93, (0.34 + 0.08 * Math.sin(ms / 160)) * smooth(250, 400, ms) * (1 - smooth(t0 + 60, t0 + 260, ms)), sec * 0.5, ms > t0 ? 0.5 * Math.exp(-(ms - t0) / 120) : 0);
          const grow = easeOutBack(clamp((ms - t0 - 40) / 260)) * (1 - smooth(settle + 300, settle + 700, ms));
          for (let k = 0; k < 10; k++) {
            const fan = (k / 9 - 0.5) * 2.2;
            const s = (0.15 + 0.07 * h(k, 0, 9)) * T * Math.max(0, grow);
            if (s < 0.01) {
              leaves.hide(k);
              continue;
            }
            const col = k % 2 ? LEAF : LEAF_PALE;
            leaves.put(k, al.x + Math.sin(fan) * 0.32 * T, 0.03 + s * 0.42, al.z + 0.5 + 0.08 * h(k, 1, 9), s, col[0], col[1], col[2], 1);
            leaves.look(k, F.leaf, Math.PI / 2 - fan * 0.75 + 0.06 * Math.sin(ms / 200 + k));
          }
          leafBurst(leaves, 10, 14, 95, (ms - t0 - 60) / 1000, b.set(al.x, 0.3, al.z + 0.4), 0.6);
          // Leaves lifting all round the ally on the warm light, swaying as they climb.
          rise(leaves, 24, 14, 96, { sec: (ms - t0 - 80) / 1000, dur: 0.6, life: 1.0, at: (_b, k) => a.set(al.x + Math.cos(k * 2.4) * 0.45 * T, 0.15, al.z + 0.35 + Math.sin(k * 2.4) * 0.2 * T), rise: 1.3, jitter: 0.2, size: 0.26 * T, color: LEAF, to: LEAF_PALE, frame: F.leaf, alpha: 0.95, grow: 0.8, sway: 0.25 });
          signsUp(signs, gi, 6, 97, (ms - t0 - 120) / 1000, al, T, HEAL, 'plus', 0.45, 0.95, 0.42);
          // One large deep-green plus with a dark rim, up over the ally's head from the moment the light lands.
          const pl = clamp((ms - t0 + 60) / 1300);
          rimmedPlus(mark, 0, al.x, T * (1.45 + 0.3 * easeOut(pl)), al.z + 0.45, 0.6 * T * (0.7 + 0.3 * easeOutBack(clamp(pl * 4))), [0.03, 0.16, 0.04], [0.22, 0.7, 0.2], pl > 0 && pl < 1 ? smooth(0, 0.08, pl) * (1 - smooth(0.75, 1, pl)) : 0);
          mark.flush();
          leaves.flush();
        }
        chips.flush();
        dust.flush();
        signs.flush();
      },
      dispose() {
        env.scene.remove(root);
        disposeTree(root);
      },
    };
  };
}

export const v6_037 = dawnIsle(false);
export const v6_037_plus = dawnIsle(true);
