// V6 forged pieces. 029 returns one tooth, 045 and 123 close or separate shield wedges,
// 126 sweeps a cutting edge, 127 throws a disc with a raised brass rim, 128 indexes a toothed rail.
import * as THREE from 'three';
import { BRONZE, cut, metal, plates } from '../steelParts';
import type { Materials } from './materials';
import type { P } from './paint';

export function armour(m: Materials, pos: P, r: number, apart: number, fade: number, copper = false, turn = 0) {
  const piece = m.take('armour' + copper, (root) => {
    const shield = plates(copper ? BRONZE : undefined, 8, 74);
    root.add(shield.g);
    return shield;
  });
  m.place(piece.g, pos, r);
  piece.g.rotation.set(-0.54, turn, 0.045 * Math.sin(m.sec * 7));
  piece.set(apart, m.fade * fade, 0, ((m.sec * 2.6) % 2.5) - 1.25);
}

export function slice(m: Materials, pos: P, dir: number, age: number, wide: boolean) {
  const blade = m.take('cut' + wide, (root) => cut(root, undefined, !wide));
  m.place(blade.mesh, pos, dir * 1.32, 1.59, 1);
  blade.mesh.rotation.set(-0.56, 0, dir * 0.78);
  const t = (age + 54) / 88;
  blade.set(Math.min(t, 1) + 0.65 * Math.max(0, age / 250), m.fade * 0.59 * Math.min(1, 1 - age / 265));
}

function wheelShape(teeth: number) {
  const face = new THREE.Shape();
  const n = teeth ? teeth * 4 : 48;
  for (let i = 0; i < n; i++) {
    const t = (i * Math.PI * 2) / n;
    const r = teeth && i % 4 < 2 ? 0.76 : 0.97;
    const x = r * Math.cos(t),
      y = r * Math.sin(t);
    if (i === 0) face.moveTo(x, y);
    else face.lineTo(x, y);
  }
  face.closePath();
  if (teeth) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.39, 0, Math.PI * 2, true);
    face.holes.push(hole);
  }
  return new THREE.ExtrudeGeometry(face, { depth: 0.13, bevelSegments: 2, bevelThickness: 0.045, bevelSize: 0.038 });
}
export function wheel(m: Materials, pos: P, r: number, teeth: number, band: boolean, tilt: number, spin: number, a: number) {
  if (a < 0.002 || r < 0.004) return;
  const obj = m.take('wheel' + teeth + band, (root) => {
    const body = metal(teeth ? BRONZE : undefined),
      trim = metal(teeth ? undefined : BRONZE);
    const g = new THREE.Group();
    root.add(g);
    g.add(new THREE.Mesh(wheelShape(teeth), body.mat));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(teeth ? 0.51 : 0.82, band ? 0.09 : 0.037, 8, 36), trim.mat);
    rim.position.z = 0.18;
    g.add(rim);
    if (!teeth) {
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.35, 22, 12), body.mat);
      boss.position.z = 0.13;
      g.add(boss);
    }
    return { g, body, trim };
  });
  m.place(obj.g, pos, r);
  obj.g.rotation.set(-0.55, tilt, spin);
  obj.body.set(a * m.fade, 0, ((m.sec * 4.1) % 2.4) - 1.2);
  obj.trim.set(a * m.fade, 0, ((m.sec * 3.7) % 2.4) - 1.2);
}
