// The U2 v2 checks of the object kit's turntable (docs/agent-loop/forest-3d/U2/v1/review.md): crown lumps seen and trunk share at the
// game's pitch (an id pass over the kit's `lump` attribute), bright pixels in the 3 px under an object's foot (a gap between foot and
// shadow), the hue of a rock in day light against the palette's rock, and the ink shell's width. All on the shared stage.
import * as THREE from 'three';
import { kindObject, shellGeo, shellMaterial } from '../../../src/areas/adventure/scene/diorama/geo/instances';
import { heightOf, kindGeo, type Kind } from '../../../src/areas/adventure/scene/diorama/geo/kit/variants';
import { PALETTE } from '../../../src/areas/adventure/scene/diorama/geo/palette';
import { S, lightFor, sinkOf, maskOf, pitchCam, renderer, scene, size, u, white } from './turntableStage';

const MAGENTA = 0xff00ff;
const isMagenta = (b: Uint8Array, i: number) => b[i * 4]! > 240 && b[i * 4 + 1]! < 15 && b[i * 4 + 2]! > 240;
const luma = (b: Uint8Array, i: number) => (0.2126 * b[i * 4]! + 0.7152 * b[i * 4 + 1]! + 0.0722 * b[i * 4 + 2]!) / 255;

/** The camera the sheets use for a kind's variant (game pitch, framed on the object). */
function frameOf(g: THREE.BufferGeometry): THREE.OrthographicCamera {
  const h = heightOf(g);
  return pitchCam(new THREE.Vector3(0, h * 0.42, 0), Math.max(g.boundingSphere!.radius * 1.12, h * 0.62));
}

const ID = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  vertexShader: 'attribute float lump; varying float vL; void main(){ vL = lump; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'varying float vL; void main(){ gl_FragColor = vec4(floor(vL + .5) / 255., 1., 0., 1.); }',
});

/** Crown lumps seen (≥ 30 px each at 512 px) and the trunk's share of the object's height on screen, game pitch, yaw 0. */
export function lumpsAndTrunk(kind: Kind, v: number): { lumps: number; trunk: number } {
  const g = kindGeo(kind, v);
  size(S, S);
  const buf = maskOf(new THREE.Mesh(g, ID), frameOf(g));
  const count = new Map<number, number>();
  let top = -1;
  let bottom = S;
  let tTop = -1;
  let tBottom = S;
  for (let i = 0; i < S * S; i += 1) {
    if (buf[i * 4 + 1]! < 128) continue;
    const y = Math.floor(i / S);
    top = Math.max(top, y);
    bottom = Math.min(bottom, y);
    const id = buf[i * 4]!;
    if (id > 0) count.set(id, (count.get(id) ?? 0) + 1);
    else {
      tTop = Math.max(tTop, y);
      tBottom = Math.min(tBottom, y);
    }
  }
  const lumps = [...count.values()].filter((n) => n >= 30).length;
  return { lumps, trunk: tTop < 0 ? 0 : (tTop - tBottom + 1) / Math.max(1, top - bottom + 1) };
}

/** The body (white) with its ink shell, on a magenta ground: what the object covers on screen. */
function covered(kind: Kind, v: number, yaw: number, cam: THREE.Camera, shell: boolean): Uint8Array {
  const g = kindGeo(kind, v);
  const grp = new THREE.Group();
  grp.add(new THREE.Mesh(g, white));
  if (shell) grp.add(new THREE.Mesh(shellGeo(g), shellMaterial(u, kind, v)));
  grp.rotation.y = yaw;
  grp.position.y = -sinkOf(kind);
  return maskOf(grp, cam, MAGENTA);
}

/**
 * Pixels brighter than the lit ground by more than 15 % within 3 px under the object's lowest screen pixel of each column, day,
 * yaw 0 / 45 / 90 (a light seam between the foot and its shadow). The lit ground is read in the frame's top-left corner (toward the
 * sun, never in the object's shadow).
 */
