// More pieces of v6_120 "Đại Hồng Chung Rạn Vỡ" (R4): where the bell stands so it never covers a unit (the 3D layer is always drawn
// over the sprites), the thick steel hoop of force thrown from its mouth onto each foe, and the bronze chunks it breaks into.
import * as THREE from 'three';
import { clamp, easeOut, smooth } from '../../effectParts';
import { h, type Rgb } from '../../fxKit';
import { metal } from '../../steelParts';
import { boulder } from '../../stoneParts';
import { bellRadius, groundClip } from './crackedBellParts';

/** Mirrors Stage3d's fixed camera (stage3d.ts), only to measure where things fall on screen; it never renders. */
const CAM = new THREE.PerspectiveCamera(10, 16 / 9, 1, 160);
CAM.position.set(0, 23.7, 36.4);
CAM.lookAt(0, 0, 0);
CAM.updateMatrixWorld(true);
const V = new THREE.Vector3();
const ndc = (x: number, y: number, z: number) => V.set(x, y, z).project(CAM);

const meanX = (l: readonly THREE.Vector3[]) => l.reduce((s, p) => s + p.x, 0) / l.length;

/**
 * Where the bell of height about `1.15 * T` stands and how tall it is: just past the foes' row on the caster's side (toward the middle of
 * the field), pushed back until its lip sits above the head of every unit it shares screen columns with, and shrunk if its crown would
 * leave the top of the frame.
 */
export function placeBell(foes: readonly THREE.Vector3[], units: readonly THREE.Vector3[], friends: readonly THREE.Vector3[], T: number) {
  const mid = meanX(foes);
  const dir = Math.sign(meanX(friends) - mid) || 1;
  const xs = foes.map((p) => p.x);
  const edge = dir > 0 ? Math.max(...xs) : Math.min(...xs);
  const back = Math.min(...foes.map((p) => p.z));
  const boxes = units.map((u) => {
    const foot = ndc(u.x, 0, u.z).clone();
    const head = ndc(u.x, 0.92 * T, u.z).y;
    const half = 0.48 * (head - foot.y) * (9 / 16);
    return { l: foot.x - half, r: foot.x + half, head };
  });
  let H = 1.15 * T;
  const home = new THREE.Vector3();
  for (let tries = 0; tries < 14; tries++) {
    const R = 0.56 * H;
    const x = edge + dir * 0.35 * R;
    let z = back - 0.5 * T;
    const clear = () => {
      const l = ndc(x - 1.15 * R, 0, z).x;
      const r = ndc(x + 1.15 * R, 0, z).x;
      const lip = ndc(x, 0, z + R).y;
      return boxes.every((b) => b.r < l || b.l > r || lip > b.head + 0.05);
    };
    for (let s = 0; s < 80 && !clear(); s++) z -= 0.08 * T;
    home.set(x, 0, z);
    if (ndc(x, 1.12 * H, z).y <= 0.9) break;
    H *= 0.93;
  }
  return { home, H, dir };
}

/** Where a hoop thrown from `from` to `to` with an arc `arc` high is at share `k` of its flight. */
export function hoopPath(from: THREE.Vector3, to: THREE.Vector3, k: number, arc: number, out: THREE.Vector3): THREE.Vector3 {
  out.lerpVectors(from, to, k);
  out.y = from.y + (to.y + 0.05 - from.y) * k + Math.sin(Math.PI * k) * arc;
  return out;
}

