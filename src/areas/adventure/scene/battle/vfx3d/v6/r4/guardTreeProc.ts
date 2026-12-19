// v6_049_proc "Đại Thụ Hộ Mệnh", one root takes a blow (R4, docs/animation/vfx3d/v6/v6_049.md §4), drawn with the plant and stone
// parts. The ring of roots lies round the team's feet as three separate arcs from the start. A faint streak of the blow comes in from
// the foes' side toward the ally; the arc under that ally rears up into a low wooden arch on the foes' side of it, takes the blow and
// snaps at the impact: its two halves drop, wood chips fly and bounce, dust rolls. Two arcs are left, then they dim. Tier T0.
import * as THREE from 'three';
import { V6_TRACKS } from '../../../../../../../../content/schemas/adventure/v6';
import { F } from '../../atlas';
import { clamp, easeOut, smooth } from '../../effectParts';
import { h } from '../../fxKit';
import { BARK, stem } from '../../plantParts';
import { quads } from '../../quads';
import { disposeTree, type Vfx3dFactory } from '../../stage3d';
import { rubble } from '../../stoneParts';
import { rewindGuard } from './crackedBellParts';
import { footLoop } from './guardTreeParts';
import { bounce } from './steelFireKit';

const BARK_DARK = [0.2, 0.12, 0.06] as const;
const BARK_LIGHT = [0.62, 0.42, 0.22] as const;
const WOOD = [0.6, 0.4, 0.2] as const;

export const v6_049_proc: Vfx3dFactory = (env) => {
  const { release, impact, end } = V6_TRACKS.get('v6_049_proc')!;
  const T = env.tall;
  const q = env.quality;
  const root = new THREE.Group();
  env.scene.add(root);
  const team = (env.friends.length ? env.friends : env.targets).map((p) => new THREE.Vector3(p.x, 0, p.z));
  const N = team.length;
  const RX = 0.42 * 0.8 * T * 0.92;
  const hit = env.targets[0]!;
  let me = 0;
  team.forEach((p, k) => {
    if (Math.hypot(p.x - hit.x, p.z - hit.z) < Math.hypot(team[me]!.x - hit.x, team[me]!.z - hit.z)) me = k;
  });
  const foot = team[me]!;
  const midX = team.reduce((s, p) => s + p.x, 0) / N;
  const toward = midX < 0 ? 1 : -1;
  const arcs = team.map(() => stem(root, 20, BARK_DARK, BARK_LIGHT, 6));
  const pieces = [0, 1].map(() => stem(root, 12, BARK_DARK, BARK_LIGHT, 4));
  const streak = quads(root, 4, true, F.soft);
  const CK = Math.max(8, Math.round(12 * q));
  const chips = quads(root, CK, false, F.shard);
  const dust = quads(root, 8, false, F.smoke);
  const reset = rewindGuard(root);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  // The low arch the arc rears into: on the foes' side of the ally, about half a unit tall.
  const wallX = foot.x + toward * 0.58 * T;
  const wall = (u: number, out: THREE.Vector3) => out.set(wallX + (u - 0.5) * 0.5 * T, Math.sin(Math.PI * u) * 0.56 * T + 0.03, foot.z + 0.15 + (u - 0.5) * 0.1);

  return {
    update(age) {
      const ms = (age * end) / (env.durationMs || end);
      root.visible = ms >= 0 && ms < end;
      if (!root.visible) return;
      reset();
      const sec = (ms - impact) / 1000;
      const fade = smooth(0, 80, ms) * (1 - smooth(end - 90, end - 10, ms));
      const rear = easeOut(smooth(release + 60, impact - 40, ms));
      team.forEach((f, k) => {
        if (k !== me) {
          arcs[k]!.set((u, o) => footLoop(f, RX, 0.58, u, 0.06, o), (u) => (0.032 + 0.01 * Math.sin(Math.PI * u)) * T, 1, fade * (1 - 0.25 * smooth(impact + 300, end - 200, ms)));
          return;
        }
        // The arc under the struck ally rears up into the wall, then is gone at the impact.
        arcs[k]!.set((u, o) => {
          footLoop(f, RX, 0.58, u, 0.06, o);
          return o.lerp(wall(u, a), rear);
        }, (u) => (0.05 + 0.02 * Math.sin(Math.PI * u)) * T, 1, ms < impact ? fade : 0);
      });
      // The snapped halves drop and lie, then fade.
      pieces.forEach((p, s) => {
        const fall = easeOut(clamp(sec / 0.32));
        p.set((u, o) => {
          wall(s ? 0.5 + u * 0.5 : 0.5 - u * 0.5, o);
          const out = s ? 1 : -1;
          o.x += out * fall * 0.2 * T * (0.3 + u);
          o.y = 0.03 + (o.y - 0.03) * (1 - fall * 0.92);
          return o;
        }, (u) => (0.05 + 0.015 * (1 - u)) * T, 1, ms >= impact ? fade * (1 - smooth(impact + 420, impact + 640, ms)) : 0);
      });
      // A faint streak of the blow from the foes' side toward the arch.
      for (let k = 0; k < 4; k++) {
        const u = clamp((ms - release - k * 30) / (impact - release - 20));
        if (u <= 0 || u >= 1) {
          streak.hide(k);
          continue;
        }
        a.set(foot.x + toward * (3.2 - 2.5 * u) * T, (0.55 + 0.05 * h(k, 0, 3)) * T, foot.z + 0.2);
        streak.put(k, a.x, a.y, a.z, 0.35 * T, 0.9, 0.75, 0.6, 0.28 * smooth(0, 0.2, u) * (1 - smooth(0.85, 1, u)));
        streak.look(k, F.soft, 0, 0.25);
        streak.stretch(k, -toward * 0.5 * T, 0, 0);
      }
      bounce(chips, 0, CK, 14, { sec, at: b.set(wallX, 0.4 * T, foot.z + 0.2), speed: 1.6 * T, up: 2.2 * T, size: 0.08 * T, color: WOOD, to: BARK, frame: F.shard, rest: 0.35, lean: toward * 0.6 });
      rubble(chips, 0, 0, dust, 0, 8, 15, sec, b.set(wallX, 0.1, foot.z + 0.15), 0.35);
      streak.flush();
      chips.flush();
      dust.flush();
    },
    dispose() {
      env.scene.remove(root);
      disposeTree(root);
    },
  };
};
