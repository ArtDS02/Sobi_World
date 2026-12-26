// v6_049 "Đại Thụ Hộ Mệnh" (R4, docs/animation/vfx3d/v6/v6_049.md), drawn with the stone and plant parts. Charge: a mound of
// faceted earth heaves up in place behind the team, toward the middle of the field (rubble, cracks round it); a brown seed is thrown
// from the second ally in an arc and drops into the slit between its two halves. Cast: the mound splits, its halves tip apart, and a
// thick curved trunk of bark climbs out of it, swinging on its own momentum; three roots crawl over the ground toward the team (the
// soil heaves along them) while a ring of roots closes round every ally's feet. Burst: the canopy opens high in the background (a
// dome of foliage in three greens with tufted edges, small flowers in it) and one root grips the ring at each ally's feet in turn
// (91 ms apart) with wood chips and dust; no heal sign. Fade: the tree shrinks back toward the far edge and dims; the ring lifts as
// three separate arcs, one under each ally, which dim and are gone.
// `_plus` (the tree expires): the tree already stands with yellowing leaves and its three arcs; the roots draw back and the leaves
// turn gold, then a rain of leaves flies to each ally in turn (91 ms apart), one small heal plus each, and the trunk sinks into the
// ground. Pure function of age; times come from V6_TRACKS. The canopy keeps one x / z until the settle.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { HEAL } from '../../boonParts';
import { clamp, easeInOut, easeOut, easeOutBack, smooth } from '../../effectParts';
import { burst, h, rise } from '../../fxKit';
import { BARK, LEAF, LEAF_PALE, flower, stem } from '../../plantParts';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { DUST, cracks, rock, rubble } from '../../stoneParts';
import { groundClip, rewindGuard } from './crackedBellParts';
import { secondSource } from './bronzeGate';
import { rimmedPlus } from './dawnIsleParts';
import { canopy, footLoop, moundHalf, ndc, widthFor } from './guardTreeParts';

