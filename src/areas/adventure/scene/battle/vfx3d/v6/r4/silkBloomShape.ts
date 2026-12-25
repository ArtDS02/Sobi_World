// Shapes of v6_041 "Lụa Lửa Khai Hoa" (R4): the hanging flower is a cup of silk petals round a rolled silk heart, its axis tipped
// toward the camera so the eye looks into it. Petals rise from the rim and curl out at the tip, in two rings that overlap (the
// outer ring long and spread, the inner ring short and upright), the cup oval (wider side to side than front to back) so it fits
// above the foes' heads. The heart is one band rolled round a hollow middle (a rose of cloth), the inner turns standing higher.
// The flower is fitted to the frame through the stage's fixed camera. Pure functions of what they are given.
import * as THREE from 'three';

/** Tilt of the cup's axis from straight up toward the camera (radians). */
const TILT = 0.2;
/** Front-to-back reach of the cup as a share of its side-to-side reach. */
const DEEP = 0.55;

/** The stage's fixed camera (Stage3d: fov 10, 16:9, at (0, 23.7, 36.4) looking at the origin). */
const CAM = new THREE.PerspectiveCamera(10, 16 / 9, 1, 160);
CAM.position.set(0, 23.7, 36.4);
CAM.lookAt(0, 0, 0);
CAM.updateMatrixWorld();
CAM.updateProjectionMatrix();
const P = new THREE.Vector3();
export const ndc = (p: THREE.Vector3) => P.copy(p).project(CAM);

export interface Cup {
  /** Bottom of the heart (world), and the cup's axes: `ex` side, `ez` front (toward the camera), `ay` the tipped axis. */
  hub: THREE.Vector3;
  ex: THREE.Vector3;
  ez: THREE.Vector3;
  ay: THREE.Vector3;
  /** World size of one local unit (= the side reach of a full petal). */
  s: number;
}
/** World point of the local point (a side, b front, c up the axis). */
export function world(cup: Cup, a: number, b: number, c: number, out: THREE.Vector3) {
  return out.copy(cup.hub).addScaledVector(cup.ex, a * cup.s).addScaledVector(cup.ez, b * cup.s).addScaledVector(cup.ay, c * cup.s);
}

export interface Petal {
  /** Angle round the axis (0 = side toward +x, π/2 = front), root radius, length, rise angle at the root and curl along it. */
  th: number;
  root: number;
  len: number;
  rise: number;
  curl: number;
  /** Half width at the widest. */
  wide: number;
}
/** Reach of the oval cup at angle `th` (1 to the sides, DEEP to front and back). */
const reach = (th: number) => DEEP / Math.sqrt((DEEP * Math.cos(th)) ** 2 + Math.sin(th) ** 2);
/**
 * Local point of a petal's middle line at `u` (0 root, 1 tip) and its across direction: grown `g` (0..1), opened by `flare` (the
 * rise lowered, radians), `lift` raising the tip (burning away). The line's slope runs from `rise` down by `curl` toward the tip.
 */
export function petalLocal(p: Petal, g: number, flare: number, lift: number, u: number, c: THREE.Vector3, side: THREE.Vector3) {
  const r0 = p.rise - flare;
  const k = p.curl - lift;
  const run = Math.abs(k) < 1e-3 ? Math.cos(r0) * u : (Math.sin(r0) - Math.sin(r0 - k * u)) / k;
  const up = Math.abs(k) < 1e-3 ? Math.sin(r0) * u : (Math.cos(r0 - k * u) - Math.cos(r0)) / k;
  const f = reach(p.th);
  const L = p.len * g;
  const r = p.root + L * f * run;
  c.set(Math.cos(p.th) * r, Math.sin(p.th) * r, L * (0.45 + 0.55 * f) * up);
  side.set(-Math.sin(p.th), Math.cos(p.th), 0);
  return c;
}
/** Half width of a petal along it: narrow at the root, fullest past the middle, a rounded point at the tip. */
export const petalWidth = (u: number) => Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * u ** 0.8)) ** 0.6;

export interface Coil {
  /** Outer and inner radius, band half height, turns, spin (radians), how much the inner turns stand higher. */
  outer: number;
  inner: number;
  band: number;
  turns: number;
  spin: number;
  rise: number;
  /** Turns the band twists about its own length (each half turn shows the other face), and where the twist starts (radians). */
  twist: number;
  phase: number;
}
/**
 * Local point of the rolled heart's band at `u` (0 outer end, 1 inner end) and its across direction: between up the axis and out
 * from it, turned about the band's own length by the twist, so its two faces take turns toward the eye along the roll.
 */
