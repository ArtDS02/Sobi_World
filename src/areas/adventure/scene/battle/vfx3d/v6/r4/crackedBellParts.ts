// Pieces of v6_120 "Đại Hồng Chung Rạn Vỡ" (R4) that are not in the shared part kits: a turned bronze bell (a lathe of a real bell's
// profile with raised bands, a sound bow and a crown loop, painted with steelParts.metal and cut off at the ground so it can rise out
// of the floor), the two stakes that pin its cracks (a steel stake with a block head for blows, a blue one with a ball head for
// spells), the crack paths on its face, and the rewind guard every pure-of-age effect with particles needs.
import * as THREE from 'three';
import { h, type Rgb } from '../../fxKit';
import { BRONZE, STEEL, metal } from '../../steelParts';

/** Old bronze: darker and browner than the kit's polished tone, so the highlight reads as metal rather than plastic. */
export const AGED: Rgb = [BRONZE[0] * 0.72, BRONZE[1] * 0.7, BRONZE[2] * 0.68];

/** A bell's outline, radius against height (both shares of the bell's height): flared lip, waist, shoulder, a round crown. */
const PROFILE: readonly (readonly [number, number])[] = [
  [0.5, 0], [0.515, 0.025], [0.5, 0.06], [0.455, 0.12], [0.4, 0.22], [0.36, 0.36], [0.34, 0.52], [0.335, 0.68], [0.325, 0.79], [0.29, 0.87], [0.2, 0.935], [0.1, 0.965], [0.001, 0.975],
];
/** The bell's radius at height share `y` (0 lip … 0.975 crown), as a share of its height. */
export function bellRadius(y: number): number {
  for (let i = 1; i < PROFILE.length; i++) {
    const [r1, y1] = PROFILE[i]!;
    const [r0, y0] = PROFILE[i - 1]!;
    if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / Math.max(1e-6, y1 - y0);
  }
  return 0;
}

/** Discards what lies below the ground (y < 0 in the world), so a mesh can rise out of the floor instead of sliding in. */
export function groundClip(mat: THREE.ShaderMaterial) {
  mat.vertexShader = mat.vertexShader.replace('void main(){', 'varying float vWy; void main(){ vWy=(modelMatrix*vec4(position,1.)).y;');
  mat.fragmentShader = mat.fragmentShader.replace('void main(){', 'varying float vWy;\nvoid main(){\n  if(vWy<0.) discard;');
}

export interface Bell {
  g: THREE.Group;
  H: number;
  set(fade: number, flash: number, sweep: number): void;
  /** Local point on the bell's face at turn `th` (0 faces the camera) and height share `y`, a little proud of the surface. */
  surf(th: number, y: number, out: THREE.Vector3, lift?: number): THREE.Vector3;
}
/** A bronze bell `H` tall standing on its lip at the group's origin, facing +z (`tone`: a duller bronze for a hoarse bell). */
export function bronzeBell(H: number, tone: Rgb = AGED): Bell {
  const m = metal(tone);
  groundClip(m.mat);
  const g = new THREE.Group();
  const curve = new THREE.SplineCurve(PROFILE.map(([r, y]) => new THREE.Vector2(r * H, y * H)));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(curve.getPoints(44), 56), m.mat));
  // Raised bands: the sound bow at the lip, one at the waist, one under the shoulder; then the crown loop, crossed.
  for (const [y, tube] of [[0.035, 0.028], [0.6, 0.016], [0.8, 0.018]] as const) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(bellRadius(y) * H + tube * H * 0.4, tube * H, 8, 56), m.mat);
    band.rotation.x = Math.PI / 2;
    band.position.y = y * H;
    g.add(band);
  }
  for (const turn of [0, Math.PI / 2]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.085 * H, 0.026 * H, 8, 24), m.mat);
    loop.position.y = 1.03 * H;
    loop.rotation.y = turn;
    g.add(loop);
  }
  return {
    g,
    H,
    set(fade, flash, sweep) {
      m.set(fade, flash, sweep);
      g.visible = fade > 0.01;
    },
    surf(th, y, out, lift = 1.015) {
      const r = bellRadius(y) * H * lift;
      return out.set(Math.sin(th) * r, y * H, Math.cos(th) * r);
    },
  };
}

