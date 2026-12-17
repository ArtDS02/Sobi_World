// The dawn of v6_037 "Đảo Đón Bình Minh" (R4), drawn with glowParts.halo and soft quads: a sun that rises behind the isle's peak (a
// painted orange face inside a wide warm sky glow and a turning halo), broad warm shafts of sunlight slanting down from it onto the
// court (each a few long soft quads stretched along the shaft, widening toward the ground, never a thin white line), and the warm
// light those shafts leave on the ground, swept from the isle's foot toward the team. Every piece is posed from the caller's numbers;
// nothing keeps a clock. The sun's x / z never change (only its y and size).
import * as THREE from 'three';
import { F } from '../../atlas';
import type { Rgb } from '../../fxKit';
import { halo } from '../../glowParts';
import { quads } from '../../quads';

const SKY: Rgb = [1.35, 0.68, 0.26];
const CORE: Rgb = [1, 0.62, 0.24];
const SHAFT: Rgb = [0.85, 0.55, 0.2];
const WASH: Rgb = [0.85, 0.55, 0.2];
/** Segments per shaft (each a stretched soft quad). */
const SEG = 3;

export interface Shaft {
  /** Where it lands (world), its half width at the sun and at the ground. */
  to: THREE.Vector3;
  w0: number;
  w1: number;
  /** 0..1: how far it has reached from the sun (it draws back up toward the sun when `head` falls). */
  head: number;
  fade: number;
}

export function dawnLight(root: THREE.Object3D, shafts: number, washes: number) {
  const sky = quads(root, 3, true, F.soft);
  sky.mesh.renderOrder = -4;
  const sun = halo(root, [1.25, 0.72, 0.28], 1, 0);
  sun.mesh.renderOrder = -3;
  const face = quads(root, 1, false, F.soft);
  face.mesh.renderOrder = -3;
  const beam = quads(root, shafts * SEG, true, F.soft);
  const wash = quads(root, washes, true, F.soft);
  wash.mesh.renderOrder = 1;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  return {
    /** The sun at `at` (x / z fixed) with halo ring radius `radius`, `fade` 0..1. */
    sun(at: THREE.Vector3, radius: number, fade: number, sec: number) {
      sun.mesh.position.copy(at);
      sun.mesh.scale.setScalar((radius * 2) / 0.9);
      sun.set(sec * 0.5, 0.8 * fade);
      sky.put(0, at.x, at.y, at.z - 0.2, radius * 3.2, SKY[0], SKY[1], SKY[2], 0.32 * fade);
      sky.look(0, F.soft);
      sky.put(1, at.x, at.y, at.z - 0.15, radius * 1.7, 1.5, 0.95, 0.4, 0.5 * fade);
      sky.look(1, F.soft);
      // A warm band along the horizon either side of the sun: the dawn sky, wide and low.
      sky.put(2, at.x, at.y - radius * 0.25, at.z - 0.25, radius * 4.2, SKY[0], SKY[1] * 0.95, SKY[2], 0.22 * fade);
      sky.look(2, F.soft, 0, 0.32);
      sky.flush();
      face.put(0, at.x, at.y, at.z - 0.1, radius * 0.62, CORE[0], CORE[1], CORE[2], 0.95 * fade);
      face.look(0, F.soft);
      face.flush();
    },
    /** Shaft `i` from `from` (the sun) to `s.to`. */
    shaft(i: number, from: THREE.Vector3, s: Shaft, sec: number) {
      for (let k = 0; k < SEG; k++) {
        const j = i * SEG + k;
        const u0 = k / SEG;
        const u1 = Math.min(s.head, (k + 1.25) / SEG);
        if (s.fade <= 0.01 || u1 <= u0 + 0.02) {
          beam.hide(j);
          continue;
        }
        a.copy(from).lerp(s.to, u0);
        b.copy(from).lerp(s.to, u1);
        const w = s.w0 + (s.w1 - s.w0) * ((u0 + u1) / 2);
        const len = a.distanceTo(b);
        const k2 = Math.max(0, 1 - (w * 2) / Math.max(1e-3, len));
        beam.put(j, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, w * 2, SHAFT[0], SHAFT[1] - 0.06 * k, SHAFT[2], 0.25 * s.fade * (0.85 + 0.15 * Math.sin(sec * 4 + i * 1.7 + k)));
        beam.look(j, F.soft, 0, 1);
        beam.stretch(j, (b.x - a.x) * k2, (b.y - a.y) * k2, (b.z - a.z) * k2);
      }
    },
    /** A pool of warm light lying on the ground at `at` (flattened), `size` across. */
    wash(i: number, at: THREE.Vector3, size: number, alpha: number) {
      if (alpha <= 0.005) {
        wash.hide(i);
        return;
      }
      wash.put(i, at.x, 0.05, at.z, size, WASH[0], WASH[1], WASH[2], alpha);
      wash.look(i, F.soft, 0, 0.36);
    },
    flush() {
      beam.flush();
      wash.flush();
    },
  };
}
