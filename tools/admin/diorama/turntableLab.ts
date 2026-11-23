// Admin "Diorama map" → turntable of the code-built object kit (`#/diorama-lab?turntable=1`, docs/agent-loop/forest-3d/design.md
// §B U2): every kind on a flat ground that takes shadows, under the geometry's sun (geo/light.ts) and the presets' colours, seen from
// the game's 52° pitch. `window.geoTurntable` gives the screenshot script (scripts/maps/geoTurntable.ts) its sheets (8 turns × 3 times
// of day, 256 px cells), the measures (side silhouettes at yaw 0 and 90: IoU and width / height; the mean brightness of the faces
// toward the sun over the faces away from it in day light), two wind frames 0.5 s apart, and a true-scale cluster under the game camera.
import * as THREE from 'three';
import { DIST, PITCH } from '../../../src/areas/adventure/scene/diorama/followCam';
import { GEO_SUN } from '../../../src/areas/adventure/scene/diorama/geo/light';
import { chestObject, geoBatch, kindObject, setChestOpen, type GeoItem } from '../../../src/areas/adventure/scene/diorama/geo/instances';
import { trianglesOf } from '../../../src/areas/adventure/scene/diorama/geo/kit/shape';
import { KINDS, SPEC, VARIANTS, heightOf, kindGeo, seedOf, type Kind } from '../../../src/areas/adventure/scene/diorama/geo/kit/variants';
import { windPatch } from '../../../src/areas/adventure/scene/diorama/geo/wind';
import { gpuNameOf } from '../../../src/areas/adventure/scene/diorama/gpuProbe';
import type { TimeOfDay } from '../../../src/areas/adventure/scene/diorama/look';
import { footGap, inkWidth, lumpsAndTrunk, rockHue } from './turntableChecks';
import { scaleShot, type ScaleShot } from './turntableScale';
import { S, SINK, lightFor, sinkOf, maskOf, pitchCam, renderer, scene, size, sweep, u, white } from './turntableStage';

const CELL = 256;
const TIMES: readonly TimeOfDay[] = ['day', 'golden', 'night'];
const SHEETS = [...KINDS, 'chestOpen'] as const;
type Sheet = (typeof SHEETS)[number];

export interface TurntableHandle {
  readonly ready: boolean;
  readonly sheets: readonly string[];
  /** One sheet as a PNG data URL: 8 columns yaw 0–315°, rows day / golden / night. */
  sheet(name: string): string;
  measure(kind: string): KindMeasure;
  wind(kind: string): WindMeasure;
  /** All kinds at true size round a 3 × 3 tile patch under the game camera (1600 × 900), day; and its middle cropped 2×. */
  cluster(): { full: string; crop: string };
  /** A kind's variant at true scale (turntableScale.ts). */
  scale(kind: string, v: number, yaw: number, time: string, ppt: number, cell: number): ScaleShot;
  gpu(): string;
}

export interface KindMeasure {
  kind: string;
  triangles: number[];
  budget: number;
  height: number[];
  /** IoU of the side silhouettes at yaw 0 and 90 per variant. */
  iou: number[];
  /** Silhouette width / height at yaw 0 per variant (pixels of the side view). */
  aspect: number[];
  band: readonly [number, number];
  /** Mean brightness of the visible faces toward the sun / away from it, day, game pitch, per variant. */
  litShade: number[];
  /** Crown lumps seen at the game pitch, yaw 0, per variant (trees). */
  lumps: number[];
  /** Trunk's share of the object's screen height at the game pitch, yaw 0, per variant (trees). */
  trunk: number[];
  /** Bright pixels (> lit ground + 15 %) within 3 px under the foot, day, yaw 0 / 45 / 90 (variant 0). */
  footGap: number[];
  /** Ink shell width, px (variant 0; 0 without a shell). */
  inkPx: number;
  /** Rock only: day hue against the palette's rock, degrees apart, per variant. */
  hueDiff: number[];
  /** Rock only: the day hue and the palette's, per variant (pairs). */
  hue: number[];
}

export interface WindMeasure {
  kind: string;
  t0: number;
  /** Screen shift of the top band / the foot band between the two frames, px at `pxPerTile`. */
  topPx: number;
  footPx: number;
  pxPerTile: number;
  frames: [string, string];
}

/** A sheet's object: a kind's first variant, or the chest shut / open. */
function objectOf(name: Sheet): { obj: THREE.Object3D; h: number; r: number } {
  if (name === 'chest' || name === 'chestOpen') {
    const obj = chestObject(u);
    setChestOpen(obj, name === 'chestOpen');
    obj.position.y = -SINK;
    return { obj, h: 0.9, r: 0.75 };
  }
  const g = kindGeo(name, 0);
  const obj = kindObject(u, name, 0);
  obj.position.y = -sinkOf(name);
  return { obj, h: heightOf(g), r: g.boundingSphere!.radius };
}