/** A crack on the bell's face: `[turn, height share]` points from the lip upward (or from `y0` for a late branch). */
export function crackPath(th0: number, y0: number, y1: number, seed: number, steps = 9): [number, number][] {
  const out: [number, number][] = [];
  let th = th0;
  for (let k = 0; k <= steps; k++) {
    out.push([th, y0 + ((y1 - y0) * k) / steps]);
    th += (h(k, 0, seed) - 0.5) * 0.2;
  }
  return out;
}

export interface Stake {
  g: THREE.Group;
  /** Distance of its head from its origin (where it goes into the bell's face), along +y. */
  head: number;
  set(fade: number, flash: number): void;
}
/**
 * A long stake along +y driven in at its origin (its point buried below it, inside the bell): a steel shaft with a dark socket collar
 * where it bites, and `box` a block head (blows) turned to show three faces, else a blue ball head (spells) on a dark neck.
 */
export function stake(box: boolean, H: number): Stake {
  const tone: Rgb = box ? STEEL : [0.42, 0.55, 1.1];
  const m = metal(tone);
  const dark = metal([tone[0] * 0.38, tone[1] * 0.38, tone[2] * 0.42]);
  groundClip(m.mat);
  groundClip(dark.mat);
  const mats: ReturnType<typeof metal>[] = [];
  const g = new THREE.Group();
  const head = 0.44 * H;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * H, 0.022 * H, 0.72 * H, 10), m.mat);
  shaft.position.y = 0.08 * H;
  g.add(shaft);
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.058 * H, 0.07 * H, 0.05 * H, 14), dark.mat);
  socket.position.y = 0.015 * H;
  g.add(socket);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * H, 0.036 * H, 0.06 * H, 12), dark.mat);
  neck.position.y = head - (box ? 0.085 : 0.1) * H;
  g.add(neck);
  if (box) {
    // A forged block: bevelled edges catch the light, darker steel on the faces turned away, two dark grain bands round it.
    const block = metal([STEEL[0] * 0.72, STEEL[1] * 0.74, STEEL[2] * 0.8]);
    groundClip(block.mat);
    mats.push(block);
    const side = 0.15 * H;
    const shape = new THREE.Shape();
    shape.moveTo(-side / 2, -side / 2);
    shape.lineTo(side / 2, -side / 2);
    shape.lineTo(side / 2, side / 2);
    shape.lineTo(-side / 2, side / 2);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.09 * H, bevelEnabled: true, bevelSize: 0.028 * H, bevelThickness: 0.028 * H, bevelSegments: 3 });
    geo.center();
    geo.rotateX(-Math.PI / 2);
    const cap = new THREE.Group();
    cap.add(new THREE.Mesh(geo, block.mat));
    for (const y of [-0.03, 0.03]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(side + 0.064 * H, 0.012 * H, side + 0.064 * H), dark.mat);
      band.position.y = y * H;
      cap.add(band);
    }
    cap.position.y = head;
    cap.rotation.set(0.35, 0.62, 0.12);
    g.add(cap);
  } else {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11 * H, 24, 16), m.mat);
    ball.position.y = head;
    g.add(ball);
  }
  return {
    g,
    head,
    set(fade, flash) {
      m.set(fade, flash, -9);
      dark.set(fade, 0.5 * flash, -9);
      for (const x of mats) x.set(fade, 0.7 * flash, -9);
      g.visible = fade > 0.01;
    },
  };
}

/**
 * Keeps an effect a pure function of its age: the particle and line buffers under `root` are put back to how they were built before
 * every frame, so a hidden particle never keeps a position from an earlier frame (rewinding gives the very same picture).
 */
export function rewindGuard(root: THREE.Object3D): () => void {
  const saved: [THREE.InstancedBufferAttribute, Float32Array][] = [];
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !(o.geometry instanceof THREE.InstancedBufferGeometry)) return;
    for (const a of Object.values(o.geometry.attributes)) {
      if (a instanceof THREE.InstancedBufferAttribute && a.array instanceof Float32Array) saved.push([a, a.array.slice()]);
    }
  });
  return () => {
    for (const [a, copy] of saved) a.array.set(copy);
  };
}
