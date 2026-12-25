// The shared stage of the object kit's turntable (turntableLab.ts, turntableChecks.ts): one renderer (preserved buffer, so a frame
// can be read back), a flat ground that takes shadows, the geometry's sun and the presets' sky, an orthographic camera at the game's
// pitch, and a flat mask target for silhouettes and id passes. Standing volumes sit SINK into the ground, as the game places them.
import * as THREE from 'three';
import { PITCH } from '../../../src/areas/adventure/scene/diorama/followCam';
import { GEO_SHADOW, GEO_SUN } from '../../../src/areas/adventure/scene/diorama/geo/light';
import { setOutlineRes } from '../../../src/areas/adventure/scene/diorama/geo/outline';
import { SPEC, type Kind } from '../../../src/areas/adventure/scene/diorama/geo/kit/variants';
import { PALETTE } from '../../../src/areas/adventure/scene/diorama/geo/palette';
import { PRESETS, type TimeOfDay } from '../../../src/areas/adventure/scene/diorama/look';

/** How deep a foot sits in the ground (design §A: the game sets the foot 0.05 under the lowest ground point; U2 v2: 0.03–0.05). */
export const SINK = 0.04;

/** The sink of a kind: the standing volumes (trees, bushes, rocks, wood, the chest) sit SINK deep; the small things (grass, flowers,
 * mushrooms, lilies, ferns' thin fronds) stand on the ground, a 0.04 sink would bury a quarter of a tuft. */
export const sinkOf = (kind: Kind) => (SPEC[kind].bigShadow ? SINK : 0);

export const u = { uTime: { value: 0 }, uWind: { value: 0 } };
export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

export const scene = new THREE.Scene();
export const sun = new THREE.DirectionalLight(0xffffff, 2);
export const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.03;
sun.shadow.radius = 3;
sun.shadow.intensity = GEO_SHADOW;
const groundMat = new THREE.MeshLambertMaterial({ color: PALETTE.grass[0] });
export const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), groundMat);
ground.receiveShadow = true;
scene.add(sun, sun.target, hemi, ground);

/** Light of a time of day: the preset's colours and strengths, the geometry's sun from the north-west; shadow box `reach` tiles. */
export function lightFor(time: TimeOfDay, reach: number) {
  const p = PRESETS[time];
  sun.color.set(p.sun);
  sun.intensity = p.sunI;
  hemi.color.set(p.sky);
  hemi.groundColor.set(p.ground);
  hemi.intensity = p.hemiI;
  scene.background = new THREE.Color(p.clear);
  const d = GEO_SUN[time];
  sun.position.set(d[0] * 30, d[1] * 30, d[2] * 30);
  sun.target.position.set(0, 0, 0);
  const sc = sun.shadow.camera;
  sc.left = sc.bottom = -reach;
  sc.right = sc.top = reach;
  sc.near = 1;
  sc.far = 80;
  sc.updateProjectionMatrix();
}

/** An orthographic camera at the game's pitch looking at `c`, `half` tiles from the centre to each side. */
export function pitchCam(c: THREE.Vector3, half: number, aspect = 1): THREE.OrthographicCamera {
  const cam = new THREE.OrthographicCamera(-half * aspect, half * aspect, half, -half, 0.1, 200);
  cam.position.set(c.x, c.y + Math.sin(PITCH) * 40, c.z + Math.cos(PITCH) * 40);
  cam.lookAt(c);
  return cam;
}

export function size(w: number, h: number) {
  renderer.setSize(w, h, false);
  setOutlineRes(w, h);
}

/** Distance from the y axis of the farthest vertex (what a turn sweeps). */
export function sweep(g: THREE.BufferGeometry): number {
  const p = g.getAttribute('position');
  let m = 0;
  for (let i = 0; i < p.count; i += 1) m = Math.max(m, Math.hypot(p.getX(i), p.getZ(i)));
  return m;
}

export const S = 512;
export const rt = new THREE.WebGLRenderTarget(S, S);
export const maskScene = new THREE.Scene();
maskScene.background = new THREE.Color(0x000000);
export const white = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });

/** Pixels (RGBA) of what `cam` sees of `obj` alone, rendered flat into the mask target. */
export function maskOf(obj: THREE.Object3D, cam: THREE.Camera, bg = 0x000000): Uint8Array {
  (maskScene.background as THREE.Color).set(bg);
  maskScene.add(obj);
  renderer.setRenderTarget(rt);
  renderer.render(maskScene, cam);
  const buf = new Uint8Array(S * S * 4);
  renderer.readRenderTargetPixels(rt, 0, 0, S, S, buf);
  renderer.setRenderTarget(null);
  maskScene.remove(obj);
  return buf;
}

