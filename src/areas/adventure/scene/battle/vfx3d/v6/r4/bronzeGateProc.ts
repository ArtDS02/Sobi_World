// v6_045_proc "Thành Đồng Bất Diệt", the shield breaking (R4, docs/animation/vfx3d/v6/v6_045.md §4), drawn with the steel parts. A
// thin rim of forged bronze plates stands round the ally from the start. A blow's crack runs over it from the point down both sides
// (dark splits with a bright head) while the rim shivers; at the impact it bursts into its plates, which fly out and fall, each
// turning over in 280 ms (a real turn, its thickness showing) to bare a blue inner face. The blue veins lift off the fallen plates
// as solid blue-violet spell-guard chevrons (bevelled, painted like the metal) that climb round the ally; the plates dim and are
// gone. The plates are lengths of the forged bronze bar (bronzeGateMetal) lined in blue, and grow as they turn so the blue face
// reads. Tier T0: nothing shakes.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { rgbOf } from '../../boonParts';
import { clamp, easeInOut, smooth } from '../../effectParts';
import { h, mix3, type Rgb } from '../../fxKit';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { clang } from '../../steelParts';
import { rewindGuard } from './crackedBellParts';
import { BRZ, RIM, VEIN, gateFits } from './bronzeGate';
import { FRAME_Q, archPoint, bendPlate, gatePoint, place, plateSpan, pose, type Arch } from './bronzeGateParts';
import { bar, bronzeMat, chevrons } from './bronzeGateMetal';
import { bounce } from './steelFireKit';

const PER = 4;
const SEG = 7;
const TILES = PER * 2;
const FLIP = 280;
const INNER: Rgb = [0.4, 0.56, 1.28];
const MDEF: Rgb = [0.62, 0.6, 1.55];
const DARK: Rgb = [0.16, 0.08, 0.03];

