// The small things of the object kit (docs/agent-loop/forest-3d/design.md §B U2):
// - mushroom: a 6-sided stem under a domed cap (8 × 3) with light dots on it and dark gills below;
// - grass: a tuft of 4 blades, each 3 segments curving out from one root;
// - flower: a thin stem, two leaves and 5 cupped petals round a round heart, in one of three palette colours;
// - lily: a round pad of 14 segments with the notch cut out of it, domed a little so the light runs over it.
// No ink shell on any of them (light on the frame, and the blades / petals are single leaves).
import * as THREE from 'three';
import { PALETTE } from '../palette';
import { between, fitTo, finish, lerp, lin, meshOf, mix, part, type Part, type Rng } from './shape';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Mushroom: `t` picks the height (0.15–0.3), `aspect` = cap width / height. */
export function mushroom(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const h = lerp(0.15, 0.3, t);
  const stemH = 0.62;
  const rc = 0.5;
  const stem = new THREE.CylinderGeometry(0.11, 0.14, stemH, 6, 1, true).translate(0, stemH / 2, 0);
  const cap = new THREE.SphereGeometry(rc, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.72, 1).translate(0, stemH - 0.04, 0);
  const gills = new THREE.CircleGeometry(rc, 8).rotateX(Math.PI / 2).translate(0, stemH - 0.04, 0);
  const parts: Part[] = [
    part(stem, mix(lin(PALETTE.path[1]), lin(PALETTE.trunk[1]), 0.35)),
    part(cap, (_p, n) => mix(lin(PALETTE.trunk[0]), lin(PALETTE.path[1]), 0.2 + n.y * 0.6)),
    part(gills, lin(PALETTE.trunk[1]), false),
  ];
  const turn = r() * Math.PI * 2;
  for (let k = 0; k < 4; k += 1) {
    const a = turn + k * 1.7 + between(r, -0.3, 0.3);
    const up = between(r, 0.45, 1.15);
    const nrm = V(Math.cos(up) * Math.cos(a), Math.sin(up) * 0.72, Math.cos(up) * Math.sin(a)).normalize();
    const at = V(Math.cos(up) * Math.cos(a) * rc, stemH - 0.04 + Math.sin(up) * rc * 0.72, Math.cos(up) * Math.sin(a) * rc);
    const dot = new THREE.OctahedronGeometry(1, 0).scale(0.07, 0.022, 0.07);
    dot.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), nrm)).translate(at.x, at.y, at.z);
    parts.push(part(dot, lin(PALETTE.flower[0]), false));
  }
  fitTo(parts, V(aspect * h, h, aspect * h * 0.92), V(0, 0, 0));
  return finish(parts, { foot: 0.8 });
}

/** A tapering blade (or leaf) of 3 segments along a curve from the root: 5 triangles. */
function blade(a: number, reach: number, tall: number, w: number): THREE.BufferGeometry {
  const dir = V(Math.cos(a), 0, Math.sin(a));
  const side = V(-dir.z, 0, dir.x);
  const pos: number[] = [];
  for (let i = 0; i <= 3; i += 1) {
    const s = i / 3;
    const m = dir.clone().multiplyScalar(reach * s * s).setY(tall * (1.35 * s - 0.35 * s * s));
    const half = i === 3 ? 0 : w * (1 - s * 0.7);
    const l = m.clone().addScaledVector(side, half);
    const rr = m.clone().addScaledVector(side, -half);
    pos.push(l.x, l.y, l.z, rr.x, rr.y, rr.z);
  }
  return meshOf(pos, [0, 1, 3, 0, 3, 2, 2, 3, 5, 2, 5, 4, 4, 5, 6]);
}

/** Grass: `t` picks the height (0.15–0.25), `aspect` = width / height. */
export function grass(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const h = lerp(0.15, 0.25, t);
  const turn = r() * Math.PI * 2;
  const parts: Part[] = [];
  const base = lin(PALETTE.grass[2]);
  const tip = lin(PALETTE.grass[1]);
  for (let k = 0; k < 4; k += 1) {
    const g = blade(turn + (k * Math.PI) / 2 + between(r, -0.4, 0.4), between(r, 0.35, 0.6), between(r, 0.8, 1), 0.07);
    parts.push(part(g, (p) => mix(base, tip, p.y * 1.2), false));
  }
  fitTo(parts, V(aspect * h, h, aspect * h * 0.8), V(0, 0, 0));
  return finish(parts, { foot: 0.85 });
}

/** Flower: `t` picks the height (0.2–0.3), `aspect` = width / height, `tone` 0–2 the petals' palette colour. */
export function flower(r: Rng, t: number, aspect: number, tone: number): THREE.BufferGeometry {
  const h = lerp(0.2, 0.3, t);
  const head = 0.82;
  const stem = new THREE.CylinderGeometry(0.012, 0.018, head, 3, 1, true).translate(0, head / 2, 0);
  const green = lin(PALETTE.grass[2]);
  const petal = lin(PALETTE.flower[tone % 3] ?? PALETTE.flower[0]);
  const heart = lin(tone % 3 === 2 ? PALETTE.path[1] : PALETTE.flower[2]);
  const parts: Part[] = [part(stem, green)];
  const turn = r() * Math.PI * 2;
  for (let k = 0; k < 5; k += 1) {
    const a = turn + (k * Math.PI * 2) / 5;
    const d = V(Math.cos(a), 0, Math.sin(a));
    const s = V(-d.z, 0, d.x);
    const tip = d.clone().multiplyScalar(0.2).setY(head + 0.06);
    const mid = d.clone().multiplyScalar(0.1).setY(head + 0.015);
    const pos = [0, head, 0, mid.x + s.x * 0.065, mid.y, mid.z + s.z * 0.065, tip.x, tip.y, tip.z, mid.x - s.x * 0.065, mid.y, mid.z - s.z * 0.065];
    parts.push(part(meshOf(pos, [0, 1, 2, 0, 2, 3]), petal, false));
  }
  parts.push(part(new THREE.OctahedronGeometry(0.045, 0).scale(1, 0.7, 1).translate(0, head + 0.02, 0), heart, false));
  for (let k = 0; k < 2; k += 1) parts.push(part(blade(turn + 1 + k * Math.PI, 0.16, 0.22, 0.035).translate(0, 0.12 + k * 0.08, 0), green, false));
  fitTo(parts, V(aspect * h, h, aspect * h * 0.85), V(0, 0, 0));
  return finish(parts, { foot: 0.85 });
}

/** Lily pad: radius 0.25–0.35, 14 segments round a centre, the notch (one segment) cut out, the centre raised a little. */
export function lily(r: Rng, t: number): THREE.BufferGeometry {
  const rad = lerp(0.25, 0.35, t);
  const dome = between(r, 0.015, 0.025);
  const turn = r() * Math.PI * 2;
  const pos: number[] = [0, dome, 0];
  const idx: number[] = [];
  for (let i = 0; i <= 14; i += 1) {
    const a = turn + (i / 15) * Math.PI * 2;
    const k = rad * (1 + 0.04 * Math.sin(i * 2.3));
    pos.push(Math.cos(a) * k, 0, Math.sin(a) * k);
  }
  for (let i = 1; i <= 14; i += 1) idx.push(0, i + 1, i);
  const light = lin(PALETTE.crownLight[1]);
  const edge = lin(PALETTE.crownMid[0]);
  return finish([part(meshOf(pos, idx), (p) => mix(light, edge, Math.hypot(p.x, p.z) / rad))], { foot: 1 });
}