export function coilLocal(k: Coil, u: number, c: THREE.Vector3, side: THREE.Vector3) {
  const a = k.spin - u * k.turns * Math.PI * 2;
  const r = k.outer + (k.inner - k.outer) * u;
  c.set(Math.cos(a) * r, Math.sin(a) * r * DEEP * 1.25, k.band + k.rise * u);
  const tw = k.phase + u * k.twist * Math.PI * 2;
  const up = Math.cos(tw);
  const out = Math.sin(tw);
  side.set(Math.cos(a) * (out + 0.35 * up), Math.sin(a) * (out + 0.35 * up), up);
  return c;
}

/** Quadratic Bézier from `a` through the pull of `c` to `b`. */
export function arc(a: THREE.Vector3, c: THREE.Vector3, b: THREE.Vector3, t: number, out: THREE.Vector3) {
  const s = 1 - t;
  return out.set(s * s * a.x + 2 * s * t * c.x + t * t * b.x, s * s * a.y + 2 * s * t * c.y + t * t * b.y, s * s * a.z + 2 * s * t * c.z + t * t * b.z);
}

export interface FitOpts {
  /** Local points the flower may reach (full bloom, the charge coil), sampled. */
  pts: readonly THREE.Vector3[];
  /** Target full width (NDC, 2 = the frame), the highest NDC y it may reach, and the foes' standing points and height. */
  width: number;
  top: number;
  foes: readonly THREE.Vector3[];
  /** Every other unit on the field (the caster's side): the flower stays clear of them too. */
  others: readonly THREE.Vector3[];
  tall: number;
  /** +1 when the foes stand right of the caster. */
  dir: number;
}
/**
 * Hangs the cup behind the foes' row: as wide as asked, its top under `top`, inside the frame's sides, and clear of every foe's
 * body on screen (where it would cover one it slides toward the caster, over the empty field, and only then shrinks).
 */
export function fitCup(o: FitOpts): Cup {
  const z = Math.min(...o.foes.map((f) => f.z)) - 0.9;
  const ay = new THREE.Vector3(0, Math.cos(TILT), Math.sin(TILT));
  const ez = new THREE.Vector3(0, -Math.sin(TILT), Math.cos(TILT));
  const cup: Cup = { hub: new THREE.Vector3(), ex: new THREE.Vector3(1, 0, 0), ez, ay, s: 1 };
  const mid = o.foes.reduce((s, f) => s + f.x, 0) / o.foes.length;
  let hx = ndc(P.set(mid, 0, z)).x * 0.8;
  let hy = 0.2;
  const unit = 0.04;
  const q = new THREE.Vector3();
  const place = () => {
    const a = new THREE.Vector3(hx, hy, 0.5).unproject(CAM).sub(CAM.position).normalize();
    cup.hub.copy(CAM.position).addScaledVector(a, (z - CAM.position.z) / a.z);
  };
  const box = () => {
    const b = { l: 9, r: -9, t: -9 };
    for (const p of o.pts) {
      const n = ndc(world(cup, p.x, p.y, p.z, q));
      b.l = Math.min(b.l, n.x);
      b.r = Math.max(b.r, n.x);
      b.t = Math.max(b.t, n.y);
    }
    return b;
  };
  place();
  const w0 = box();
  cup.s = o.width / Math.max(0.01, w0.r - w0.l);
  const bodies = [...o.foes, ...o.others].map((f) => {
    const l = ndc(P.set(f.x - 0.5 * o.tall, o.tall, f.z)).x;
    const r = ndc(P.set(f.x + 0.5 * o.tall, o.tall, f.z)).x;
    return { l, r, head: ndc(P.set(f.x, o.tall * 0.95, f.z)).y + 0.02 };
  });
  for (let it = 0; it < 80; it++) {
    place();
    const b = box();
    hy += Math.min(o.top - b.t, 0.5);
    if (b.l < -0.9) hx += -0.9 - b.l;
    if (b.r > 0.9) hx -= b.r - 0.9;
    place();
    let hit = false;
    for (const p of o.pts) {
      const n = ndc(world(cup, p.x, p.y, p.z, q));
      if (bodies.some((f) => n.x > f.l && n.x < f.r && n.y < f.head)) {
        hit = true;
        break;
      }
    }
    if (!hit && Math.abs(o.top - box().t) < 0.01) break;
    if (!hit) continue;
    const roomBack = o.dir > 0 ? box().l + 0.9 : 0.9 - box().r;
    if (roomBack > unit && Math.abs(hx - ndc(P.set(mid, 0, z)).x) < 0.75) hx -= o.dir * unit;
    else cup.s *= 0.97;
  }
  place();
  return cup;
}