/** Delay between one ally's root grip and the next (v6Gap of this key). */
const GAP = 91;
const BARK_DARK = [0.2, 0.12, 0.06] as const;
const BARK_LIGHT = [0.56, 0.38, 0.2] as const;
const EARTH = [0.44, 0.33, 0.22] as const;
const WOOD = [0.55, 0.36, 0.18] as const;
const LOBES = [
  { x: 0, y: 0, w: 1, hh: 1 },
  { x: -0.33, y: -0.1, w: 0.48, hh: 0.78 },
  { x: 0.34, y: -0.08, w: 0.46, hh: 0.74 },
  { x: 0.05, y: 0.22, w: 0.5, hh: 0.66 },
];
function guardTree(plus: boolean): Vfx3dFactory {
  const track = V6_TRACKS.get(plus ? 'v6_049_plus' : 'v6_049')!;
  const { release, impact, settle, end } = track;
  return (env) => {
    const q = env.quality;
    const T = env.tall;
    const root = new THREE.Group();
    env.scene.add(root);
    const feet = env.targets.map((t) => new THREE.Vector3(t.x, 0, t.z));
    const N = feet.length;
    const xs = feet.map((p) => p.x);
    const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
    const midZ = feet.reduce((s, p) => s + p.z, 0) / N;
    const toward = midX < 0 ? 1 : -1;
    const src = secondSource(env);
    // Loops of root round the feet go by the body as it shows on screen (about 0.8 of `tall`).
    const RX = 0.42 * 0.8 * T;
    // The tree: behind the team, toward the middle; pushed back until the canopy's underside clears every head it overlaps.
    const tx = midX + toward * ((Math.max(...xs) - Math.min(...xs)) / 2 + 1.0 * T);
    const CH = 1.05 * T;
    const CY = 1.12 * T;
    let tz = midZ - 2.2;
    let W = widthFor(0.43, tx, CY, tz);
    for (let k = 0; k < 14; k++) {
      const l = ndc(tx - W * 0.45, 0, tz).x;
      const r = ndc(tx + W * 0.45, 0, tz).x;
      const under = ndc(tx, CY - CH * 0.3, tz).y;
      const blocked = feet.some((f) => {
        const p = ndc(f.x, 0.95 * T, f.z);
        return p.x > l && p.x < r && p.y > under - 0.03;
      });
      if (!blocked) break;
      tz -= 0.3;
      W = widthFor(0.43, tx, CY, tz);
    }
    const base = new THREE.Vector3(tx, 0, tz);
    const earth = rock([...EARTH]);
    groundClip(earth.mat);
    const halves = [-1, 1].map((s) => {
      const g = moundHalf(earth.mat, s, 0.5 * T, 3 + s);
      root.add(g);
      return { g, s };
    });
    const ground = cracks(root, base.clone().setZ(tz + 0.25), 1.8 * T, 7, [0.9, 0.7, 0.4]);
    const seedPaint = rock([0.46, 0.28, 0.13]);
    const seed = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075 * T, 2), seedPaint.mat);
    root.add(seed);
    const trunk = stem(root, 26, BARK_DARK, BARK_LIGHT, 3);
    const limbs = [0, 1].map(() => stem(root, 14, BARK_DARK, BARK_LIGHT, 5));
    const roots = feet.map(() => stem(root, 20, BARK_DARK, [BARK[0] * 1.3, BARK[1] * 1.3, BARK[2] * 1.3], 8));
    const arcs = feet.map(() => stem(root, 20, BARK_DARK, [0.62, 0.42, 0.22], 6));
    const crown = LOBES.map((l, k) => ({ ...l, c: canopy(root, W * l.w, CH * l.hh, 2.3 + k * 1.7) }));
    const EDGE = 28;
    const FALL = Math.max(8, Math.round(16 * q));
    const RAIN = plus ? Math.max(20, Math.round(26 * q)) : 0;
    const leaves = quads(root, EDGE + FALL + N * RAIN, false, F.leaf);
    const blooms = quads(root, 5 * 6, false, F.petal);
    const CK = Math.max(5, Math.round(9 * q));
    const DU = Math.max(4, Math.round(7 * q));
    const chips = quads(root, CK * 2 + N * 8, false, F.shard);
    const dust = quads(root, DU * 3 + N * DU + N * 6, false, F.smoke);
    const signs = quads(root, plus ? N * 9 * 4 : 4, false, F.disc);
    const reset = rewindGuard(root);
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    const bez = (p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3, u: number, out: THREE.Vector3) => {
      const v = 1 - u;
      return out.set(0, 0, 0).addScaledVector(p0, v * v * v).addScaledVector(p1, 3 * v * v * u).addScaledVector(p2, 3 * v * u * u).addScaledVector(p3, u * u * u);
    };
    const [k0, k1, k2, k3] = [0, 1, 2, 3].map(() => new THREE.Vector3()) as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3];
    // Each root takes the way (behind, beside or in front of its ally) whose line on screen crosses the fewest other bodies.
    const tipU = toward > 0 ? 0.25 : 0.75;
    const lay = (k: number, dz: number) => {
      const f = feet[k]!;
      footLoop(f, RX, 1, dz > 0.5 ? 0.5 : tipU, 0.04, k3);
      k0.set(base.x + (k - (N - 1) / 2) * 0.3 * T, 0.04, base.z + 0.3);
      k2.set(f.x + toward * 0.75 * T, 0.04, f.z + dz);
      k1.set(k2.x + toward * 0.3 * T, 0.04, (k0.z + k2.z) / 2);
    };
    const routes = feet.map((_, k) => {
      let best = 0;
      let low = 1e9;
      [-0.7, -0.3, 0.3, 0.8].forEach((dz) => {
        lay(k, dz);
        let hits = 0;
        for (let j = 1; j < 16; j++) {
          const p = ndc(...bez(k0, k1, k2, k3, j / 16, a).toArray());
          feet.forEach((o, m) => {
            if (m === k) return;
            const foot = ndc(o.x, 0, o.z);
            const hy = ndc(o.x, 0.8 * T, o.z).y - foot.y;
            if (Math.abs(p.x - foot.x) < 0.39 * hy * (450 / 800) && p.y > foot.y && p.y < foot.y + hy) hits++;
          });
        }
        if (hits < low - 0.5) {
          low = hits;
          best = dz;
        }
      });
      return best;
    });

    return {
      update(age) {
        const ms = (age * end) / (env.durationMs || end);
        root.visible = ms >= 0 && ms < end;
        if (!root.visible) return;
        reset();
        const sec = ms / 1000;
        const born = plus ? smooth(0, 220, ms) : 1;
        // -- the tree's frame: in the settle it shrinks back toward the far edge (cast) or sinks into the ground (_plus) --
        const back = plus ? 0 : easeInOut(smooth(settle, settle + 480, ms));
        const sink = plus ? easeInOut(smooth(settle - 120, settle + 520, ms)) : 0;
        const sc = 1 - 0.45 * back;
        const ox = -toward * 0.7 * T * back;
        const oz = -1.2 * back;
        const oy = -1.7 * T * sink;
        const treeFade = born * (1 - (plus ? smooth(settle - 60, settle + 280, ms) : 0.55 * back + 0.45 * smooth(settle + 400, end - 500, ms)));
        const at = (x: number, y: number, z: number, out: THREE.Vector3) => out.set(base.x + ox + x * sc, Math.max(0, y * sc + oy), base.z + oz + z * sc);
        // -- the mound heaves up in place; the seed drops into its slit; the halves tip apart as the trunk comes out --
        const up = plus ? 1 : easeOutBack(clamp((ms - 120) / 450));
        const split = plus ? 1 : smooth(release + 120, release + 420, ms);
        halves.forEach(({ g, s }) => {
          at(s * 0.5 * T, 0, 0, g.position);
          g.position.y = -0.75 * T * (1 - Math.max(0, Math.min(1, up))) + oy - 0.8 * T * back;
          g.scale.set(sc, sc * 0.62, sc);
          g.rotation.z = -s * 0.55 * split;
        });
        earth.set(born * (1 - smooth(end - 500, end - 250, ms)), 0);
        ground(easeOut(smooth(100, 600, ms)), smooth(80, 200, ms) * (1 - smooth(settle, settle + 500, ms)) * born, 0);
        if (!plus) {
          rubble(chips, 0, CK, dust, 0, DU, 11, (ms - 150) / 1000, a.set(base.x, 0.15, base.z + 0.3), 0.6);
          rubble(chips, CK, CK, dust, DU, DU, 12, (ms - release - 140) / 1000, a.set(base.x, 0.4 * T, base.z + 0.2), 0.45);
        }
        const fly = clamp((ms - 420) / 480);
        const drop = smooth(900, 1000, ms);
        seed.visible = !plus && ms > 420 && ms < 1000;
        if (seed.visible) {
          seed.position.lerpVectors(a.set(src.x, 0.9 * T, src.z), b.set(base.x, 0.55 * T, base.z), fly);
          seed.position.y += Math.sin(Math.PI * fly) * 1.1 * T - 0.3 * T * drop;
          seed.rotation.set(sec * 6, sec * 4, 0);
          seedPaint.set(1 - drop, 0);
        }
        // -- the trunk climbs out curving into the field, swinging past and back; two limbs reach into the canopy --
        const grow = plus ? 1 : easeOut(smooth(release + 120, release + 600, ms));
        const swing = plus ? 0 : 0.25 * Math.sin(clamp((ms - release - 300) / 700) * Math.PI * 2) * (1 - smooth(release + 600, impact + 300, ms));
        at(0, 0, 0, k0);
        at(toward * 0.45 * T, 0.45 * T, 0.05, k1);
        at(-toward * (0.3 - swing) * T, 0.95 * T, -0.05, k2);
        at(toward * (0.18 + swing) * T, 1.3 * T, -0.1, k3);
        trunk.set((u, o) => bez(k0, k1, k2, k3, u, o), (u) => (0.19 - 0.11 * u) * T * sc, grow, treeFade);
        limbs.forEach((s, k) => {
          const side = k ? 1 : -1;
          const g = plus ? 1 : smooth(release + 380, release + 760, ms);
          bez(k0, k1, k2, k3, 0.68, b);
          at(side * 0.28 * W, 1.08 * T, -0.08, c);
          s.set((u, o) => o.lerpVectors(b, c, u).setY(o.y + Math.sin(Math.PI * u) * 0.12 * T * sc), (u) => (0.06 - 0.035 * u) * T * sc, g, treeFade);
        });
        // -- the canopy opens in the background (x / z fixed until the settle) --
        const open = plus ? 1 : 0.25 + 0.75 * easeOut(smooth(impact - 260, impact + 120, ms));
        const shown = plus ? 1 : smooth(impact - 300, impact - 160, ms);
        const autumn = plus ? 0.35 + 0.65 * smooth(release, release + 670, ms) : 0;
        crown.forEach((l, k) => {
          at(l.x * W, CY + l.y * CH, -0.15 - 0.05 * k, l.c.mesh.position);
          l.c.mesh.scale.setScalar(sc);
          l.c.set(sec, shown * treeFade, Math.min(1, open * (k ? 0.95 : 1)), autumn);
        });
        for (let k = 0; k < EDGE; k++) {
          const th = Math.PI * (1.05 + 0.9 * (k / (EDGE - 1))) + (h(k, 0, 5) - 0.5) * 0.2;
          const rr = 0.43 + 0.06 * h(k, 1, 5);
          const s = 0.2 * T * sc * (0.7 + 0.5 * h(k, 2, 5)) * smooth(0.55 + 0.3 * h(k, 3, 5), 1, open);
          if (s < 0.01 || shown * treeFade < 0.02) {
            leaves.hide(k);
            continue;
          }
          at(Math.cos(th) * rr * W, CY + Math.sin(th) * 0.36 * CH + 0.12 * CH, 0.02, a);
          const tone = k % 3 === 0 ? LEAF_PALE : k % 3 === 1 ? LEAF : ([0.16, 0.42, 0.15] as const);
          const y = 1 - 0.45 * autumn;
          leaves.put(k, a.x, a.y, a.z, s, tone[0] + 0.5 * autumn, tone[1] * (0.9 + 0.1 * y), tone[2] * y, shown * treeFade);
          leaves.look(k, F.leaf, th + Math.PI / 2 + 0.3 * Math.sin(sec * 2 + k));
        }
        for (let k = 0; k < 5; k++) {
          at((h(k, 0, 8) - 0.5) * 0.7 * W, CY + (h(k, 1, 8) - 0.2) * 0.4 * CH, 0.05, a);
          flower(blooms, k * 6, 5, a, 0.1 * T * sc, smooth(0.6, 1, open), k, [1.0, 0.82, 0.84], [1.1, 0.9, 0.35], shown * treeFade * (1 - autumn));
        }
        burst(leaves, EDGE, FALL, 21, { sec: (ms - impact - 100) / 1000, at: at(0, CY - 0.2 * CH, 0.1, a), life: 1.6, speed: 0.4 * W, up: 0.4, grav: 1.4, drag: 1.2, size: 0.16 * T, color: plus ? [0.85, 0.75, 0.25] : LEAF, to: LEAF_PALE, frame: F.leaf, spread: 0.6, shrink: 0.8 });
        // -- roots crawl from the mound to each ally's feet and grip the ring there --
        feet.forEach((_f, k) => {
          const touch = impact + k * GAP;
          const g = plus ? 1 - smooth(release + k * 60, release + 600, ms) : easeInOut(smooth(release + 100, touch, ms));
          // From the mound out over the open field to beside the ally, then in to its loop (the planned way, see `routes`).
          lay(k, routes[k]!);
          roots[k]!.set((u, o) => bez(k0, k1, k2, k3, u, o).setY(0.04 + 0.025 * T * Math.sin(u * 19 + k)), (u) => (0.05 - 0.028 * u) * T, g, born * (1 - smooth(settle - 150, settle + 250, ms)));
          if (!plus) {
            bez(k0, k1, k2, k3, g, a);
            rise(dust, DU * 3 + k * DU, DU, 30 + k, { sec: (ms - release - 100) / 1000, dur: (touch - release - 100) / 1000, life: 0.5, at: () => a, rise: 0.3, jitter: 0.25, size: 0.3 * T, color: DUST, to: [0.6, 0.5, 0.38], frame: F.smoke, grow: 1.6, alpha: 0.42 });
            burst(chips, CK * 2 + k * 8, 8, 40 + k, { sec: (ms - touch) / 1000, at: b.copy(k3).setY(0.12), life: 0.8, speed: 1.6, up: 2.4, grav: 10, size: 0.09 * T, color: WOOD, to: BARK, frame: F.shard, shrink: 0.8 });
            rubble(chips, 0, 0, dust, DU * 3 + N * DU + k * 6, 6, 50 + k, (ms - touch) / 1000, b, k === N - 1 ? 0.4 : 0.3);
          }
        });
        // -- the ring of roots: closes round the feet, then lifts as one separate arc under each ally --
        const close = plus ? 1 : smooth(release + 200, impact - 60, ms);
        const parted = plus ? 1 : easeInOut(smooth(settle, settle + 400, ms));
        const ringFade = plus ? born * (1 - smooth(impact - 140, impact + 200, ms)) : 1 - 0.55 * smooth(settle + 500, end - 300, ms) - 0.45 * smooth(end - 260, end - 40, ms);
        feet.forEach((f, k) => {
          const cover = 1 - 0.42 * parted;
          const lift = 0.035 + 0.03 * parted;
          arcs[k]!.set((u, o) => footLoop(f, RX * (1 - 0.08 * parted), cover, u, lift, o), (u) => (0.032 + 0.01 * Math.sin(Math.PI * u)) * T, clamp(close * 1.15 - k * 0.05), ringFade);
        });
        // -- _plus: a rain of leaves flies to each ally in turn, one small heal plus each --
        if (plus) {
          feet.forEach((f, k) => {
            const touch = impact + k * GAP;
            for (let j = 0; j < RAIN; j++) {
              const i = EDGE + FALL + k * RAIN + j;
              const t0 = touch - 440 + h(j, 0, k) * 80;
              const t1 = touch + h(j, 1, k) * 40;
              const u = (ms - t0) / (t1 - t0);
              if (u <= 0 || u >= 1) {
                leaves.hide(i);
                continue;
              }
              at((h(j, 2, k) - 0.5) * 0.8 * W, CY + (h(j, 3, k) - 0.5) * 0.5 * CH, 0.1, a);
              b.set(f.x + (h(j, 4, k) - 0.5) * 0.7 * T, (0.25 + 0.6 * h(j, 5, k)) * T, f.z + 0.2);
              const e = easeInOut(u);
              c.lerpVectors(a, b, e);
              c.y += Math.sin(Math.PI * e) * 0.4 * T;
              leaves.put(i, c.x, c.y, c.z, 0.15 * T, 0.95, 0.78 - 0.2 * h(j, 6, k), 0.22, smooth(0, 0.15, u) * (1 - smooth(0.85, 1, u)));
              leaves.look(i, F.leaf, sec * 9 + j);
            }
            for (let s = 0; s < 9; s++) {
              const si = k * 36 + s * 4;
              const l = (ms - touch - 30 - h(s, 0, 60 + k) * 220) / 720;
              if (l <= 0 || l >= 1) {
                for (let z = 0; z < 4; z++) signs.hide(si + z);
                continue;
              }
              const col = s % 3;
              const x = f.x + (col === 2 ? (h(s, 1, k) - 0.5) * 0.5 * T : (col === 0 ? -1 : 1) * (0.5 + 0.15 * h(s, 1, k)) * T);
              const y = (col === 2 ? 1.2 * T : (0.35 + 0.5 * h(s, 2, k)) * T) + l * 0.3 * T;
              rimmedPlus(signs, si, x, y, f.z + 0.3, 0.13 * T, [0.03, 0.16, 0.04], [HEAL[0] * 0.5, HEAL[1] * 0.62, HEAL[2] * 0.45], smooth(0, 0.12, l) * (1 - smooth(0.7, 1, l)));
            }
          });
        }
        leaves.flush();
        blooms.flush();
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

export const v6_049 = guardTree(false);
export const v6_049_plus = guardTree(true);
