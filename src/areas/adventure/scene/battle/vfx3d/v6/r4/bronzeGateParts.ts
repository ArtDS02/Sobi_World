// Pieces of v6_045 "Thành Đồng Bất Diệt" (R4) that are not in the shared part kits: the pointed arch the bronze plates are laid
// along (two arcs of a circle meeting at a point over an ally's head), one plate of it as a length of the forged bronze bar
// (bronzeGateMetal.bar) bent along its share of the arch, the coil the plates wait in (one continuous strip of bronze standing on
// edge, wound in a loose spiral and gently twisted, that opens out as it unrolls), a stone pillar (three faceted boulders stacked,
// turned by a seed) and the pose helpers for a plate in flight. Pure functions of the values they are given.
import * as THREE from 'three';
import { h } from '../../fxKit';
import { boulder } from '../../stoneParts';
import type { Bar, Frame } from './bronzeGateMetal';

/** The gates lean back a little so their face turns toward the camera (it looks down at the stage). */
export const TILT = -0.42;
export const FRAME_Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(TILT, 0, 0));

/** A pointed arch in a gate's plane: springing points at (±halfW, spring), the point at (0, apex). */
export interface Arch {
  halfW: number;
  spring: number;
  apex: number;
}
/** The point at `s` 0..1 along the arch (0 left springing, 0.5 apex, 1 right springing), gate-local x / y. */
export function archPoint(a: Arch, s: number, out: THREE.Vector2): THREE.Vector2 {
  const side = s < 0.5 ? -1 : 1;
  const u = s < 0.5 ? s * 2 : (1 - s) * 2;
  const H = Math.max(1e-3, a.apex - a.spring);
  const c = (H * H - a.halfW * a.halfW) / (2 * a.halfW);
  const R = c + a.halfW;
  const end = Math.atan2(H, -c);
  const th = Math.PI + (end - Math.PI) * u;
  return out.set(-side * (c + R * Math.cos(th)), a.spring + R * Math.sin(th));
}
/** World position of gate-local (x, y) for a gate standing at `at` (it leans back by TILT). */
export function gatePoint(at: THREE.Vector3, x: number, y: number, out: THREE.Vector3): THREE.Vector3 {
  return out.set(at.x + x, at.y + y * Math.cos(TILT), at.z + y * Math.sin(TILT));
}

/** The arch share of plate `j` of `2 × per` (bottom-left, bottom-right, then up both sides; the last two close the point). */
export function plateSpan(j: number, per: number): [number, number] {
  const k = j >> 1;
  const u0 = k / per / 2;
  const u1 = (k + 1) / per / 2;
  return j & 1 ? [1 - u1, 1 - u0] : [u0, u1];
}

const A2 = new THREE.Vector2();
const B2 = new THREE.Vector2();
const C2 = new THREE.Vector2();
/**
 * Bends bar `b` (of `S` stations) along arch `a` from share `s0` to `s1`, `band` across and `thick` deep, in gate-local units round
 * the plate's middle: `mid` gets that middle (gate-local), `chord` the unit line from its start to its end (the axis it turns on).
 */
export function bendPlate(b: Bar, S: number, a: Arch, s0: number, s1: number, band: number, thick: number, mid: THREE.Vector2, chord: THREE.Vector3) {
  archPoint(a, (s0 + s1) / 2, mid);
  archPoint(a, s0, A2);
  archPoint(a, s1, B2);
  chord.set(B2.x - A2.x, B2.y - A2.y, 0).normalize();
  const mx = mid.x;
  const my = mid.y;
  b.bend(
    (k, f) => {
      const s = s0 + ((s1 - s0) * k) / (S - 1);
      archPoint(a, Math.min(1, s + 0.004), B2);
      archPoint(a, Math.max(0, s - 0.004), C2);
      archPoint(a, s, A2);
      const l = Math.hypot(B2.x - C2.x, B2.y - C2.y) || 1;
      f.p.set(A2.x - mx, A2.y - my, 0);
      // Across the bar = outward from the arch, so its upper bevel catches the sky over the point.
      f.a.set(-(B2.y - C2.y) / l, (B2.x - C2.x) / l, 0);
      f.d.set(0, 0, 1);
    },
    band,
    thick,
    (k) => s0 + ((s1 - s0) * k) / (S - 1),
  );
}