export interface Hoop {
  /**
   * `fly` 0..1 while it is thrown from `from` (the bell's mouth) to `to` (the foe's feet), then `hit` ms after it lands; `r` its
   * radius round the feet, `fade` 0..1, `flash` the landing's bright.
   */
  set(from: THREE.Vector3, to: THREE.Vector3, fly: number, hit: number, r: number, arc: number, fade: number, flash: number): void;
}
const UP = new THREE.Vector3(0, 1, 0);
const VEL = new THREE.Vector3();
const SIDE = new THREE.Vector3();
const NRM = new THREE.Vector3();
const Z = new THREE.Vector3(0, 0, 1);
const P2 = new THREE.Vector3();
/** A thick steel hoop (a torus painted with the steel kit's metal); `thin` for the hoarse `_plus` toll (half the thickness). */
export function hoop(root: THREE.Object3D, paint: { mat: THREE.ShaderMaterial; set(f: number, fl?: number, s?: number): void }, thin: boolean): Hoop {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, thin ? 0.11 : 0.22, 12, 56), paint.mat);
  root.add(m);
  return {
    set(from, to, fly, hit, r, arc, fade, flash) {
      if (fade <= 0.01) {
        m.visible = false;
        paint.set(0);
        return;
      }
      m.visible = true;
      if (hit < 0) {
        // In flight like a thrown discus: its plane holds the line it travels along, turning flat as it falls onto the feet.
        const k = clamp(fly);
        hoopPath(from, to, k, arc, m.position);
        VEL.subVectors(hoopPath(from, to, Math.min(1, k + 0.02), arc, P2), m.position).normalize();
        SIDE.crossVectors(VEL, UP);
        if (SIDE.lengthSq() < 1e-6) SIDE.set(1, 0, 0);
        NRM.crossVectors(SIDE.normalize(), VEL).normalize().lerp(UP, smooth(0.55, 1, k)).normalize();
        m.quaternion.setFromUnitVectors(Z, NRM);
        m.scale.setScalar(r * (0.5 + 0.5 * easeOut(k)));
      } else {
        // Landed: slammed flat round the feet, it widens out over the ground and is gone.
        m.position.set(to.x, 0.06 + 0.05 * Math.exp(-hit / 40), to.z);
        m.quaternion.setFromUnitVectors(Z, UP);
        m.scale.setScalar(r * (1 + 0.6 * easeOut(clamp(hit / 160))));
      }
      paint.set(fade, flash, -1 + (hit / 160) * 3);
    },
  };
}

export interface Shards {
  /** `sec` since the bell broke (negative: whole, hidden); `fade` 0..1. */
  set(sec: number, fade: number): void;
}
/**
 * The bell breaking: `n` small uneven bronze chunks (flattened lumps, so they have a thickness) torn off its face, thrown out
 * unevenly (more of them to the `dir` side), tumbling and falling, then lying where they land.
 */
export function bellShards(root: THREE.Object3D, home: THREE.Vector3, H: number, tone: Rgb, n: number, dir: number): Shards {
  const paint = metal(tone);
  groundClip(paint.mat);
  const sc = H / 2.6;
  const G = 13 * sc;
  const list = Array.from({ length: n }, (_, k) => {
    const mesh = new THREE.Mesh(boulder(40 + k, 0), paint.mat);
    const size = H * (0.035 + 0.075 * h(k, 0, 5) ** 1.6);
    const thick = 0.25 + 0.2 * h(k, 1, 5);
    const a = (h(k, 2, 5) - 0.5) * 2.6 + (h(k, 3, 5) < 0.3 ? Math.PI : 0);
    const y = 0.08 + 0.85 * h(k, 4, 5);
    const r = bellRadius(y) * H;
    const at = new THREE.Vector3(home.x + Math.sin(a) * r, y * H, home.z + Math.cos(a) * r);
    const out = (1.2 + 2.6 * h(k, 5, 5)) * sc;
    const vx = Math.sin(a) * out + dir * (0.4 + 1.2 * h(k, 6, 5)) * sc;
    const vz = Math.cos(a) * out * 0.6;
    const vy = (0.6 + 2.6 * h(k, 7, 5)) * sc;
    const rest = size * thick;
    const land = (vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, at.y - rest))) / G;
    const spin = new THREE.Vector3(h(k, 8, 5) - 0.5, h(k, 9, 5) - 0.5, h(k, 10, 5) - 0.5).multiplyScalar(22);
    mesh.scale.set(size, size * thick, size * (0.6 + 0.5 * h(k, 11, 5)));
    mesh.visible = false;
    root.add(mesh);
    return { mesh, at, vx, vy, vz, land, spin, rest, lag: 0.05 * h(k, 12, 5) };
  });
  return {
    set(sec, fade) {
      paint.set(fade, 0.6 * Math.exp(-Math.max(0, sec) / 0.1), -1 + sec * 4);
      for (const p of list) {
        const t = sec - p.lag;
        p.mesh.visible = t > 0 && fade > 0.01;
        if (!p.mesh.visible) continue;
        const tt = Math.min(t, p.land);
        // Tumbling while it falls; on the ground it lies still (a share of its spin kept so it rests at a slant).
        p.mesh.position.set(p.at.x + p.vx * tt, Math.max(p.rest, p.at.y + p.vy * tt - 0.5 * G * tt * tt), p.at.z + p.vz * tt);
        p.mesh.rotation.set(p.spin.x * tt, p.spin.y * tt, p.spin.z * tt);
      }
    },
  };
}
