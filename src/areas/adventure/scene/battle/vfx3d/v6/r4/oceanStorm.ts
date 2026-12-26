// v6_043 "Bão Điện Đại Dương" (R4, docs/animation/vfx3d/v6/v6_043.md), drawn with the storm and water parts. Charge: a thunderhead
// forms right over the foes' row — it appears in place and thickens from its middle (three soft-edged sheets, silver tops, a dark
// belly with rolling lumps under it), small forked lightning runs inside it, rain falls, and pools with ripples spread under every
// foe. Cast: the sea stands up round every foe as an open column — two slim walls of water either side, crests foaming, never in
// front of the foe and never over a neighbour. Burst: one heavy bolt per column, 120 ms apart, lighting its walls; the last is the
// largest. Fade: the walls crash, the cloud breaks into clumps where it hangs and is gone before the end, ripples and arcs on the wet
// ground die one after another. `_plus`: the first foe is wet — a ring of bright drops circles its column, is drawn down by the
// strike, and a thick ring of lightning closes round its feet. Pure function of age; times come from V6_TRACKS.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { clamp, easeOut, easeOut3, ripple, smooth } from '../../effectParts';
import { h, pulse, type Rgb } from '../../fxKit';
import { forked } from '../../lines';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { BOLT, shock, stormRig, strike, strikeGain } from '../../stormParts';
import { pool, surge, waveRing } from '../../waterParts';
import { rewindGuard, shackle, shedFoam, thunderhead } from './oceanStormParts';

/** Delay between one foe's column and the next (v6Gap of this key). */
const GAP = 120;
/** How long a strike burns, and how long before the hit its leader starts (the bolt is whole when it lands). */
const BURN = 200;
const LEAD = 45;
const RAIN: Rgb = [0.55, 0.75, 1];
const FOAM: Rgb = [0.92, 1, 1];
const WET: Rgb = [0.75, 0.97, 1.1];
/** The surge plane leans back by this much (waterParts.surge). */
const LEAN = 0.3;