export const v6_045_proc: Vfx3dFactory = (env) => {
  const { release, impact, end } = V6_TRACKS.get('v6_045_proc')!;
  const T = env.tall * 0.8;
  const q = env.quality;
  const root = new THREE.Group();
  env.scene.add(root);
  const t = env.targets[0]!;
  // Where the cast's rim stood: a little behind the ally.
  const at = new THREE.Vector3(t.x, 0, t.z + 0.12 - 0.1 * T);
  // The rim shrinks as the cast's gate did, by how close the other allies stand on screen.
  const team = env.friends.map((f) => new THREE.Vector3(f.x, 0, f.z + 0.12 - 0.1 * T));
  let me = team.findIndex((f) => Math.hypot(f.x - at.x, f.z - at.z) < 0.05);
  if (me < 0) me = team.push(at.clone()) - 1;
  // Never narrower than the body, or the plates would lie across it.
  const fit = Math.max(0.92, gateFits(team, T)[me]!);
  const shape: Arch = { halfW: RIM.halfW * T * fit, spring: RIM.spring * T * fit, apex: RIM.apex * T * fit };
  const paint = bronzeMat(BRZ, INNER, TILES);
  const tiles = Array.from({ length: TILES }, (_, j) => {
    const b = bar(SEG);
    const mid = new THREE.Vector2();
    const chord = new THREE.Vector3();
    const span = plateSpan(j, PER);
    bendPlate(b, SEG, shape, span[0], span[1], 0.1 * T, 0.07 * T, mid, chord);
    const m = new THREE.Mesh(b.geo, paint.mat);
    m.frustumCulled = false;
    root.add(m);
    const rest = gatePoint(at, mid.x, mid.y, new THREE.Vector3());
    // Knocked a little outward from the middle of the body (kept close, off the neighbours); each lands, then sinks away.
    const dx = rest.x - at.x;
    const dy = rest.y - 0.55 * T;
    const l = Math.hypot(dx, dy) || 1;
    const vx = (dx / l) * (1.2 + 0.8 * h(j, 0, 9)) * T;
    const vy = ((dy / l) * 1.6 + 0.6 * h(j, 1, 9)) * T;
    const vz = (1.4 + 0.8 * h(j, 2, 9)) * T;
    return { m, rest, chord, vx, vy, vz, tumble: (h(j, 3, 9) - 0.5) * 3 };
  });
  // The act's colour tints the chevrons but they stay blue-violet (an earth-coloured act would turn them brown).
  const color = mix3(MDEF, rgbOf(env.color, MDEF), 0.25);
  const marks = quads(root, 16, false, F.shard);
  const LT = Math.max(8, Math.round(14 * q));
  const light = quads(root, LT + 2 + TILES, true, F.soft);
  const bits = quads(root, 10, false, F.shard);
  const signs = chevrons(root, 9);
  const reset = rewindGuard(root);
  const P = pose();
  const Q = new THREE.Quaternion();
  const Zv = new THREE.Vector3(0, 0, 1);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const v2 = new THREE.Vector2();
  const G = 6 * T;

  return {
    update(age) {
      const ms = (age * end) / (env.durationMs || end);
      root.visible = ms >= 0 && ms < end;
      if (!root.visible) return;
      reset();
      const sec = (ms - impact) / 1000;
      const fade = smooth(0, 70, ms) * (1 - smooth(end - 260, end - 40, ms));
      // The rim brightens as the blow comes in and shivers while it cracks.
      const strain = smooth(release, impact, ms);
      const backGlow = 0.2 + 0.5 * smooth(impact + FLIP - 80, impact + FLIP + 60, ms) * (1 - smooth(impact + 450, end, ms));
      paint.set(fade, 0.2 * strain + 0.6 * Math.exp(-Math.max(0, sec) / 0.08) * (ms >= impact ? 1 : 0), -0.2 + ((ms - release) / (impact - release)) * 1.4, backGlow);
      tiles.forEach((p, j) => {
        if (ms < impact) {
          P.pos.copy(p.rest);
          P.q.copy(FRAME_Q);
          P.scale = 1;
          const shiver = strain * 0.012 * T;
          P.pos.x += Math.sin(ms * 0.21 + j * 1.7) * shiver;
          P.pos.y += Math.cos(ms * 0.19 + j) * shiver;
          place(p.m, P);
          return;
        }
        // Flying out and falling; on the ground it stops where it landed.
        const r = p.rest;
        // A sharp pop outward that the air soon stops (so the pieces part at once but stay near), then they drop.
        const out = 0.13 * (1 - Math.exp(-sec / 0.13));
        const tt = Math.min(sec, 0.6);
        P.pos.set(r.x + p.vx * out, Math.max(0.06 * T, r.y + p.vy * out - 0.5 * G * tt * tt), r.z + p.vz * out);
        // The turn that bares the blue face: half a turn round its own length in 280 ms (its thickness shows edge-on halfway);
        // the plate grows a little as it turns so the blue face reads.
        const flip = easeInOut(clamp((ms - impact) / FLIP));
        Q.setFromAxisAngle(p.chord, Math.PI * flip);
        P.q.copy(FRAME_Q).multiply(Q);
        Q.setFromAxisAngle(Zv, p.tumble * tt * 0.6);
        P.q.premultiply(Q);
        P.scale = (1 + 0.4 * flip) * (1 - smooth(impact + 360 + j * 12, impact + 500 + j * 12, ms));
        place(p.m, P);
      });
      // The crack: dark splits run from the point down both sides of the rim, a bright head at each front.
      const run = smooth(release, impact - 10, ms);
      for (let k = 0; k < 16; k++) {
        const side = k & 1 ? 1 : -1;
        const u = (k >> 1) / 8;
        const shown = ms < impact && run > u + 0.02;
        if (!shown) {
          marks.hide(k);
          continue;
        }
        archPoint(shape, 0.5 + side * u * 0.5, v2);
        gatePoint(at, v2.x + (h(k, 0, 4) - 0.5) * 0.03 * T, v2.y, a);
        marks.put(k, a.x, a.y, a.z + 0.06, 0.07 * T, DARK[0], DARK[1], DARK[2], 0.95 * fade);
        marks.look(k, F.shard, h(k, 1, 4) * 6);
      }
      for (let s = 0; s < 2; s++) {
        const li = LT + s;
        if (ms < release || ms >= impact) {
          light.hide(li);
          continue;
        }
        archPoint(shape, 0.5 + (s ? 1 : -1) * run * 0.5, v2);
        gatePoint(at, v2.x, v2.y, a);
        light.put(li, a.x, a.y, a.z + 0.1, 0.14 * T, 1.7, 1.5, 1.1, 0.9);
        light.look(li, F.star, ms * 0.01);
      }
      // The break: a short clang at the point (its glare small and gone in 100 ms) and little bits of bronze bouncing.
      archPoint(shape, 0.5, v2);
      gatePoint(at, v2.x, v2.y, b);
      clang(light, 0, LT, null, 0, 0, 7, sec, b, 0.4);
      const gl = sec >= 0 ? Math.exp(-sec / 0.04) * (1 - smooth(0.06, 0.1, sec)) : 0;
      light.put(0, b.x, b.y, b.z + 0.2, 0.4 * T, 1.7, 1.6, 1.4, gl);
      light.put(1, b.x, b.y, b.z + 0.15, 0.3 * T, 0.9, 0.7, 0.4, gl * 0.5);
      bounce(bits, 0, 10, 12, { sec, at: a.set(at.x, 0.7 * T, at.z + 0.1), speed: 1.4 * T, up: 1.6 * T, size: 0.07 * T, color: BRZ, to: [0.5, 0.33, 0.15], frame: F.shard, rest: 0.4 });
      // Blue veins glow on the bared faces, then lift off as spell-guard chevrons round the ally.
      tiles.forEach((p, j) => {
        const li = LT + 2 + j;
        const al = 0.8 * smooth(impact + FLIP - 60, impact + FLIP + 40, ms) * (1 - smooth(impact + 340, impact + 520, ms));
        if (al <= 0.01) {
          light.hide(li);
          return;
        }
        light.put(li, p.m.position.x, p.m.position.y + 0.02 * T, p.m.position.z + 0.08, 0.16 * T, VEIN[0], VEIN[1], VEIN[2], al * 0.8);
        light.look(li, F.soft, 0, 0.35);
      });
      for (let c = 0; c < 9; c++) {
        const born = impact + 80 + c * 22;
        const l = (ms - born) / 470;
        if (l <= 0 || l >= 1) {
          signs.hide(c);
          continue;
        }
        const from = tiles[c % TILES]!.m.position;
        // Columns either side of the body and over the head, never across the face.
        const col = c % 3 === 2 ? 2 : (c % TILES) & 1;
        const tx = at.x + (col === 2 ? (h(c, 0, 6) - 0.5) * 0.5 * T : (col === 0 ? -1 : 1) * (0.42 + 0.1 * h(c, 1, 6)) * T * fit);
        const ty = (col === 2 ? 1.25 + 0.12 * h(c, 2, 6) : 0.45 + 0.5 * h(c, 2, 6)) * T * fit;
        const e = easeInOut(clamp(l * 1.6));
        a.lerpVectors(from, b.set(tx, ty + 0.25 * T * l, at.z + 0.3), e);
        const al = smooth(0, 0.12, l) * (1 - smooth(0.72, 1, l));
        signs.put(c, a, 0.25 * T * (0.85 + 0.3 * h(c, 3, 6)), [color[0] * 0.8, color[1] * 0.8, color[2] * 0.85], al, Math.sin(ms * 0.006 + c) * 0.2);
      }
      marks.flush();
      light.flush();
      bits.flush();
      signs.flush();
    },
    dispose() {
      env.scene.remove(root);
      disposeTree(root);
    },
  };
};
