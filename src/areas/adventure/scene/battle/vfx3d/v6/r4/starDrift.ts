// v6_038 "Chòm Sao Lạc Nhịp" (R4, docs/animation/vfx3d/v6/v6_038.md), drawn with the void, boon and line parts. Charge: a band of
// night sky (soft rolling edges, nebula and stars inside, lips split blue over rose) opens in place between the two sides, high and
// set back, and a large blue drop of MP hangs at its end over the team. Cast: six small star hollows sit in the band; a soft light
// climbs from each foe's head to the band and lights its hollows (one per foe; two in `_plus`), and faint constellation lines join
// them, re-drawn every 45 ms. Burst: the band pinches into a funnel of night over each foe in turn (100 ms apart), its tip held
// above the head, and space breaks round the foe into a ring of dark fragments that snap out and hang; the last ring is the
// largest; just after each hit its lit stars leave the band on curved paths and pour into the drop, which swells. Fade: the band forks
// into one tongue per ally (behind and over each), a small blue glow at every tip, then breaks into star dust where it hangs. `_plus`: every
// hollow is lit, the drop swells further, the tongues are thicker. Pure function of age; times come from V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { MP } from '../../boonParts';
import { clamp, easeOut, easeOutBack, smooth } from '../../effectParts';
import { h, type Rgb } from '../../fxKit';
import { lines } from '../../lines';
import { quads } from '../../quads';
import { VOID_HOT } from '../../riftParts';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { rewindGuard } from './oceanStormParts';
import { curve, nightBand, onPlane } from './starDriftParts';

/** Delay between one foe's funnel and the next (v6Gap of this key). */
const GAP = 100;
const HOLLOWS = 6;
const FRAG = 10;
const GLINT = 8;
const TRAIL = 5;
const PALE: Rgb = [0.75, 0.8, 1.6];
const ROSE: Rgb = [1.3, 0.6, 1.25];

