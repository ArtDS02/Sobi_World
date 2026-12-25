// v6_039 "Cầu Vồng Qua Mưa" (R4, docs/animation/vfx3d/v6/v6_039.md), a support ultimate drawn with the water, boon and glow parts.
// Charge: a row of clear drops appears high behind the team, each growing where it hangs, a small faint arc under each on the
// ground. Cast: the drops weave into one wide bridge of light (a thick warm-white core with streaks running along it, a thin
// clear-blue rim inside and a thin rose-orange rim outside), its feet past both ends of the team; a small leg of the bridge bends
// down behind every ally and bright rain falls through it. Burst: each leg sweeps up its ally from the feet to over the head
// (110 ms apart), a clear band of light that lifts two small violet ink flakes (the cleansed marks) off the ally and dissolves them
// at the top; 280 ms later green pluses rise (healing), 280 ms after that gold arrows (speed) climb at the ally's sides. Fade: the
// bridge draws back from its feet into bright rain flying up. Light, warm, never burning an ally white. Pure function of age.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { HEAL, SPD, chevron, plus } from '../../boonParts';
import { clamp, easeOut, easeOutBack, smooth } from '../../effectParts';
import { h, rise, type Rgb } from '../../fxKit';
import { quads } from '../../quads';
import { INK, VIOLET } from '../../shadeParts';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { bubbleSkin } from '../../waterParts';
import { rewindGuard } from './oceanStormParts';
import { DROP_FROM, DROP_TO, bridge, sweepColumn } from './rainBridgeParts';
import { onPlane } from './starDriftParts';

/** Delay between one ally's sweep and the next (v6Gap of this key). */
const GAP = 110;
const DROPS = 11;
/** Segments of each leg (stretched soft quads), each drawn as a core and two thin rims. */
const SEG = 7;
const CORE: Rgb = [1, 0.93, 0.78];
const BLUE: Rgb = [0.42, 0.72, 1];
const ROSE: Rgb = [1, 0.6, 0.46];
const SWEEP = 260;
/** Signs per ally: green pluses (healing), then gold arrows (speed); both read for every ally at the shots 2070 / 2350. */
const SIGNS = 9;
const HEAL_AT = [1830, 2240] as const;
const SPD_AT = [2235, 2950] as const;

