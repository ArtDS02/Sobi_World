// The overlap shading contract of the object kit (docs/agent-loop/forest-3d/design4.md §A3, O1–O6): what makes one object read in
// front of or under another. O1 a procedural contact disc on the ground under every object (instanced, multiplied over what is
// drawn, radial falloff, no picture); O2 the lowest 30 % of an object darkened a little more when its foot stands within 0.8 tiles
// of a bigger object or under a tree's crown (toon.ts `aoLow`); O3 every kind casts and takes shadows in full quality (light: the
// trees, bushes and rocks); O4 the dappled crown shadow is the leaf-cell crown's (design4 §A2.5, unit C1b); O5 is O2 and O3 together;
// O6 the sunward rim of toon.ts. The numbers here are the contract's; tools/admin/diorama/kitSheet.ts and junction.py measure them.
import * as THREE from 'three';
import type { GeoItem } from './instances';
import { SPEC, VARIANTS, heightOf, kindGeo, type Kind } from './kit/variants';

/** O1: the disc's radius is this times the foot's reach plus DISC_PAD tiles. */
export const DISC_REACH = 1.1;
export const DISC_PAD = 0.1;
/** O1: darkness of the disc's centre (share taken off what lies under it), smallest and largest foot. */
export const DISC_DARK: readonly [number, number] = [0.25, 0.35];
/** O1: the foot reach (tiles) at which the disc reaches its full darkness. */
const DISC_FULL_AT = 0.6;
/** O2: how near (tiles) a foot must stand to a bigger object's foot rim to take the extra contact shade. */
export const AO_NEAR = 0.8;
/** O2: the extra shade of the lowest 30 % (full to 25 %, gone at 35 % of the height, toon.ts; share of the lit colour, linear; ≈ 15–25 % L* on screen). */
export const AO_EXTRA = 0.46;
/** O5 (design4 §A3: under a canopy L* ≤ 0.85 × in the open): an object whose foot stands under a taller tree's crown loses this
 *  share of its whole colour (≈ 12 % L*; the tree pairs read 0.94–0.99 with O2 + O3 alone, C1a: the crown's cast shadow falls on
 *  the receiver's sun-facing back, unseen from the camera), and its lowest 30 % then only AO_LOW_UNDER more (O2 stays 15–25 %). */
export const AO_UNDER = 0.3;
export const AO_LOW_UNDER = 0.1;
/** Kinds without a contact disc: a leaf lying flat on water, and the grass tufts and flowers (a disc under a 0.2-tile tuft does not
 *  read, and hundreds of them cost the frame's triangle budget, design2 §A6). */
const NO_DISC: ReadonlySet<Kind> = new Set<Kind>(['lily', 'grass', 'flower']);

const reachCache = new Map<string, { foot: number; crown: number; height: number }>();

/** A kind's variant measured: the foot's reach (farthest vertex from the axis in its lowest 10 %, at least 0.15 tiles), the widest reach
 *  (what a crown covers) and the height, tiles at size 1. */
export function reachOf(kind: Kind, v: number): { foot: number; crown: number; height: number } {
  const key = `${kind}:${v}`;
  let m = reachCache.get(key);
  if (m) return m;
  const g = kindGeo(kind, v);
  const height = heightOf(g);
  const low = Math.max(0.1 * height, Math.min(height, 0.15));
  const p = g.getAttribute('position');
  let foot = 0;
  let crown = 0;
  for (let i = 0; i < p.count; i += 1) {
    const r = Math.hypot(p.getX(i), p.getZ(i));
    crown = Math.max(crown, r);
    if (p.getY(i) <= low) foot = Math.max(foot, r);
  }
  m = { foot: Math.max(0.05, foot), crown, height };
  reachCache.set(key, m);
  return m;
}

/** O1: the disc's radius for a foot reach (tiles). */
export const discRadius = (footReach: number) => DISC_REACH * footReach + DISC_PAD;

/** O1: the disc centre's darkness for a foot reach: DISC_DARK[0] for the smallest, DISC_DARK[1] from DISC_FULL_AT up. */
export function discDark(footReach: number): number {
  const t = Math.min(1, Math.max(0, footReach / DISC_FULL_AT));
  return DISC_DARK[0] + (DISC_DARK[1] - DISC_DARK[0]) * t;
}

/** O1: the disc's darkness at a share `r` of its radius (smooth to 0 at the rim, so no hard edge). */
export function discAt(dark: number, r: number): number {
  const s = Math.min(1, Math.max(0, 1 - r));
  return dark * s * s * (3 - 2 * s);
}

/** O3: whether a kind casts the sun's shadow (full quality: every kind; light: the trees, bushes and rocks). */
export function castsShadow(kind: Kind, light: boolean): boolean {
  return !light || !!SPEC[kind].tree || kind === 'rock';
}

const sizeOf = (it: GeoItem) => it.size ?? 1;

/**
 * O2: the extra contact shade of each item (0 or AO_EXTRA): its foot within AO_NEAR tiles of the foot rim of a taller object, or
 * under the crown of a taller tree (inside its crown's reach). Neighbours are found through a tile hash, so a whole area stays
 * linear.
 */