function starDrift(plus: boolean): Vfx3dFactory {
  const track = V6_TRACKS.get(plus ? 'v6_038_plus' : 'v6_038')!;
  const { release, impact, settle, end } = track;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const foes = env.struck;
    const allies = env.friends;
    const N = foes.length;
    const fx = foes.map((f) => f.x);
    const ax = allies.reduce((s, a) => s + a.x, 0) / allies.length;
    const dir = fx.reduce((s, x) => s + x, 0) / N >= ax ? 1 : -1;
    const allZ = [...foes, ...allies].map((p) => p.z);
    const midZ = allZ.reduce((s, z) => s + z, 0) / allZ.length;
    // The band: from over the team to just past the far foe, set back behind everyone; its x / z never change.
    const zB = Math.min(...allZ) - 1.6;
    const tmp = new THREE.Vector3();
    const proj = (x: number, y: number, z: number) => onPlane(tmp.set(x, y, z), zB, new THREE.Vector3());
    const farFoe = dir > 0 ? Math.max(...fx) : Math.min(...fx);
    const aEnd = proj(ax + dir * 0.1, 0, midZ).x;
    const fEnd = proj(farFoe + dir * 0.55, 0, midZ).x;
    const cx = (aEnd + fEnd) / 2;
    const L = Math.abs(fEnd - aEnd);
    const local = (wx: number) => (wx - cx) * dir;
    const bandY = proj(cx, 1.8 * T, midZ).y;

    const HALF = 0.36 * T;
    // Where each foe's head shows on the plane and on the stage front (z = 0), for the funnel tips and the rings.
    const heads = foes.map((f) => proj(f.x, 1.2 * T, f.z));
    const scr = foes.map((f) => onPlane(tmp.set(f.x, 0.55 * T, f.z), 0, new THREE.Vector3()));
    // A funnel tip never comes down through another foe that stands higher on the screen in the same column.
    const blocked = foes.map((_, i) => foes.some((_o, j) => j !== i && Math.abs(scr[j]!.x - scr[i]!.x) < 0.5 * T + 0.2 && scr[j]!.y > scr[i]!.y));
    // The tip's centre line stops so that the funnel's point hangs at least 0.25 tall over the head (0.2 asked).
    const tips = foes.map((f) => proj(f.x, 1.5 * T, f.z).y + 0.3 * HALF);
    // A foe under another in the same screen column gets its funnel beside that foe (toward the open side), so each funnel reads
    // on its own and none comes down through a body; a thread then joins the tip to its foe's head.
    const tipX = foes.map((_f, i) => {
      const over = foes.findIndex((_o, j) => j !== i && Math.abs(scr[j]!.x - scr[i]!.x) < 0.5 * T + 0.2 && scr[j]!.y > scr[i]!.y);
      if (over < 0) return local(heads[i]!.x);
      const side = Math.abs(scr[i]!.x - scr[over]!.x) > 0.05 ? Math.sign(scr[i]!.x - scr[over]!.x) : dir;
      return local(proj(scr[over]!.x + side * 0.75 * T, 0, 0).x);
    });
    // Each tongue ends over its ally's head; one hidden under a higher ally's column ends beside that ally's head instead.
    const ascr = allies.map((p) => onPlane(tmp.set(p.x, 0.55 * T, p.z), 0, new THREE.Vector3()));
    const branch = allies.slice(0, 3).map((p, i) => {
      const over = allies.findIndex((_o, j) => j !== i && Math.abs(ascr[j]!.x - ascr[i]!.x) < 0.5 * T && ascr[j]!.y > ascr[i]!.y);
      return over < 0 ? proj(p.x, 1.22 * T, p.z) : proj(allies[over]!.x - dir * 0.45 * T, 1.25 * T, allies[over]!.z);
    });
    const forkX = Math.max(...branch.map((b) => local(b.x))) + 1.4;
    const yLow = Math.min(...tips, ...branch.map((b) => b.y)) - HALF - 0.4;
    const yTop = bandY + HALF + 0.5;
    const W = Math.max(L, 2 * Math.max(...branch.map((b) => Math.abs(local(b.x))))) + 1.6;
    const band = nightBand(root, cx, (yTop + yLow) / 2, zB, W, yTop - yLow, dir);
    const U = band.u;
    const fun = [U.uF0, U.uF1, U.uF2].map((v) => v!.value as THREE.Vector3);
    const fork = [U.uB0, U.uB1, U.uB2].map((v) => v!.value as THREE.Vector3);
    U.uForkX!.value = forkX;
    U.uForkW!.value = plus ? 1.05 : 0.7;
    const lineY = (x: number, sec: number) => bandY + 0.22 * Math.sin(x * 1.15 + sec * 0.9) + 0.08 * Math.sin(x * 2.7 - sec * 1.3);
    const world = (lx: number, y: number, out: THREE.Vector3) => out.set(cx + dir * lx, y, zB);
    // Six hollows along the foes' half of the band; foe i owns hollows 2i and 2i + 1.
    const hx = Array.from({ length: HOLLOWS }, (_, j) => -L * 0.08 + (L * 0.44) * (j / (HOLLOWS - 1)));
    const lit = (j: number) => (j >> 1) < N && (plus || j % 2 === 0);
    const LIT = Array.from({ length: HOLLOWS }, (_, j) => j).filter(lit);
    const dropL = -L / 2 + 1.0;
    // The drop's bottom stays over the heads of the allies under it.
    const dropX = cx + dir * dropL;
    const crown = Math.max(-9, ...allies.map((p) => proj(p.x, 1.2 * T, p.z)).filter((p) => Math.abs(p.x - dropX) < 0.6 * T).map((p) => p.y));
    /** When lit hollow `j` leaves the band (just after its foe is struck) and how long it flies. */
    const leave = (j: number) => impact + (j >> 1) * GAP + 60 + (j % 2) * 80;
    const FLY = 650;
    // Rings: as large as allowed without touching a neighbour's ring on screen; the last one larger still.
    const room = scr.map((s, i) => Math.min(9, ...scr.filter((_, j) => j !== i).map((o) => Math.hypot(o.x - s.x, o.y - s.y))) * 0.5);
    const R0 = Math.min(0.62 * T, ...room.map((r, i) => (0.85 * r) / (i === N - 1 ? 1.3 : 1)));
    const paint = quads(root, 1, false, F.drop);
    const light = quads(root, HOLLOWS * 6 + HOLLOWS * 2 + N * (GLINT + 3 + 2 + FRAG) + HOLLOWS * (TRAIL + 1) + 3 + 7, true, F.soft);
    const DU = Math.max(14, Math.round(40 * q));
    const dust = quads(root, DU, true, F.star);
    const wires = lines(root, 12 + N);
    // Over the band (both would sit at order 5 and the band could cover the lines).
    wires.mesh.renderOrder = 7;
    const reset = rewindGuard(root);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const dropAt = new THREE.Vector3();
    const stars = Array.from({ length: HOLLOWS }, () => new THREE.Vector3());

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        // -- the band: opens in place from its middle, holds, pinches over each foe, forks to the allies, breaks into dust --
        const open = easeOut(smooth(60, 950, ms));
        const gone = 1 - smooth(2600, 3200, ms);
        band.set(sec, smooth(0, 260, ms) * gone);
        U.uLen!.value = (L / 2 + 0.5) * (0.3 + 0.7 * open);
        U.uHalf!.value = HALF * (0.45 + 0.55 * easeOut(smooth(0, 800, ms)));
        U.uY!.value = bandY;
        U.uDust!.value = 0.95 * smooth(2550, 3250, ms);
        const forkK = easeOut(smooth(settle - 230, settle + 170, ms));
        U.uFork!.value = forkK;
        // The band wakes as each beam reaches it, and flares on every pinch.
        const pinch = foes.map((_, i) => easeOutBack(clamp((ms - impact - i * GAP + 150) / 150)) * (1 - smooth(impact + i * GAP + 280, impact + i * GAP + 560, ms)));
        U.uGlow!.value = 0.1 * smooth(1150, 1550, ms) * (1 - smooth(settle, settle + 400, ms)) + 0.3 * Math.max(0, ...pinch.map((p) => p * p));
        fun.forEach((f, i) => (i < N ? f.set(tipX[i]!, tips[i]!, Math.min(1, pinch[i]!)) : f.set(0, 0, 0)));
        fork.forEach((f, i) => (i < branch.length ? f.set(local(branch[i]!.x), branch[i]!.y, clamp(forkK * 1.15 - i * 0.08)) : f.set(0, 0, 0)));

        let l = 0;
        // -- the drop of MP at the team's end of the band: painted body, a soft glow round it, a highlight; it swells as stars pour in --
        const poured = LIT.reduce((sum, j) => sum + smooth(leave(j), leave(j) + FLY, ms), 0);
        const swell = (plus ? 1 + 0.25 * smooth(impact, settle + 200, ms) : 1) * (1 + 0.12 * poured) * (1 + 0.06 * Math.sin(ms / 110) * smooth(impact, impact + 200, ms));
        const dropS = 0.78 * T * easeOutBack(clamp((ms - 150) / 450)) * swell * (1 - smooth(2800, 3150, ms));
        world(dropL, Math.max(lineY(dropL, sec), crown + dropS * 0.62 + 0.12 * T), dropAt);
        if (dropS > 0.01) {
          paint.put(0, dropAt.x, dropAt.y, dropAt.z + 0.05, dropS * 1.1, MP[0] * 0.45, MP[1] * 0.55, MP[2] * 0.6, 0.95);
          paint.look(0, F.drop, 0, 1.15);
        }
        light.put(l, dropAt.x, dropAt.y - dropS * 0.05, dropAt.z + 0.02, dropS * 1.7, MP[0] * 0.4, MP[1] * 0.5, MP[2] * 0.7, 0.35 * Math.min(1, dropS / T));
        light.look(l++, F.soft);
        light.put(l, dropAt.x - dropS * 0.14, dropAt.y + dropS * 0.06, dropAt.z + 0.1, dropS * 0.5, 1.3, 1.5, 2, 0.6 * Math.min(1, dropS / T));
        light.look(l++, F.soft);
        light.put(l, dropAt.x, dropAt.y, dropAt.z + 0.08, dropS * 1.25, MP[0], MP[1], MP[2], 0.5 * Math.min(1, dropS / T));
        light.look(l++, F.drop, 0, 1.15);

        // -- the hollows: faint rings in the band from the release; a beam from the owner's head lights them one by one --
        const ring = smooth(release - 80, release + 220, ms) * (1 - smooth(settle - 100, settle + 200, ms)) * gone;
        const step = Math.floor(ms / 45);
        hx.forEach((x, j) => {
          const owner = j >> 1;
          const on = lit(j);
          const t0 = 1050 + owner * 110 + (j % 2) * 60;
          const glow = on ? smooth(t0 + 220, t0 + 360, ms) : 0;
          world(x, lineY(x, sec) + (j % 2 ? -0.1 : 0.1) * HALF, stars[j]!);
          const s = stars[j]!;
          // The hollow: a deep pool of soft light in the band (violet outside, pale inside) with a few fine stars in it; once lit, a
          // small bright star burns at its heart. No outline (it must not read as an icon).
          const free = on && ms > leave(j);
          const tw = 0.8 + 0.2 * Math.sin(ms / 70 + j);
          light.put(l, s.x, s.y, s.z + 0.04, 0.8 * T * (1 + 0.1 * glow), VOID_HOT[0] * 0.35, VOID_HOT[1] * 0.3, VOID_HOT[2] * 0.6, (0.38 + 0.2 * glow) * ring);
          light.look(l++, F.soft);
          light.put(l, s.x, s.y, s.z + 0.05, 0.42 * T * (1 + 0.15 * glow), PALE[0] * 0.55, PALE[1] * 0.6, PALE[2] * 0.7, (0.3 + 0.3 * glow) * ring);
          light.look(l++, F.soft);
          light.put(l, s.x, s.y, s.z + 0.07, 0.26 * T * (0.6 + 0.4 * glow), 1.35, 1.4, 2, free ? 0 : glow * gone * tw);
          light.look(l++, F.star, ms / 900 + j);
          for (let k = 0; k < 3; k++) {
            const ang = k * 2.1 + j;
            const r = (0.1 + 0.04 * k) * T;
            light.put(l, s.x + Math.cos(ang) * r, s.y + Math.sin(ang) * r * 0.8, s.z + 0.06, (0.07 + 0.02 * k) * T, 1.1, 1.15, 1.8, (0.55 + 0.35 * glow) * ring * (0.6 + 0.4 * Math.sin(ms / 90 + k * 2 + j)));
            light.look(l++, F.star, k);
          }
          // The beam: a soft streak climbing from the foe's head to the hollow, with a mote riding its front.
          const beam = on ? smooth(t0 - 60, t0 + 280, ms) : 0;
          const bf = beam * (1 - smooth(t0 + 380, t0 + 620, ms));
          const head = foes[owner];
          if (head && bf > 0.01) {
            a.set(head.x, 1.1 * T, head.z);
            b.copy(a).lerp(s, beam);
            light.put(l, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, 0.3 * T, ROSE[0] * 0.7, ROSE[1] * 0.75, ROSE[2] * 0.95, 0.55 * bf);
            light.look(l, F.soft, 0, 1);
            light.stretch(l++, (b.x - a.x) * 0.9, (b.y - a.y) * 0.9, (b.z - a.z) * 0.9);
            light.put(l, b.x, b.y, b.z, 0.26 * T, 1.2, 1.1, 1.8, 0.8 * bf);
            light.look(l++, F.star, ms / 200);
          } else {
            light.hide(l++);
            light.hide(l++);
          }
          // The pour: a lit star leaves the band on a curve, a trail behind it, and drops into the MP drop.
          const t1 = leave(j);
          for (let k = 0; k <= TRAIL; k++) {
            const u = clamp((ms - t1 - k * 28) / FLY);
            if (!on || u <= 0 || u >= 1) {
              light.hide(l++);
              continue;
            }
            c.copy(s).lerp(dropAt, 0.5);
            c.y += 0.45 * T;
            curve(s, c, dropAt, easeOut(u) * 0.97 + 0.03 * u, a);
            light.put(l, a.x, a.y, a.z + 0.1, (k ? 0.26 : 0.5) * T * (1 - k / (TRAIL + 2)), k ? MP[0] : 1.4, k ? MP[1] : 1.45, k ? MP[2] : 2, (k ? 0.75 : 1) * (1 - smooth(0.85, 1, u)));
            light.look(l++, k ? F.soft : F.star, ms / 150 + j);
          }
        });

        // Constellation lines through the hollows, re-drawn every 45 ms; the lit pairs are bright, the rest faint.
        let n = 0;
        const draw = smooth(1250, 1500, ms) * (1 - smooth(settle - 150, settle + 150, ms)) * gone;
        if (draw > 0.01) {
          for (let j = 0; j + 1 < HOLLOWS; j++) {
            a.copy(stars[j]!).add(b.set((h(step, j, 3) - 0.5) * 0.05, (h(step, j, 4) - 0.5) * 0.05, 0.03));
            c.copy(stars[j + 1]!).add(b.set((h(step, j, 5) - 0.5) * 0.05, (h(step, j, 6) - 0.5) * 0.05, 0.03));
            const bright = lit(j) && lit(j + 1) ? 1 : lit(j) || lit(j + 1) ? 0.8 : 0.6;
            wires.put(n++, a, c, 0.06, 0.06, PALE[0] * 0.9, PALE[1] * 0.9, PALE[2], Math.max(0.6, bright) * draw * (0.8 + 0.2 * h(step, j, 7)));
          }
        }

        // -- the burst: each foe's ring of broken space snaps out and hangs; a small glare gone within 100 ms --
        foes.forEach((f, i) => {
          const hitAge = ms - impact - i * GAP;
          const t = (hitAge + 25) / 1000;
          const R = R0 * (i === N - 1 ? 1.3 : 1);
          c.set(f.x, 0.55 * T, f.z + 0.3);
          // A thin, clear ring of broken space (blue lip inside a faint rose one) snaps out and hangs, a few fine glass slivers on
          // it: the foe reads through it.
          const live = t > 0 && t <= 0.42;
          const fade = live ? smooth(0, 0.03, t) * (1 - smooth(0.2, 0.42, t)) : 0;
          const rr = R * (0.25 + 0.75 * (1 - Math.exp(-Math.max(0, t) / 0.045))) + 0.06 * R * t;
          light.put(l, c.x, c.y, c.z, 2 * rr, PALE[0] * 0.7, PALE[1] * 0.75, PALE[2] * 0.85, 0.45 * fade);
          light.look(l++, F.ring);
          light.put(l, c.x, c.y, c.z - 0.02, 2 * rr * 1.08, ROSE[0] * 0.55, ROSE[1] * 0.5, ROSE[2] * 0.6, 0.2 * fade);
          light.look(l++, F.ring);
          for (let k = 0; k < FRAG; k++) {
            const ang = (k / FRAG) * 6.2832 + 0.4 * h(k, 0, i);
            const r = rr * (0.94 + 0.12 * h(k, 1, i));
            light.put(l, c.x + Math.cos(ang) * r, c.y + Math.sin(ang) * r, c.z + 0.02, (0.07 + 0.05 * h(k, 2, i)) * T, PALE[0] * 0.8, PALE[1] * 0.85, PALE[2], 0.5 * fade);
            light.look(l++, F.shard, h(k, 3, i) * 6.28 + t * (h(k, 4, i) - 0.5) * 3);
          }
          for (let k = 0; k < GLINT; k++) {
            const ang = ((k + 0.5) / GLINT) * 6.2832 + 0.3;
            const r = R * (1 - Math.exp(-Math.max(0, t) / 0.05));
            const g = t > 0 ? Math.exp(-t / 0.18) : 0;
            light.put(l, c.x + Math.cos(ang) * r, c.y + Math.sin(ang) * r, c.z + 0.05, 0.16 * T, VOID_HOT[0], VOID_HOT[1], VOID_HOT[2], 0.6 * g);
            light.look(l++, F.star, ang);
          }
          // The glare: no wider than the foe, gone within 100 ms (the hit-stop must not hold a blob over it).
          const glare = hitAge >= 0 && hitAge < 100 ? Math.exp(-hitAge / 35) * (1 - smooth(70, 100, hitAge)) : 0;
          light.put(l, c.x, c.y + 0.25 * T, c.z + 0.1, (i === N - 1 ? 0.9 : 0.8) * T, 0.7, 0.65, 1.5, 0.35 * glare);
          light.look(l++, F.soft);
          // The funnel's last thread: a short dark-blue line from its tip to the foe's head while it is pinched.
          const thread = blocked[i] ? smooth(-90, -30, hitAge) * (1 - smooth(140, 240, hitAge)) : 0;
          world(tipX[i]!, tips[i]! - 0.3 * HALF, a);
          b.set(f.x, 1.12 * T, f.z + 0.2);
          light.put(l, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, 0.16 * T, 0.55, 0.45, 1.5, 0.7 * thread);
          light.look(l, F.soft, 0, 1);
          light.stretch(l++, (b.x - a.x) * 0.9, (b.y - a.y) * 0.9, (b.z - a.z) * 0.9);
          world(tipX[i]!, tips[i]! - 0.2 * HALF, a);
          light.put(l, a.x, a.y, a.z + 0.1, 0.4 * T, 0.6, 0.55, 1.6, 0.5 * pinch[i]! * (1 - smooth(0, 160, hitAge)));
          light.look(l++, F.soft);
        });
        wires.show(n, 1);
        wires.flush();

        // -- the fade: a small blue glow at each tongue's tip, then star dust where the band hangs --
        branch.forEach((br, i) => {
          const g = smooth(0.85, 1, clamp(forkK * 1.15 - i * 0.08)) * gone;
          light.put(l, br.x, br.y, br.z + 0.1, (plus ? 0.8 : 0.65) * T, MP[0] * 0.7, MP[1] * 0.8, MP[2] * 0.9, 0.8 * g * (0.85 + 0.15 * Math.sin(ms / 90 + i)));
          light.look(l++, F.soft);
          light.put(l, br.x, br.y, br.z + 0.12, 0.32 * T, 1.2, 1.3, 2, 0.9 * g);
          light.look(l++, F.star, ms / 400 + i);
        });
        for (let k = 0; k < DU; k++) {
          const born = 2560 + h(k, 0, 38) * 350;
          const life = smooth(born, born + 120, ms) * (1 - smooth(2950 + h(k, 1, 38) * 150, 3260, ms));
          if (life <= 0.01) {
            dust.hide(k);
            continue;
          }
          const x = -L / 2 + 0.3 + h(k, 2, 38) * (L - 0.6);
          world(x, lineY(x, sec) + (h(k, 3, 38) - 0.5) * 1.4 * HALF + 0.12 * (ms - born) / 1000, a);
          dust.put(k, a.x, a.y, a.z + 0.05, (0.12 + 0.12 * h(k, 4, 38)) * T, 1.0, 1.0, 1.7, 0.9 * life * (0.6 + 0.4 * Math.sin(ms / 60 + k * 2)));
          dust.look(k, F.star, k);
        }
        for (; l < light.n; l++) light.hide(l);
        light.flush();
        paint.flush();
        dust.flush();
      },
      dispose() {
        env.scene.remove(root);
        disposeTree(root);
      },
    };
  };
}

export const v6_038 = starDrift(false);
export const v6_038_plus = starDrift(true);
