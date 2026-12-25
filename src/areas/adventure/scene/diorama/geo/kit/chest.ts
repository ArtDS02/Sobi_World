// The chest of the object kit (docs/agent-loop/forest-3d/design.md §F' 4): a wooden box with a rounded lid, two metal bands round
// the box and two over the lid, a lock plate in front. Two pieces: the body (standing at y = 0) and the lid, built round its hinge
// (the back top edge of the box) so opening it is one turn about x. Closed for the kit's tables; `CHEST_OPEN` is the open turn.
import * as THREE from 'three';
import { PALETTE } from '../palette';
import { between, finish, lin, mix, part, type Part, type Rng } from './shape';

/** The lid's turn when the chest is open (radians about x, the front lifts up and back). */
export const CHEST_OPEN = -1.9;

const W = 0.8;
const D = 0.55;
const BODY_H = 0.44;
const LID_H = 0.18;

export interface ChestParts {
  body: THREE.BufferGeometry;
  /** The lid in its hinge's space (the hinge line on the x axis). */
  lid: THREE.BufferGeometry;
  /** Where the hinge is in the body's space. */
  hinge: THREE.Vector3;
}

const wood = (tone: number) => (_p: THREE.Vector3, n: THREE.Vector3) => mix(lin(tone), lin(PALETTE.path[1]), Math.max(0, n.y) * 0.35);

/** The lid's half round along x (6 segments), standing on y = 0, `grow` larger every way (a band laid over it). */
function lidShape(grow: number, len: number): THREE.BufferGeometry {
  return new THREE.CylinderGeometry(D / 2 + grow, D / 2 + grow, len, 6, 1, false, 0, Math.PI)
    .rotateZ(Math.PI / 2)
    .scale(1, (LID_H + grow) / (D / 2 + grow), 1);
}

/** The chest's two pieces; the seed only shades the wood a little. */
export function chestParts(r: Rng): ChestParts {
  const metal = lin(PALETTE.rock[1]);
  const brass = lin(PALETTE.flower[2]);
  const tone = r() < 0.5 ? PALETTE.trunk[0] : PALETTE.trunk[1];
  const shade = between(r, 0.94, 1.04);
  // The box's top face reads as the dark inside when the lid is open (hidden under the lid when shut).
  const bodyParts: Part[] = [part(new THREE.BoxGeometry(W, BODY_H, D).translate(0, BODY_H / 2, 0), (p, n) => (n.y > 0.9 ? lin(PALETTE.trunk[2]).multiplyScalar(0.6) : wood(tone)(p, n).multiplyScalar(shade)), false)];
  for (const x of [-W * 0.3, W * 0.3]) bodyParts.push(part(new THREE.BoxGeometry(0.06, BODY_H + 0.01, D + 0.02).translate(x, BODY_H / 2, 0), metal, false));
  bodyParts.push(part(new THREE.BoxGeometry(0.13, 0.15, 0.03).translate(0, BODY_H - 0.1, D / 2 + 0.012), brass, false));
  const hinge = new THREE.Vector3(0, BODY_H, -D / 2);
  const lidParts: Part[] = [part(lidShape(0, W), (p, n) => wood(tone)(p, n).multiplyScalar(shade * 1.06), false)];
  // The lid's inside board, seen when it is open.
  lidParts.push(part(new THREE.BoxGeometry(W - 0.02, 0.03, D - 0.02).translate(0, 0.015, 0), lin(tone).multiplyScalar(0.8), false));
  for (const x of [-W * 0.3, W * 0.3]) lidParts.push(part(lidShape(0.012, 0.06).translate(x, 0, 0), metal, false));
  for (const p of lidParts) p.geo.translate(0, 0, D / 2);
  return { body: finish(bodyParts, { foot: 0.75 }), lid: finish(lidParts, { ground: false }), hinge };
}

/** The closed chest as one geometry (the kit's tables, budget and silhouette). */
export function chest(r: Rng): THREE.BufferGeometry {
  const c = chestParts(r);
  const lid = c.lid.clone().translate(c.hinge.x, c.hinge.y, c.hinge.z);
  const parts = [c.body, lid];
  const merged = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'color'] as const) {
    const arrays = parts.map((g) => g.getAttribute(k).array as Float32Array);
    const out = new Float32Array(arrays.reduce((n, a) => n + a.length, 0));
    let at = 0;
    for (const a of arrays) {
      out.set(a, at);
      at += a.length;
    }
    merged.setAttribute(k, new THREE.BufferAttribute(out, 3));
  }
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  return merged;
}