export function footGap(kind: Kind): number[] {
  const g = kindGeo(kind, 0);
  const cam = frameOf(g);
  const out: number[] = [];
  size(S, S);
  for (const deg of [0, 45, 90]) {
    const yaw = (deg * Math.PI) / 180;
    const obj = kindObject(u, kind, 0);
    obj.rotation.y = yaw;
    obj.position.y = -sinkOf(kind);
    scene.add(obj);
    lightFor('day', g.boundingSphere!.radius * 2.2 + 1);
    renderer.render(scene, cam);
    const gl = renderer.getContext();
    const shot = new Uint8Array(S * S * 4);
    gl.readPixels(0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, shot);
    scene.remove(obj);
    const mask = covered(kind, 0, yaw, cam, !!kindObject(u, kind, 0).getObjectByName('shell'));
    let ref = 0;
    for (let y = S - 24; y < S; y += 1) for (let x = 0; x < 24; x += 1) ref += luma(shot, y * S + x);
    ref /= 24 * 24;
    let bright = 0;
    for (let x = 0; x < S; x += 1) {
      let yb = -1;
      for (let y = 0; y < S; y += 1)
        if (!isMagenta(mask, y * S + x)) {
          yb = y;
          break;
        }
      if (yb < 0) continue;
      for (let d = 1; d <= 3; d += 1) {
        const y = yb - d;
        if (y >= 0 && isMagenta(mask, y * S + x) && luma(shot, y * S + x) > ref * 1.15) bright += 1;
      }
    }
    out.push(bright);
  }
  return out;
}

/** Hue (degrees) of an sRGB colour, 0–255 channels. */
function hueOf(r: number, g: number, b: number): number {
  const c = new THREE.Color(r / 255, g / 255, b / 255);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl, THREE.LinearSRGBColorSpace);
  return hsl.h * 360;
}

/** The hue of a rock's visible pixels in day light (yaw 0) against the palette's rock, degrees apart. */
export function rockHue(v: number): { hue: number; palette: number; diff: number } {
  const g = kindGeo('rock', v);
  const cam = frameOf(g);
  size(S, S);
  const obj = kindObject(u, 'rock', v);
  obj.position.y = -sinkOf('rock');
  scene.add(obj);
  lightFor('day', g.boundingSphere!.radius * 2.2 + 1);
  renderer.render(scene, cam);
  const gl = renderer.getContext();
  const shot = new Uint8Array(S * S * 4);
  gl.readPixels(0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, shot);
  scene.remove(obj);
  const body = covered('rock', v, 0, cam, false);
  const sum = [0, 0, 0];
  let n = 0;
  for (let i = 0; i < S * S; i += 1)
    if (!isMagenta(body, i)) {
      sum[0]! += shot[i * 4]!;
      sum[1]! += shot[i * 4 + 1]!;
      sum[2]! += shot[i * 4 + 2]!;
      n += 1;
    }
  const p = PALETTE.rock[0];
  const hue = hueOf(sum[0]! / n, sum[1]! / n, sum[2]! / n);
  const palette = hueOf((p >> 16) & 255, (p >> 8) & 255, p & 255);
  const d = Math.abs(hue - palette) % 360;
  return { hue: +hue.toFixed(1), palette: +palette.toFixed(1), diff: +Math.min(d, 360 - d).toFixed(1) };
}

/** Mean width of the ink shell outside the body's silhouette, px (game pitch, yaw 0): added area over the body's edge length. */
export function inkWidth(kind: Kind): number {
  const g = kindGeo(kind, 0);
  const cam = frameOf(g);
  size(S, S);
  const body = covered(kind, 0, 0, cam, false);
  const all = covered(kind, 0, 0, cam, true);
  let added = 0;
  let edge = 0;
  const inBody = (x: number, y: number) => x >= 0 && y >= 0 && x < S && y < S && !isMagenta(body, y * S + x);
  for (let y = 0; y < S; y += 1)
    for (let x = 0; x < S; x += 1) {
      const i = y * S + x;
      if (!isMagenta(all, i) && isMagenta(body, i)) added += 1;
      if (inBody(x, y) && (!inBody(x + 1, y) || !inBody(x - 1, y) || !inBody(x, y + 1) || !inBody(x, y - 1))) edge += 1;
    }
  return edge ? +(added / edge).toFixed(2) : 0;
}