function sheet(name: string): string {
  const { obj, h, r } = objectOf(name as Sheet);
  scene.add(obj);
  size(CELL, CELL);
  const out = document.createElement('canvas');
  out.width = CELL * 8;
  out.height = CELL * TIMES.length;
  const ctx = out.getContext('2d')!;
  const cam = pitchCam(new THREE.Vector3(0, h * 0.42, 0), Math.max(r * 1.12, h * 0.62));
  u.uWind.value = 0;
  TIMES.forEach((time, row) => {
    lightFor(time, r * 2.2 + 1);
    for (let col = 0; col < 8; col += 1) {
      obj.rotation.y = (col * Math.PI) / 4;
      renderer.render(scene, cam);
      ctx.drawImage(renderer.domElement, col * CELL, row * CELL);
      ctx.font = '12px sans-serif';
      ctx.fillStyle = 'rgba(0,0,0,.55)';
      ctx.fillRect(col * CELL, row * CELL, 132, 16);
      ctx.fillStyle = '#fff';
      ctx.fillText(`${name} ${col * 45}° ${time}`, col * CELL + 4, row * CELL + 12);
    }
  });
  scene.remove(obj);
  obj.rotation.y = 0;
  return out.toDataURL('image/png');
}

/** Side silhouettes (looking north, level) at yaw 0 and 90: IoU and the width / height of the yaw-0 one. */
function silhouette(g: THREE.BufferGeometry): { iou: number; aspect: number } {
  const h = heightOf(g);
  const half = Math.max(h * 0.55, sweep(g) * 1.05);
  const cam = new THREE.OrthographicCamera(-half, half, half, -half, 0.1, 200);
  cam.position.set(0, h / 2, 50);
  cam.lookAt(0, h / 2, 0);
  const mesh = new THREE.Mesh(g, white);
  const a = maskOf(mesh, cam);
  mesh.rotation.y = Math.PI / 2;
  const b = maskOf(mesh, cam);
  let and = 0;
  let or = 0;
  let x0 = S;
  let x1 = -1;
  let y0 = S;
  let y1 = -1;
  for (let i = 0; i < S * S; i += 1) {
    const ia = a[i * 4]! > 127;
    const ib = b[i * 4]! > 127;
    if (ia && ib) and += 1;
    if (ia || ib) or += 1;
    if (ia) {
      const x = i % S;
      const y = Math.floor(i / S);
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  return { iou: or ? and / or : 0, aspect: (x1 - x0 + 1) / Math.max(1, y1 - y0 + 1) };
}

// Faces toward / away from the sun. What lies below the ground (y < 0: the standing volumes sit SINK deep) is cut, as the shot's
// ground hides it: on a low bush the faces away from the sun are mostly the underside's rim, and the uncut mask counted the grass
// over the sunk rim as shade (U3c v3: bush v1 read 0.81).
const FACING = new THREE.ShaderMaterial({
  uniforms: { uSun: { value: new THREE.Vector3() } },
  side: THREE.DoubleSide,
  vertexShader: 'varying vec3 vN; varying float vY; void main(){ vN = mat3(modelMatrix) * normal; vY = (modelMatrix * vec4(position, 1.)).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader:
    'uniform vec3 uSun; varying vec3 vN; varying float vY; void main(){ if (vY < 0.) discard; float c = dot(normalize(vN) * (gl_FrontFacing ? 1. : -1.), uSun); gl_FragColor = vec4(c > .3334 ? 1. : 0., c < -.3334 ? 1. : 0., 1., 1.); }',
});

/** Mean brightness (sRGB luma) of the visible faces toward the sun over those away from it, day, game pitch, yaw 0. */
function litShade(kind: Kind, v: number): number {
  const g = kindGeo(kind, v);
  const h = heightOf(g);
  const obj = kindObject(u, kind, v);
  obj.position.y = -sinkOf(kind);
  scene.add(obj);
  size(S, S);
  lightFor('day', g.boundingSphere!.radius * 2.2 + 1);
  const cam = pitchCam(new THREE.Vector3(0, h * 0.42, 0), Math.max(g.boundingSphere!.radius * 1.12, h * 0.62));
  renderer.render(scene, cam);
  const gl = renderer.getContext();
  const shot = new Uint8Array(S * S * 4);
  gl.readPixels(0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, shot);
  scene.remove(obj);
  const d = GEO_SUN.day;
  (FACING.uniforms.uSun!.value as THREE.Vector3).set(d[0], d[1], d[2]).normalize();
  const facing = new THREE.Mesh(g, FACING);
  facing.position.y = -sinkOf(kind);
  const face = maskOf(facing, cam);
  const sum = [0, 0];
  const n = [0, 0];
  for (let i = 0; i < S * S; i += 1) {
    const side = face[i * 4]! > 127 ? 0 : face[i * 4 + 1]! > 127 ? 1 : -1;
    if (side < 0) continue;
    sum[side]! += (0.2126 * shot[i * 4]! + 0.7152 * shot[i * 4 + 1]! + 0.0722 * shot[i * 4 + 2]!) / 255;
    n[side]! += 1;
  }
  return n[0] && n[1] ? sum[0]! / n[0]! / (sum[1]! / n[1]!) : 0;
}

function measure(kind: string): KindMeasure {
  const k = kind as Kind;
  // Lumps and trunk share: the round-crowned trees (a pine's tiers are not lumps).
  const tree = k === 'oak' || k === 'canopy';
  const m: KindMeasure = { kind, triangles: [], budget: SPEC[k].budget, height: [], iou: [], aspect: [], band: SPEC[k].aspect, litShade: [], lumps: [], trunk: [], footGap: footGap(k), inkPx: SPEC[k].shell ? inkWidth(k) : 0, hueDiff: [], hue: [] };
  for (let v = 0; v < VARIANTS; v += 1) {
    const g = kindGeo(k, v);
    const s = silhouette(g);
    m.triangles.push(trianglesOf(g));
    m.height.push(+heightOf(g).toFixed(3));
    m.iou.push(+s.iou.toFixed(3));
    m.aspect.push(+s.aspect.toFixed(3));
    m.litShade.push(+litShade(k, v).toFixed(3));
    if (tree) {
      const lt = lumpsAndTrunk(k, v);
      m.lumps.push(lt.lumps);
      m.trunk.push(+lt.trunk.toFixed(3));
    }
    if (k === 'rock') {
      const rh = rockHue(v);
      m.hueDiff.push(rh.diff);
      m.hue.push(rh.hue, rh.palette);
    }
  }
  return m;
}

/** The wind's x offset share at the origin at time t (wind.ts PARS, without the height share and bend). */
function sway(t: number): number {
  const front = t * 0.75;
  const s = Math.min(1, Math.max(0, (0.5 + 0.5 * Math.sin(front) - 0.25) / 0.75));
  const gust = s * s * (3 - 2 * s) * (0.65 + 0.35 * Math.sin(front * 0.37 + 1.3));
  return Math.sin(t * 2.1) * (0.55 + 0.8 * gust) + gust * 1.1 + Math.sin(t * 5.7) * (0.22 + 0.3 * gust);
}

/** Centroid x of a mask's lit pixels. */
function centroidX(buf: Uint8Array): number {
  let sx = 0;
  let n = 0;
  for (let i = 0; i < S * S; i += 1)
    if (buf[i * 4]! > 127) {
      sx += i % S;
      n += 1;
    }
  return n ? sx / n : 0;
}

/** A flat mask material that sways like the kind and keeps only the part above (`above`) or below a height. */
function bandMat(k: Kind, h: number, cut: number, above: boolean): THREE.MeshBasicMaterial {
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  mat.clippingPlanes = [above ? new THREE.Plane(new THREE.Vector3(0, 1, 0), -cut) : new THREE.Plane(new THREE.Vector3(0, -1, 0), cut)];
  mat.onBeforeCompile = (sh) => windPatch(sh, u, SPEC[k].bend, h);
  mat.customProgramCacheKey = () => `tt-wind-${SPEC[k].bend}-${h}`;
  return mat;
}

/** Scale of the wind frames: 64 px per tile (the game's ~1600 px frame) for what is taller than a tile, 256 for the small kinds. */
const pxPerTile = (h: number) => (h > 1 ? 64 : 256);

/**
 * Two frames 0.5 s apart (pxPerTile, game pitch): the shift on screen of the top 15 % of the object's height (the crown's top)
 * and of its lowest 15 % (the foot), each the centroid of that part's silhouette.
 */
function wind(kind: string): WindMeasure {
  const k = kind as Kind;
  const g = kindGeo(k, 0);
  const h = heightOf(g);
  // The strongest pair 0.5 s apart over the first 20 s of the clock (the gust front passing).
  let t0 = 0;
  for (let t = 0; t < 20; t += 0.05) if (Math.abs(sway(t + 0.5) - sway(t)) > Math.abs(sway(t0 + 0.5) - sway(t0))) t0 = t;
  t0 = +t0.toFixed(2);
  const obj = kindObject(u, k, 0);
  obj.position.y = -sinkOf(k);
  const cam = pitchCam(new THREE.Vector3(0, h * 0.4, 0), S / 2 / pxPerTile(h));
  const top = bandMat(k, h, h * 0.85, true);
  const foot = bandMat(k, h, h * 0.15, false);
  renderer.localClippingEnabled = true;
  const frames: string[] = [];
  const tops: number[] = [];
  const feet: number[] = [];
  scene.add(obj);
  size(S, S);
  lightFor('day', 8);
  u.uWind.value = 1;
  for (const t of [t0, t0 + 0.5]) {
    u.uTime.value = t;
    renderer.render(scene, cam);
    frames.push(renderer.domElement.toDataURL('image/png'));
    tops.push(centroidX(maskOf(new THREE.Mesh(g, top), cam)));
    feet.push(centroidX(maskOf(new THREE.Mesh(g, foot), cam)));
  }
  scene.remove(obj);
  u.uWind.value = 0;
  u.uTime.value = 0;
  return { kind, t0, topPx: +Math.abs(tops[1]! - tops[0]!).toFixed(2), footPx: +Math.abs(feet[1]! - feet[0]!).toFixed(2), pxPerTile: pxPerTile(h), frames: [frames[0]!, frames[1]!] };
}

/** Where each kind stands in the cluster (tiles from the patch centre). */
const CLUSTER: readonly [Kind, number, number, number][] = [
  ['grass', 0, -1.1, -1.1], ['grass', 1, 0.4, -0.6], ['grass', 2, -0.3, 1.2], ['grass', 3, 1.2, 0.9],
  ['flower', 0, -0.9, 0.2], ['flower', 1, -0.6, 0.45], ['flower', 2, 0.9, -1.2],
  ['mushroom', 0, 1.1, -0.2], ['mushroom', 1, 1.25, -0.05], ['mushroom', 2, 1.0, 0.05],
  ['rock', 1, -0.2, 0.3], ['stump', 0, 0.6, 0.55], ['fern', 2, -1.0, -0.2], ['bush', 1, 0.2, -1.2],
  ['log', 0, 0.1, 1.0], ['lily', 0, -1.3, 1.3],
  ['oak', 1, -3.6, -1.5], ['pine', 2, 4.2, -1.8], ['canopy', 1, 0.6, -5.2], ['chest', 0, 3, 1.2],
];

function cluster(): { full: string; crop: string } {
  // The bush turned near broadside (a seeded turn may show its narrow end), so its low, wide mound is what the cluster shows.
  const items: GeoItem[] = CLUSTER.map(([kind, v, x, z], i) => ({ kind, v, x, y: -sinkOf(kind), z, seed: seedOf(kind, 100 + i), yaw: kind === 'bush' ? 0.25 : undefined }));
  const batch = geoBatch(items, u);
  const lines: number[] = [];
  for (let i = 0; i <= 3; i += 1) lines.push(-1.5 + i, 0.01, -1.5, -1.5 + i, 0.01, 1.5, -1.5, 0.01, -1.5 + i, 1.5, 0.01, -1.5 + i);
  const grid = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 }));
  scene.add(batch, grid);
  size(1600, 900);
  lightFor('day', 10);
  const cam = new THREE.PerspectiveCamera(22, 16 / 9, 1, 220);
  cam.position.set(0, Math.sin(PITCH) * DIST, Math.cos(PITCH) * DIST);
  cam.lookAt(0, 0, 0);
  renderer.render(scene, cam);
  const full = renderer.domElement.toDataURL('image/png');
  // The middle of the cluster (the patch and the trees round it) at 2x: 800 x 450 of the frame scaled to 1600 x 900.
  const c = new THREE.Vector3(0.3, 0.8, -1.8).project(cam);
  const sx = Math.round(((c.x + 1) / 2) * 1600 - 400);
  const sy = Math.round(((1 - c.y) / 2) * 900 - 225);
  const out = document.createElement('canvas');
  out.width = 1600;
  out.height = 900;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(renderer.domElement, sx, sy, 800, 450, 0, 0, 1600, 900);
  scene.remove(batch, grid);
  return { full, crop: out.toDataURL('image/png') };
}

export function renderTurntable(content: HTMLElement) {
  content.innerHTML = `<section class="dio"><header class="dio__bar"><strong>🏞️ Bảng xoay vật thể 3D</strong></header><div data-tt></div><img data-tt-img style="max-width:100%"></section>`;
  const holder = content.querySelector<HTMLElement>('[data-tt]')!;
  holder.appendChild(renderer.domElement);
  const handle: TurntableHandle = {
    ready: true,
    sheets: SHEETS,
    sheet,
    measure,
    wind,
    cluster,
    scale: (kind, v, yaw, time, ppt, cell) => scaleShot(kind as Kind, v, yaw, time as TimeOfDay, ppt, cell),
    gpu: () => gpuNameOf(renderer),
  };
  (window as unknown as { geoTurntable?: TurntableHandle }).geoTurntable = handle;
  content.querySelector<HTMLImageElement>('[data-tt-img]')!.src = sheet('oak');
}