/** Turns of the coil. */
const TURNS = 2.6;
/**
 * Station at share `u` along the coil strip (0 its inner end), standing on edge on the ground at the coil's own origin: `r0`/`r1`
 * inner / outer radius, `band` its height; `loose` 0..1 opens the outer turns and twists the free end.
 */
export function coilFrame(u: number, loose: number, r0: number, r1: number, band: number, out: Frame): Frame {
  const th = u * TURNS * Math.PI * 2;
  const r = (r0 + (r1 - r0) * u) * (1 + 0.5 * loose * u * u);
  const c = Math.cos(th);
  const s = Math.sin(th);
  out.p.set(r * c, band * (0.5 + 0.25 * loose * u * u * u), r * s * 0.85);
  // A slow twist along the strip; once loose, the free end turns over more.
  const tw = 0.3 * Math.sin(th * 0.5) + 1.1 * loose * u * u;
  const ct = Math.cos(tw);
  const st = Math.sin(tw);
  out.a.set(st * c, ct, st * s);
  out.d.set(ct * c, -st, ct * s);
  return out;
}
/** Lays bar `b` (of `S` stations) as the coil. */
export function bendCoil(b: Bar, S: number, loose: number, r0: number, r1: number, band: number, thick: number) {
  b.bend((k, f) => coilFrame(k / (S - 1), loose, r0, r1, band, f), band, thick, (k) => k / (S - 1));
}

export interface Pose {
  pos: THREE.Vector3;
  q: THREE.Quaternion;
  scale: number;
}
export const pose = (): Pose => ({ pos: new THREE.Vector3(), q: new THREE.Quaternion(), scale: 1 });
const Q = new THREE.Quaternion();
const SPIN = new THREE.Quaternion();
/** A plate thrown from pose `a` to pose `b`, share `k` of the way, on an arc `arc` high, turning once over round `axis`. */
export function flight(a: Pose, b: Pose, k: number, arc: number, axis: THREE.Vector3, out: Pose): Pose {
  const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
  out.pos.lerpVectors(a.pos, b.pos, e);
  out.pos.y += Math.sin(Math.PI * e) * arc;
  Q.copy(a.q).slerp(b.q, e);
  SPIN.setFromAxisAngle(axis, (1 - e) * Math.PI * 2);
  out.q.copy(Q).multiply(SPIN);
  out.scale = a.scale + (b.scale - a.scale) * e;
  return out;
}
/** Puts object `m` at pose `p`. */
export function place(m: THREE.Object3D, p: Pose) {
  m.position.copy(p.pos);
  m.quaternion.copy(p.q);
  m.scale.setScalar(Math.max(1e-3, p.scale));
}

/** A stone pillar of height 1 standing on the origin: a broad base stone, a long middle stone and a cap, each turned by the seed. */
export function pillar(mat: THREE.Material, seed: number): THREE.Group {
  const g = new THREE.Group();
  const stones: [number, number, number, number][] = [
    [0.15, 0.16, 0.14, 0.15],
    [0.11, 0.27, 0.11, 0.47],
    [0.13, 0.12, 0.12, 0.85],
  ];
  stones.forEach(([sx, sy, sz, y], k) => {
    const m = new THREE.Mesh(boulder(seed * 7 + k, 1), mat);
    m.scale.set(sx, sy, sz);
    m.position.set((h(k, 0, seed) - 0.5) * 0.04, y, 0);
    m.rotation.set((h(k, 1, seed) - 0.5) * 0.5, h(k, 2, seed) * 6.28, (h(k, 3, seed) - 0.5) * 0.3);
    g.add(m);
  });
  return g;
}