export function aoOf(items: readonly GeoItem[]): number[] {
  const cell = 3;
  const hash = new Map<string, number[]>();
  const info = items.map((it) => {
    const m = reachOf(it.kind, it.v % VARIANTS);
    const s = sizeOf(it);
    return { foot: m.foot * s, crown: SPEC[it.kind].tree?.trunk ? m.crown * s : 0, height: m.height * s };
  });
  items.forEach((it, i) => {
    const k = `${Math.floor(it.x / cell)},${Math.floor(it.z / cell)}`;
    const l = hash.get(k);
    if (l) l.push(i);
    else hash.set(k, [i]);
  });
  return items.map((it, i) => {
    const me = info[i]!;
    const cx = Math.floor(it.x / cell);
    const cz = Math.floor(it.z / cell);
    for (let dz = -1; dz <= 1; dz += 1)
      for (let dx = -1; dx <= 1; dx += 1)
        for (const j of hash.get(`${cx + dx},${cz + dz}`) ?? []) {
          if (j === i) continue;
          const o = info[j]!;
          if (o.height <= me.height) continue;
          const d = Math.hypot(items[j]!.x - it.x, items[j]!.z - it.z);
          if (d - o.foot <= AO_NEAR || d < o.crown) return AO_EXTRA;
        }
    return 0;
  });
}

/** O5: the whole-body shade of each item (AO_UNDER under a taller tree's crown, else 0). */
export function underOf(items: readonly GeoItem[]): number[] {
  const cell = 4;
  const hash = new Map<string, number[]>();
  const info = items.map((it) => {
    const m = reachOf(it.kind, it.v % VARIANTS);
    const s = sizeOf(it);
    return { crown: SPEC[it.kind].tree?.trunk ? m.crown * s : 0, height: m.height * s };
  });
  items.forEach((it, i) => {
    const k = `${Math.floor(it.x / cell)},${Math.floor(it.z / cell)}`;
    const l = hash.get(k);
    if (l) l.push(i);
    else hash.set(k, [i]);
  });
  return items.map((it, i) => {
    const cx = Math.floor(it.x / cell);
    const cz = Math.floor(it.z / cell);
    for (let dz = -1; dz <= 1; dz += 1)
      for (let dx = -1; dx <= 1; dx += 1)
        for (const j of hash.get(`${cx + dx},${cz + dz}`) ?? []) {
          const o = info[j]!;
          if (j === i || o.height <= info[i]!.height || !o.crown) continue;
          if (Math.hypot(items[j]!.x - it.x, items[j]!.z - it.z) < o.crown) return AO_UNDER;
        }
    return 0;
  });
}

const DISC_VERT = /* glsl */ `
attribute float aDark;
varying float vDark;
varying vec2 vP;
void main() {
  vDark = aDark;
  vP = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
}`;
const DISC_FRAG = /* glsl */ `
varying float vDark;
varying vec2 vP;
void main() {
  float s = clamp(1. - length(vP), 0., 1.);
  float k = 1. - vDark * s * s * (3. - 2. * s);
  gl_FragColor = vec4(vec3(k), 1.);
}`;

let discMat: THREE.ShaderMaterial | null = null;
let discGeo: THREE.BufferGeometry | null = null;

/** The disc's material: multiplies what is drawn under it (dst × src), no depth write, drawn before the other see-through things. */
export function discMaterial(): THREE.ShaderMaterial {
  if (discMat) return discMat;
  discMat = new THREE.ShaderMaterial({
    vertexShader: DISC_VERT,
    fragmentShader: DISC_FRAG,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.ZeroFactor,
    blendDst: THREE.SrcColorFactor,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  return discMat;
}

/** How high over the ground a disc lies (tiles). */
const LIFT = 0.015;

/**
 * O1: the contact discs of the items (bare inner crowns and lilies have none), one instanced draw. `groundAt` gives the ground's
 * height under a foot (default: the item's foot y plus its sink, i.e. flat ground at y = 0 for the sheet).
 */
export function contactDiscs(items: readonly GeoItem[], groundAt?: (x: number, z: number) => number): THREE.InstancedMesh {
  // Eight sides: the darkness is ~0 at the chords (r ≥ 0.92), so the polygon never shows.
  if (!discGeo) discGeo = new THREE.CircleGeometry(1, 8).rotateX(-Math.PI / 2);
  const list = items.filter((it) => !it.bare && !NO_DISC.has(it.kind));
  const mesh = new THREE.InstancedMesh(discGeo, discMaterial(), Math.max(1, list.length));
  mesh.count = list.length;
  const dark = new Float32Array(Math.max(1, list.length));
  const m = new THREE.Matrix4();
  list.forEach((it, i) => {
    const foot = reachOf(it.kind, it.v % VARIANTS).foot * sizeOf(it);
    const r = discRadius(foot);
    const y = (groundAt ? groundAt(it.x, it.z) : 0) + LIFT;
    m.makeScale(r, 1, r).setPosition(it.x, y, it.z);
    mesh.setMatrixAt(i, m);
    dark[i] = discDark(foot);
  });
  // Its own geometry wrapper: the instanced darkness lives on it, the circle's buffers are shared.
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', discGeo.getAttribute('position'));
  g.setIndex(discGeo.index);
  g.setAttribute('aDark', new THREE.InstancedBufferAttribute(dark, 1));
  mesh.geometry = g;
  mesh.name = 'geo-contact';
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.renderOrder = -1;
  mesh.frustumCulled = false;
  return mesh;
}