function rainBridge(): Vfx3dFactory {
  const { release, impact, settle, end } = V6_TRACKS.get('v6_039')!;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const allies = env.targets.map((t) => new THREE.Vector3(t.x, 0, t.z));
    const N = allies.length;
    const xs = allies.map((a) => a.x);
    const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
    const toward = midX < 0 ? 1 : -1;
    // The bridge: behind and over the team, leaning into the stage; its feet past both ends of the team. x / z never change.
    const zA = Math.min(...allies.map((a) => a.z)) - 1.4;
    const half = Math.max(4, (Math.max(...xs) - Math.min(...xs)) / 2 + 1.6);
    const cx = midX + toward * 1.3;
    const midZ = allies.reduce((s, al) => s + al.z, 0) / N;
    // Its top shows where a point 1.6 tall over the team's middle would (under the letterbox).
    const top = onPlane(new THREE.Vector3(cx, 1.6 * T, midZ), zA, new THREE.Vector3()).y + 1.2;
    // Its legs melt into rain before they reach the height of the team's heads (it never crosses an ally).
    const heads = Math.max(...allies.map((al) => onPlane(new THREE.Vector3(al.x, 1.15 * T, al.z), zA, new THREE.Vector3()).y));
    const core = 0.2 * T;
    const rim = 0.05 * T;
    const arc = bridge(root, cx - toward * half, cx + toward * half, top, zA, core, rim, DROPS, heads);
    const skin = bubbleSkin();
    const ball = new THREE.SphereGeometry(1, 20, 14);
    const drops = Array.from({ length: DROPS }, (_, k) => {
      const m = new THREE.Mesh(ball, skin.mat);
      m.renderOrder = 6;
      m.visible = false;
      root.add(m);
      return { m, at: arc.at(DROP_FROM + ((DROP_TO - DROP_FROM) * k) / (DROPS - 1), new THREE.Vector3()) };
    });
    // Each ally's leg: from the bridge over the ally down to the ground just behind it.
    const legs = allies.map((al) => {
      const y = arc.yAt(al.x) ?? top * 0.8;
      const b = new THREE.Vector3(al.x, 1.22 * T, al.z - 0.3);
      return { a: new THREE.Vector3(al.x - toward * 0.2 * T, y, zA), c: new THREE.Vector3(al.x - toward * 0.45 * T, (y + b.y) / 2, (zA + b.z) / 2), b };
    });
    const sweeps = allies.map(() => sweepColumn(root, 0.4, 0.68));
    const legQ = quads(root, N * SEG * 3, true, F.soft);
    const NR = Math.max(16, Math.round(40 * q));
    const NM = Math.max(26, Math.round(70 * q));
    const rain = quads(root, NR + NM, true, F.drop);
    const shades = quads(root, DROPS * 2 + N * 2, true, F.ring);
    const flakes = quads(root, N * 2, false, F.shard);
    const flakeGlow = quads(root, N * 2, true, F.soft);
    const signs = quads(root, N * SIGNS * 4, false, F.disc);
    const reset = rewindGuard(root);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const p = new THREE.Vector3();
    const curve = (l: (typeof legs)[number], t: number, out: THREE.Vector3) => {
      const s = 1 - t;
      return out.set(s * s * l.a.x + 2 * s * t * l.c.x + t * t * l.b.x, s * s * l.a.y + 2 * s * t * l.c.y + t * t * l.b.y, s * s * l.a.z + 2 * s * t * l.c.z + t * t * l.b.z);
    };

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        // -- the drops: each appears where it hangs and grows (the middle first), then they shrink into the woven arc --
        const back = smooth(settle + 150, 2950, ms);
        const gone = 1 - smooth(2950, 3300, ms);
        drops.forEach((d, k) => {
          const born = 120 + Math.abs(k - (DROPS - 1) / 2) * 45;
          const grow = easeOutBack(clamp((ms - born) / 420));
          const s = 0.13 * T * grow * (1 - 0.45 * smooth(release + 200, impact, ms)) * (1 - smooth(2650, 3050, ms));
          d.m.visible = s > 0.005;
          d.m.position.set(d.at.x, d.at.y + 0.03 * Math.sin(ms / 230 + k), d.at.z + 0.1);
          d.m.scale.setScalar(Math.max(0.001, s));
          // Under each drop a small faint arc on the ground (two thin rims, the blue one inside).
          const sh = smooth(born, born + 300, ms) * (1 - smooth(release + 200, release + 600, ms)) * 0.2;
          shades.put(k * 2, d.at.x, 0.04, d.at.z + 0.5, 0.42 * T * grow, BLUE[0], BLUE[1], BLUE[2], sh);
          shades.look(k * 2, F.ring, 0, 0.32);
          shades.put(k * 2 + 1, d.at.x, 0.05, d.at.z + 0.5, 0.52 * T * grow, ROSE[0], ROSE[1], ROSE[2], sh);
          shades.look(k * 2 + 1, F.ring, 0, 0.32);
        });
        // Once the arc is woven the drops sit in its core as small clear beads (the shader rings them), seen till the fade.
        skin.set(sec, 1 - 0.45 * smooth(release + 100, 1250, ms));
        // -- the bridge: woven out from the drops, whole by 1200, dimmed and drawn back from its feet in the fade --
        const weave = easeOut(smooth(release - 120, 1180, ms));
        const lit = 0.9 + 0.1 * smooth(release, impact, ms);
        arc.set(sec, lit * (1 - 0.45 * back) * gone, weave, smooth(settle + 700, 3300, ms));

        // -- the legs: bend down behind each ally once the bridge is whole; each sweeps its ally at its own beat --
        allies.forEach((al, i) => {
          const leg = legs[i]!;
          const touch = impact + i * GAP;
          const reach = easeOut(smooth(1150 + i * 70, 1450 + i * 70, ms));
          const fade = (1 - smooth(touch + 500, touch + 900, ms)) * gone;
          for (let k = 0; k < SEG; k++) {
            const u0 = k / SEG;
            const u1 = Math.min(reach, (k + 1.2) / SEG);
            for (let r = 0; r < 3; r++) {
              const j = (i * SEG + k) * 3 + r;
              if (u1 <= u0 + 0.01 || fade <= 0.01) {
                legQ.hide(j);
                continue;
              }
              curve(leg, u0, a);
              curve(leg, u1, b);
              // A warm core with its two rims hugging its sides (no gap between them).
              const off = r === 0 ? 0 : (r === 1 ? -1 : 1) * 0.075 * T * (1 - 0.3 * u0);
              const col = r === 0 ? CORE : r === 1 ? BLUE : ROSE;
              const w = (r === 0 ? 0.17 : 0.04) * T * (1 - 0.3 * u0);
              const len = a.distanceTo(b);
              const k2 = Math.max(0, 1 - w / Math.max(1e-3, len));
              legQ.put(j, (a.x + b.x) / 2 + off, (a.y + b.y) / 2, (a.z + b.z) / 2, w, col[0], col[1], col[2], (r === 0 ? 0.6 : 0.55) * fade);
              legQ.look(j, F.soft, 0, 1);
              legQ.stretch(j, (b.x - a.x) * k2, (b.y - a.y) * k2, (b.z - a.z) * k2);
            }
          }
          // The sweep: a clear band of light rising from the feet to over the head (the ally reads through it).
          const up = easeOut(clamp((ms - touch + 60) / SWEEP));
          const sw = smooth(touch - 60, touch - 20, ms) * (1 - smooth(touch + 240, touch + 440, ms)) * gone;
          const sp = sweeps[i]!;
          sp.mesh.position.set(al.x, 0, al.z + 0.3);
          sp.mesh.scale.set(0.95 * T, 1.45 * T, 1);
          sp.set(up, 0.9 * sw, sec + i);
          // Its front: a thin ring of the bridge's two rims climbing with it (no wider than the body, faint over the face).
          const fy = 1.45 * T * up;
          const face = 1 - 0.7 * smooth(0.5 * T, 0.6 * T, fy) * (1 - smooth(0.95 * T, 1.05 * T, fy));
          for (let r = 0; r < 2; r++) {
            const j = DROPS * 2 + i * 2 + r;
            const col = r ? ROSE : BLUE;
            shades.put(j, al.x, fy, al.z + 0.3, (0.66 + 0.06 * r) * T, col[0], col[1], col[2], 0.6 * sw * face * (1 - smooth(0.85, 1, up)));
            shades.look(j, F.ring, 0, 0.3);
          }
          // Two violet ink flakes (the marks it cleanses) cling beside the ally, ride up on the front and dissolve at the top.
          for (let k = 0; k < 2; k++) {
            const j = i * 2 + k;
            const side = k ? 1 : -1;
            const lift = Math.max(0, fy - 0.5 * T);
            const fa = smooth(release + 150, release + 450, ms) * (1 - smooth(1.05 * T, 1.4 * T, 0.5 * T + lift)) * (ms > touch + SWEEP + 120 ? 0 : 1);
            if (fa <= 0.01) {
              flakes.hide(j);
              flakeGlow.hide(j);
              continue;
            }
            const y = (0.45 + 0.12 * k) * T + lift + 0.03 * Math.sin(ms / 150 + j);
            const x = al.x + side * (0.42 + 0.05 * k) * T;
            flakes.put(j, x, y, al.z + 0.35, 0.24 * T * (1 - 0.5 * smooth(0.9 * T, 1.4 * T, y)), INK[0] * 2.4, INK[1] * 2, INK[2] * 2.6, 0.9 * fa);
            flakes.look(j, F.shard, ms / 300 + j);
            flakeGlow.put(j, x, y, al.z + 0.33, 0.3 * T, VIOLET[0], VIOLET[1], VIOLET[2], 0.35 * fa);
            flakeGlow.look(j, F.soft);
          }
          // Healing 280 ms after the sweep (pluses rising over the body), speed 280 ms later (arrows climbing at both sides).
          // The two layers never share a frame: the pluses are gone before the first arrow shows.
          const healA = smooth(HEAL_AT[0] + i * 40, HEAL_AT[0] + i * 40 + 70, ms) * (1 - smooth(HEAL_AT[1] - 40, HEAL_AT[1], ms));
          const spdA = smooth(SPD_AT[0] + i * 15, SPD_AT[0] + i * 15 + 45, ms) * (1 - smooth(SPD_AT[1] - 300, SPD_AT[1], ms)) * gone;
          for (let k = 0; k < SIGNS; k++) {
            const j = (i * SIGNS + k) * 4;
            const ring = (k + 0.5) / SIGNS;
            // Pluses: small, round the body's sides and over the head (never over the face), each rising slowly through the window.
            const lp = clamp((ms - HEAL_AT[0] - i * 40 - h(k, 0, 60 + i) * 120) / (HEAL_AT[1] - HEAL_AT[0]));
            const pside = k % 3 === 1 ? 0 : k % 3 === 0 ? -1 : 1;
            const px = al.x + (pside ? pside * (0.66 + 0.1 * h(k, 1, 60 + i)) * T : (ring - 0.5) * 0.9 * T);
            const py = (pside ? 0.15 + 0.7 * h(k, 2, 60 + i) : 1.2 + 0.15 * h(k, 2, 60 + i)) * T + lp * 0.25 * T;
            if (healA > 0.01) plus(signs, j, px, py, al.z + 0.35, (0.1 + 0.03 * h(k, 3, 60 + i)) * T, [HEAL[0] * 0.5, HEAL[1] * 0.75, HEAL[2] * 0.5], healA * smooth(0, 0.08, lp));
            else {
              signs.hide(j);
              signs.hide(j + 1);
            }
            // Arrows: two short climbing files hugging the ally's sides (low on the face side), none over the head or the field.
            const la = Math.max(0, (ms - SPD_AT[0] - i * 15) / 1000);
            const side = k % 2 ? 1 : -1;
            const ax = al.x + side * (0.42 + 0.05 * h(k, 4, 70 + i)) * T;
            const ay = (side * toward > 0 ? 0.1 + 0.35 * h(k, 6, 70 + i) : 0.2 + 0.7 * h(k, 6, 70 + i)) * T + ((la * 0.9 + h(k, 7, 70 + i)) % 1) * 0.18 * T;
            if (spdA > 0.01) chevron(signs, j + 2, ax, ay, al.z + 0.38, (0.11 + 0.03 * h(k, 8, 70 + i)) * T, [SPD[0] * 0.75, SPD[1] * 0.65, SPD[2] * 0.4], spdA);
            else {
              signs.hide(j + 2);
              signs.hide(j + 3);
            }
          }
        });

        // -- rain: bright drops falling through the whole bridge in the cast, then flying back up as it draws back --
        const fall = smooth(1050, 1250, ms) * (1 - smooth(impact, impact + 300, ms));
        for (let k = 0; k < NR; k++) {
          const ph = (ms / 650 + h(k, 0, 39)) % 1;
          if (fall <= 0.01) {
            rain.hide(k);
            continue;
          }
          arc.at(0.05 + 0.9 * h(k, 1, 39), p);
          rain.put(k, p.x + (h(k, 2, 39) - 0.5) * 0.3, p.y + 0.7 * T * (0.5 - ph), zA + 0.15 + h(k, 3, 39) * 0.3, 0.09 * T, 1.0, 1.0, 1.1, 0.7 * fall * smooth(0, 0.15, ph) * (1 - smooth(0.75, 1, ph)));
          rain.stretch(k, 0, -0.3 * T, 0);
          rain.look(k, F.drop, 0, 0.45);
        }
        rise(rain, NR, NM, 41, { sec: (ms - settle - 200) / 1000, dur: 0.8, life: 0.75, at: (born, k) => arc.at(clamp(0.5 + (h(k, 9, 41) - 0.5) * (1 - 0.8 * born)), p), rise: 2.2, jitter: 0.25, size: 0.1 * T, color: [1.05, 1.0, 0.9], to: [0.55, 0.75, 1.1], frame: F.drop, alpha: 0.85, grow: 0.6 });
        rain.flush();
        legQ.flush();
        shades.flush();
        flakes.flush();
        flakeGlow.flush();
        signs.flush();
      },
      dispose() {
        env.scene.remove(root);
        disposeTree(root);
      },
    };
  };
}

export const v6_039 = rainBridge();