function oceanStorm(plus: boolean): Vfx3dFactory {
  const track = V6_TRACKS.get(plus ? 'v6_043_plus' : 'v6_043')!;
  const { release, impact, settle, end } = track;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const foes = env.struck;
    const N = foes.length;
    const rig = stormRig(root, N, q);
    const per = Math.max(24, Math.round(90 * q));
    // The cloud's centre is the middle of the row and never moves; the mass behind it leans toward the caster's side.
    const mid = new THREE.Vector3(foes.reduce((s, t) => s + t.x, 0) / N, 0, foes.reduce((s, t) => s + t.z, 0) / N);
    const dir = mid.x >= env.from.x ? 1 : -1;
    const span = Math.max(3, ...foes.map((t) => Math.abs(t.x - mid.x) * 2 + 1.8));
    const top = Math.min(4.1, 2.6 + T * 1.3);
    // Kept to about 1.6 spans so the far edge stays inside the frame; the extra mass goes to the back sheet, toward the caster.
    const W = Math.max(span * 1.6, 6);
    const body = thunderhead(root, W * 0.64, 3, 0);
    body.mesh.position.set(mid.x, top + 0.35, mid.z - 0.4);
    const back = thunderhead(root, W * 1.05, 3.3, 5.3);
    back.mesh.position.set(mid.x - dir * W * 0.26, top + 0.85, mid.z - 1.3);
    back.mesh.renderOrder = 1;
    const belly = thunderhead(root, W * 0.55, 1.7, 11.7);
    belly.mesh.position.set(mid.x - dir * W * 0.08, top - 0.3, mid.z + 0.15);
    belly.mesh.renderOrder = 3;

    // Walls: `gap` either side of a foe's middle, up to `Hs`; each is as wide as the room to the next foe on its side allows.
    const gap = 0.32 * T;
    const Hs = 1.1 * T;
    const room = (t: THREE.Vector3, side: number) => Math.min(0.7 * T, ...foes.filter((o) => o !== t && (o.x - t.x) * side > -0.05).map((o) => Math.abs(o.x - t.x) - 2 * gap));
    const hits = foes.map((t, i) => {
      const last = i === N - 1;
      const x = {
        t: impact + i * GAP,
        o: i * GAP,
        p: rig.spot(i, t, last ? 5.4 : 3.6 + 0.3 * i),
        from: new THREE.Vector3(t.x + (h(i, 0, 3) - 0.5) * 0.8, top - 0.35, t.z - 0.3),
        width: last ? 0.42 : 0.2 + 0.02 * i,
        power: last ? 1.8 : 0.9 + 0.1 * i,
        // The last blow's second ring: starts 80 ms late and sweeps wide along the row.
        sweep: last ? shock(root, t.clone().setY(0), Math.max(8.5, span * 1.5)) : null,
        walls: [-1, 1].map((side) => {
          const w = surge(root);
          w.mesh.position.set(t.x + side * gap, 0, t.z);
          return { w, side, ws: clamp(room(t, side) * 0.5, 0.24 * T, 0.34 * T) };
        }),
        crown: waveRing(root, 0.3, 1),
        sheet: pool(root, 1.4 * T, 0.8 * T),
        rings: ripple(root, 1.9 * T, 1.1 * T, 0x2a9bff, 0xe8fbff),
      };
      x.crown.mesh.position.set(t.x, 0, t.z);
      x.sheet.mesh.position.set(t.x, 0.015, t.z);
      x.rings.mesh.position.set(t.x, 0.02, t.z);
      return x;
    });
    // Paint: lumps under the belly (smoke), rain, crest foam, falling spray; light: glows in the cloud, the walls, the wet drops.
    const NP = Math.max(8, Math.round(16 * q));
    const puffs = quads(root, NP, false, F.smoke);
    puffs.mesh.renderOrder = 4;
    const NR = Math.max(20, Math.round(110 * q));
    const PER = Math.max(14, Math.round(30 * q));
    const WETN = plus ? 16 : 0;
    const drops = quads(root, NR + N * PER * 2 + WETN, false, F.drop);
    const COLUMN = 5;
    const glow = quads(root, 6 + N * 3 + COLUMN + WETN, true, F.soft);
    const reset = rewindGuard(root);
    const col = rig.light.mesh.geometry.getAttribute('iCol') as THREE.InstancedBufferAttribute;
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    /** World point on a wall's crest, `u` 0..1 from its back to its front, for a wall of height `hh`. */
    const crest = (p: THREE.Vector3, wl: { side: number; ws: number }, u: number, hh: number, out: THREE.Vector3) => {
      const y = hh * (0.18 + 0.62 * smooth(0, 0.72, u) ** 1.6);
      return out.set(p.x + wl.side * gap - wl.side * (u - 0.86) * wl.ws, y * Math.cos(LEAN), p.z - y * Math.sin(LEAN));
    };

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        // -- the thunderhead: appears in place at a third of its size, fills out from the middle, breaks into clumps from the settle --
        const form = clamp(0.05 + (ms / 1000) * 0.85);
        const breakUp = smooth(settle - 20, end - 300, ms);
        const fade = smooth(0, 220, ms) * (1 - smooth(settle + 150, end - 230, ms));
        const strikeFire = Math.max(0, ...hits.map((x) => strikeGain(ms - x.t, BURN)));
        const bellyStep = Math.floor(ms / 45);
        const charge = ms > 340 && ms < impact ? (0.4 + 0.6 * h(bellyStep, 1, 4)) * smooth(340, 700, ms) : 0;
        const flash = 0.3 * Math.min(1, Math.max(strikeFire, 0.5 * charge, pulse(ms, impact + (N - 1) * GAP + 60, 70, 260)));
        const scale = 0.62 + 0.38 * easeOut(clamp(ms / 1250));
        body.mesh.scale.set(scale, 0.75 + 0.25 * scale, 1);
        back.mesh.scale.set(0.7 + 0.3 * scale, 0.8 + 0.2 * scale, 1);
        belly.mesh.scale.set(scale, scale, 1);
        body.set(sec, fade, flash, form * (1 - 0.7 * breakUp));
        back.set(sec + 3.7, fade * 0.95 * smooth(80, 420, ms), flash * 0.6, form * (1 - 0.85 * breakUp));
        belly.set(sec + 8.1, fade * smooth(250, 700, ms), flash, clamp((ms - 250) / 900) * (1 - 0.9 * breakUp));
        // Lumps rolling under the belly: each condenses where it hangs (the middle first) and thins away as the cloud breaks.
        for (let k = 0; k < NP; k++) {
          const u = h(k, 9, 6);
          const born = 60 + Math.abs(u - 0.5) * 1000 + h(k, 0, 6) * 150;
          const life = smooth(born, born + 450, ms) * (1 - smooth(settle - 50 + h(k, 1, 6) * 450, settle + 650 + h(k, 1, 6) * 300, ms));
          if (life <= 0.01) {
            puffs.hide(k);
            continue;
          }
          const lit = flash * (0.6 + 0.8 * h(k, 3, 6));
          puffs.put(k, mid.x + ((u - 0.5) * 0.6 * scale - 0.07 * dir) * W, top - 0.55 + 0.3 * h(k, 4, 6) + 0.3 * breakUp, mid.z + 0.3 + 0.2 * h(k, 5, 6), (0.9 + 0.7 * h(k, 6, 6)) * (0.5 + 0.5 * life), 0.13 + lit, 0.13 + lit, 0.23 + 0.8 * lit, 0.8 * life);
          puffs.look(k, F.smoke, h(k, 7, 6) * 6.28 + sec * 0.15 * (h(k, 8, 6) - 0.5));
        }
        puffs.flush();

        rig.begin();
        // Small forked lightning running inside the cloud through the whole charge (re-drawn every 45 ms).
        if (ms > 300 && ms < impact + 60) {
          const g = smooth(300, 460, ms);
          for (let k = 0; k < 4; k++) {
            if (k >= 2 && h(bellyStep + k, 3, 2) < 0.4) continue;
            a.set(mid.x + (h(k + bellyStep * 3, 0, 2) - 0.5) * W * 0.55 * scale, top + 0.3 + 0.4 * h(k, 4, bellyStep), mid.z - 0.2);
            b.set(a.x + (h(k, 1, bellyStep) - 0.5) * 2, top - 0.45 - 0.35 * h(k, 2, bellyStep), mid.z - 0.1);
            rig.n = forked(rig.bolts, rig.n, a, b, bellyStep * 3 + k, { width: 0.06, color: BOLT, forks: 3, jag: 0.3, gain: 0.85 * g }, 1);
          }
        }
        // Rain under the cloud from the end of the first beat until the cloud breaks.
        const rain = smooth(220, 460, ms) * (1 - smooth(settle - 100, settle + 400, ms));
        for (let k = 0; k < NR; k++) {
          const phase = (ms / 520 + h(k, 0, 8)) % 1;
          if (rain <= 0.01) {
            drops.hide(k);
            continue;
          }
          drops.put(k, mid.x + ((h(k, 1, 8) - 0.5) * 0.65 * scale - 0.06 * dir) * W, (top - 0.5) * (1 - phase), mid.z + (h(k, 2, 8) - 0.5) * 2.4, 0.11, RAIN[0], RAIN[1], RAIN[2], 0.75 * rain * smooth(0, 0.1, phase));
          drops.stretch(k, 0.03, -0.8, 0);
          drops.look(k, F.drop, 0, 0.4);
        }

        let g = 0;
        hits.forEach((x, i) => {
          const hitAge = ms - x.t;
          // The wet ground dries foe by foe, the last one well before the end (nothing left on the ground at 3300).
          const off = Math.min(x.t + 650 + i * 120, end - 560);
          // A pool and rain ripples under every foe well before the cast; the strike restarts the ripples from its point.
          const wet = smooth(300 + x.o, 450 + x.o, ms);
          x.sheet.set(easeOut(clamp((ms - 300 - x.o) / 500)), sec + i, wet * (1 - smooth(off - 200, off + 250, ms)) * 0.75);
          const rs = hitAge > 0 ? hitAge / 1000 : ((ms - 380 - x.o) / 1000) % 1.5;
          x.rings.set(rs, wet * (1 - smooth(off - 300, off + 150, ms)) * (hitAge > 0 ? 0.6 : 0.4));
          // The walls: rise out of the pool, hold and churn with foaming crests, then crash down from the top.
          const rise = easeOut3(clamp((ms - release - x.o) / 480));
          const fall = smooth(x.t + 20, x.t + 260, ms);
          const hh = Hs * rise * (1 - 0.9 * fall) * (1 + 0.04 * Math.sin(ms / 70 + i));
          const wf = smooth(release + x.o, release + x.o + 150, ms) * (1 - smooth(x.t + 120, x.t + 320, ms));
          const lit = strikeGain(hitAge + LEAD, BURN);
          x.walls.forEach((wl, s) => {
            wl.w.mesh.scale.set(wl.side * -wl.ws, Math.max(0.001, hh), 1);
            wl.w.set(sec * 1.3 + i + s, wf * 0.92, 0.3 + 0.4 * rise + 0.3 * fall);
            // The strike lights the wall from inside.
            crest(x.p, wl, 0.7, hh * 0.55, a);
            glow.put(g, a.x, a.y, a.z, 0.45 * T, 0.35, 0.65, 1, (i === N - 1 ? 0.18 : 0.3) * lit * wf);
            glow.look(g++, F.soft, 0, 1.6);
            // Foam riding the crest, then thrown off as the wall falls.
            const from = NR + (i * 2 + s) * PER;
            const half = Math.floor(PER / 2);
            for (let k = 0; k < half; k++) {
              const j = from + k;
              const gone = hh < 0.08 || fall > 0.6 || wf < 0.05;
              if (gone) {
                drops.hide(j);
                continue;
              }
              const c = crest(x.p, wl, 0.45 + 0.45 * ((k + 0.5) / half), hh, a);
              drops.put(j, c.x, c.y + 0.05 + 0.04 * Math.sin(ms / 60 + k * 2), c.z, 0.16 + 0.08 * h(k, s, i), FOAM[0], FOAM[1], FOAM[2], 0.95 * rise);
              drops.look(j, F.foam, ms / 300 + k);
            }
            // As the wall crashes its foam is shed all along the crest and rains down beside the foe.
            shedFoam(drops, from + half, PER - half, hitAge, i * 2 + s, wl.side, (u, hk, out) => crest(x.p, wl, 0.25 + 0.7 * u, Hs * (1 - 0.5 * hk), out));
          });
          // The strike: from the cloud's belly straight down between the walls to the foe's feet.
          const last = i === N - 1;
          rig.n = strike(rig.bolts, rig.n, x.from, b.set(x.p.x, 0.05, x.p.z), ms, x.t - LEAD, BURN, 100 + i * 37, x.width, last ? 11 : 5);
          if (last) {
            // The last blow is a column: two more bolts braided round the main one and a gold shaft of light down the whole fall.
            for (const side of [-1, 1]) rig.n = strike(rig.bolts, rig.n, a.copy(x.from).setX(x.from.x + side * 0.35), b.set(x.p.x + side * 0.12, 0.05, x.p.z), ms, x.t - LEAD + 15, BURN - 30, 300 + side * 11, 0.2, 5);
            // The shaft stops above the foe's head so the foe never sits in a white blob through the hit-stop.
            const shaft = strikeGain(hitAge + LEAD, BURN) * (1 - smooth(30, 90, hitAge));
            for (let k = 0; k < COLUMN; k++) {
              a.lerpVectors(b.set(x.p.x, 0.95 * T, x.p.z), x.from, (k + 0.5) / COLUMN);
              glow.put(g, a.x, a.y, a.z, 0.55 * T, 1, 0.82, 0.35, 0.15 * shaft);
              glow.look(g++, F.soft, 0, 1.8);
            }
            const sk = (hitAge - 80) / 460;
            x.sweep!(sk, sk > 0 ? 1 - smooth(0.55, 1, sk) : 0);
          }
          rig.hit(i, hitAge, x.power);
          // The landing's glare is kept small and gone within 100 ms (a hit-stop must not hold a white blob over the foe), and its
          // sparks are toned down so the light round the feet does not burn out.
          const glare = hitAge >= 0 && hitAge < 100 ? Math.exp(-hitAge / 40) * (1 - smooth(70, 100, hitAge)) : 0;
          // The last blow's halo is a third lower still, so the struck foe reads through the light during the hit-stop.
          const dim = i === N - 1 ? 0.62 : 1;
          rig.light.put(i * per, x.p.x, 0.45, x.p.z, 0.8 * Math.sqrt(x.power), 1, 0.95, 0.75, 0.5 * glare * dim);
          rig.light.put(i * per + 1, x.p.x, 0.45, x.p.z, 1.3 * Math.sqrt(x.power), 1, 0.95, 0.85, 0.45 * glare * dim);
          for (let k = i * per + 2; k < (i + 1) * per; k++) col.setXYZ(k, Math.min(1, col.getX(k) * 0.7 * dim), Math.min(0.9, col.getY(k) * 0.7 * dim), Math.min(0.6, col.getZ(k) * 0.7 * dim));
          // A low crown of water leaping round its feet.
          const ck = hitAge / 380;
          x.crown.set(T * (0.2 + 0.25 * easeOut3(clamp(ck))), 0.28 * T * Math.sqrt(x.power) * Math.sin(Math.PI * clamp(ck) ** 0.6), sec + i, ck > 0 && ck < 1 ? smooth(0, 0.08, ck) * (1 - smooth(0.5, 1, ck)) : 0);
          // Lightning crawling over the wet ground after the hit; each foe's dies a little after the one before.
          if (hitAge > 260 && ms < off) {
            const st = Math.floor(ms / 60);
            for (let k = 0; k < 3; k++) {
              const ang = h(k + st * 3, 0, 11 + i) * 6.2832;
              a.set(x.p.x + Math.cos(ang) * T * 0.15, 0.05, x.p.z + Math.sin(ang) * T * 0.1);
              b.set(x.p.x + Math.cos(ang + 0.9) * T * 0.55, 0.05, x.p.z + Math.sin(ang + 0.9) * T * 0.3);
              rig.n = forked(rig.bolts, rig.n, a, b, st * 7 + k + i * 101, { width: 0.045, color: BOLT, forks: 1, jag: 0.3, gain: 0.95 * (1 - smooth(off - 320, off, ms)) * (0.5 + 0.5 * h(st, k, i)) }, 1);
            }
          }
        });
        col.needsUpdate = true;
        // Light inside the cloud where it fires.
        for (let k = 0; k < 6; k++) {
          const st = Math.floor(ms / 90);
          glow.put(g, mid.x + (h(k + st * 6, 0, 12) - 0.5) * W * 0.55 * scale, top + 0.2 + 0.4 * h(k, 1, 12), mid.z - 0.2, 2 + 1.2 * h(k, 2, 12), 0.9, 0.85, 0.7, 0.5 * flash * fade);
          glow.look(g++, F.soft);
        }

        if (plus && N > 0) {
          // The wet first foe: a ring of bright drops circles its column, is pulled down into the strike, and the shackle closes.
          const x = hits[0]!;
          const pull = smooth(x.t - 40, x.t + 110, ms);
          const show = smooth(release + 120, release + 400, ms) * (1 - smooth(x.t + 80, x.t + 150, ms));
          for (let k = 0; k < WETN; k++) {
            const j = drops.n - WETN + k;
            if (show <= 0.01) {
              drops.hide(j);
              glow.hide(g + k);
              continue;
            }
            const ang = (k / WETN) * 6.2832 + ms / 600;
            const rr = gap * 1.45 * (1 - 0.85 * pull);
            const y = (0.3 + 0.25 * h(k, 0, 21) + 0.04 * Math.sin(ms / 140 + k)) * T * (1 - pull) + 0.08;
            a.set(x.p.x + Math.cos(ang) * rr, y, x.p.z + Math.sin(ang) * rr * 0.55);
            drops.put(j, a.x, a.y, a.z, 0.3, WET[0], WET[1], WET[2], show);
            drops.stretch(j, 0, pull > 0.02 ? -0.4 : 0, 0);
            drops.look(j, F.drop, 0, pull > 0.02 ? 0.45 : 1);
            glow.put(g + k, a.x, a.y, a.z, 0.5, 0.45, 0.8, 1, 0.55 * show);
            glow.look(g + k, F.soft);
          }
          const close = smooth(x.t + 50, x.t + 125, ms);
          rig.n = shackle(rig.bolts, rig.n, x.p, gap * 1.15, gap * 0.6, ms, close, 1 - smooth(x.t + 450, x.t + 700, ms));
        }
        drops.flush();
        glow.flush();
        rig.end();
      },
      dispose() {
        env.scene.remove(root);
        disposeTree(root);
      },
    };
  };
}

export const v6_043 = oceanStorm(false);
export const v6_043_plus = oceanStorm(true);
