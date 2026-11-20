// A test object of the code-built look, for the lab before the object kit exists (docs/agent-loop/forest-3d/design.md §B U1.3): three
// toon spheres with their ink shells on open grass, in the measured palette (light crown, mid crown, rock), so the three light steps
// and the outline width can be measured on a 1600 px shot. Lab only (`?geo=1`); the game never builds it.
import * as THREE from 'three';
import { heightAt, type Grid } from '../field';
import { outlineMaterial, outlineOf } from './outline';
import { PALETTE } from './palette';
import { toonMaterial } from './toon';
import type { WindUniforms } from './wind';

/** Where the spheres want to stand (area tiles; the nearest walkable tile is taken) and their colour. */
const SPOTS: readonly { x: number; y: number; r: number; color: number }[] = [
  { x: 36.5, y: 19.5, r: 0.9, color: PALETTE.crownLight[0] ?? 0x6e9a3e },
  { x: 40.5, y: 19.5, r: 0.9, color: PALETTE.crownMid[0] ?? 0x44702f },
  { x: 44.5, y: 18.5, r: 0.7, color: PALETTE.rock[0] ?? 0x8d8f8a },
];

/** The walkable tile nearest (x, y), as its centre (or the point itself when none is within 6 tiles). */
function openNear(g: Grid, x: number, y: number): [number, number] {
  for (let r = 0; r < 6; r += 1)
    for (let dy = -r; dy <= r; dy += 1)
      for (let dx = -r; dx <= r; dx += 1) {
        const tx = Math.floor(x) + dx;
        const ty = Math.floor(y) + dy;
        if (tx >= 0 && ty >= 0 && tx < g.cols && ty < g.rows && !g.blocked[ty * g.cols + tx]) return [tx + 0.5, ty + 0.5];
      }
  return [x, y];
}

/** The probe group: each sphere sits on the ground (its bottom 0.05 into it), casts and takes shadows, with its outline shell. */
export function toonProbe(g: Grid, u: WindUniforms): THREE.Group {
  const group = new THREE.Group();
  group.name = 'geo-probe';
  for (const s of SPOTS) {
    const [x, z] = openNear(g, s.x, s.y);
    const geo = new THREE.SphereGeometry(s.r, 48, 24).translate(0, s.r, 0);
    const body = new THREE.Mesh(geo, toonMaterial(u, { color: s.color, bend: 0, height: s.r * 2 }));
    body.castShadow = true;
    body.receiveShadow = true;
    const shell = outlineOf(body, outlineMaterial(u, s.color, 0, s.r * 2));
    const at = new THREE.Group();
    at.position.set(x, heightAt(g, x, z) - 0.05, z);
    at.add(body, shell);
    group.add(at);
  }
  return group;
}
