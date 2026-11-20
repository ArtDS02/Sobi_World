// Many copies of the object kit (docs/agent-loop/forest-3d/design.md §A): one InstancedMesh per kind × variant × culling chunk of 12
// tiles, each copy with its seeded turn (0–2π), lean (±4°), size (0.85–1.15) and colour (±6 %, `instanceColor`), its ink shell
// sharing the copies' matrices. The shell is drawn from a welded copy of the body (one normal per corner), so a box or a folded
// face keeps a closed outline. Materials are shared per kind × variant (the wind needs the variant's height).
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CHEST_OPEN, chestParts } from './kit/chest';
import { rngOf } from './kit/shape';
import type { Lod } from './kit/tree';
import { SPEC, VARIANTS, heightOf, kindGeo, seedOf, type Kind } from './kit/variants';
import { outlineMaterial } from './outline';
import { toonMaterial } from './toon';
import type { WindUniforms } from './wind';

/** Side of a culling chunk, tiles. */
const CHUNK = 12;

/** One placed copy: kind, variant, foot (world units, y = ground), seed of its turn / lean / size / colour. */
export interface GeoItem {
  kind: Kind;
  v: number;
  x: number;
  y: number;
  z: number;
  seed: number;
  /** A fixed turn instead of the seeded one (radians). */
  yaw?: number;
  /** A fixed size instead of the seeded one (the scene's placement rules, geo/placeRules.ts). */
  size?: number;
  /** Standing straight, without the seeded lean (a landmark tree). */
  still?: boolean;
  /** A plain copy (kit/variants.ts `LOD_KINDS`, 0 full): a tree of the packed wood or the margin woods. */
  lod?: Lod;
  /** No ink shell (a tree whose outline its neighbours hide). */
  bare?: boolean;
}

const bodies = new Map<string, THREE.Material>();
const shells = new Map<string, THREE.Material>();
const welded = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();

/** The lit toon material of a kind's variant (white base, the colour is in the vertices). */
export function kindMaterial(u: WindUniforms, kind: Kind, v: number): THREE.Material {
  const key = `${kind}:${v % VARIANTS}`;
  let m = bodies.get(key);
  if (!m) {
    const s = SPEC[kind];
    const mat = toonMaterial(u, { color: 0xffffff, vertexColors: true, bend: s.bend, height: heightOf(kindGeo(kind, v)), underside: s.underside });
    if (s.twoSided) {
      // A thin leaf drawn from both sides would shade itself in its own shadow map: it casts from its front faces only.
      mat.side = THREE.DoubleSide;
      mat.shadowSide = THREE.FrontSide;
    }
    bodies.set(key, (m = mat));
  }
  return m;
}

/** The ink shell's material of a kind's variant. */
export function shellMaterial(u: WindUniforms, kind: Kind, v: number): THREE.Material {
  const key = `${kind}:${v % VARIANTS}`;
  let m = shells.get(key);
  if (!m) shells.set(key, (m = outlineMaterial(u, SPEC[kind].ink, SPEC[kind].bend, heightOf(kindGeo(kind, v)), SPEC[kind].inkPx)));
  return m;
}

/** The body welded at shared corners with averaged normals: what the shell pushes out. */
export function shellGeo(g: THREE.BufferGeometry): THREE.BufferGeometry {
  let w = welded.get(g);
  if (!w) {
    const bare = new THREE.BufferGeometry();
    bare.setAttribute('position', g.getAttribute('position').clone());
    w = mergeVertices(bare, 1e-4);
    w.computeVertexNormals();
    w.boundingSphere = g.boundingSphere;
    welded.set(g, w);
  }
  return w;
}

/** The seeded placement of a copy: turn, lean ±4°, size 0.85–1.15, and its colour factor (±6 %). */
export function placement(it: GeoItem, m: THREE.Matrix4, c: THREE.Color) {
  const r = rngOf(it.seed);
  const yaw = it.yaw ?? r() * Math.PI * 2;
  const seededLean = ((r() * 2 - 1) * 4 * Math.PI) / 180;
  const lean = it.still ? 0 : seededLean;
  const leanDir = r() * Math.PI * 2;
  const seeded = 0.85 + r() * 0.3;
  const size = it.size ?? seeded;
  const k = 1 + (r() * 2 - 1) * 0.06;
  const q = new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(Math.cos(leanDir), 0, Math.sin(leanDir)), lean)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
  m.compose(new THREE.Vector3(it.x, it.y, it.z), q, new THREE.Vector3(size, size, size));
  c.setRGB(k * (1 + (r() - 0.5) * 0.03), k, k * (1 + (r() - 0.5) * 0.03));
}

/** Copies in culling chunks, by kind × variant; `light` drops the small kinds' shadows. */
export function geoBatch(items: readonly GeoItem[], u: WindUniforms, light = false): THREE.Group {
  const group = new THREE.Group();
  group.name = 'geo-batch';
  const by = new Map<string, GeoItem[]>();
  for (const it of items) {
    const key = `${it.kind}|${it.v % VARIANTS}|${it.lod ?? 0}${it.bare ? 1 : 0}|${Math.floor(it.x / CHUNK)},${Math.floor(it.z / CHUNK)}`;
    const list = by.get(key);
    if (list) list.push(it);
    else by.set(key, [it]);
  }
  const m = new THREE.Matrix4();
  const c = new THREE.Color();
  for (const list of by.values()) {
    const { kind, v, lod, bare } = list[0]!;
    const geo = kindGeo(kind, v, lod);
    const body = new THREE.InstancedMesh(geo, kindMaterial(u, kind, v), list.length);
    list.forEach((it, i) => {
      placement(it, m, c);
      body.setMatrixAt(i, m);
      body.setColorAt(i, c);
    });
    // Tufts, flowers, mushrooms and ferns cast no shadow (too small to read, or under the trees' own). A bare plain crown (inside
    // the packed wood) throws its shadow only onto its neighbours' crowns: it casts none, the wood's edge trees do.
    // Light quality: a plain crown casts none either.
    body.castShadow = SPEC[kind].bigShadow && !bare && !(light && lod);
    body.receiveShadow = true;
    body.computeBoundingSphere();
    if (body.boundingSphere) body.boundingSphere.radius += 0.5;
    group.add(body);
    if (SPEC[kind].shell && !bare) group.add(shellOf(body, shellGeo(geo), shellMaterial(u, kind, v)));
  }
  return group;
}

/** The shell of an instanced body: the welded geometry, the body's matrices, no shadow. */
function shellOf(body: THREE.InstancedMesh, geo: THREE.BufferGeometry, mat: THREE.Material): THREE.InstancedMesh {
  const shell = new THREE.InstancedMesh(geo, mat, body.count);
  shell.instanceMatrix = body.instanceMatrix;
  shell.boundingSphere = body.boundingSphere;
  shell.castShadow = false;
  shell.receiveShadow = false;
  return shell;
}

/** One kind's variant as a plain object (body + shell), its foot at the origin (the turntable, a single prop). */
export function kindObject(u: WindUniforms, kind: Kind, v: number): THREE.Group {
  const g = new THREE.Group();
  const geo = kindGeo(kind, v);
  const body = new THREE.Mesh(geo, kindMaterial(u, kind, v));
  body.castShadow = true;
  body.receiveShadow = true;
  body.name = 'body';
  g.add(body);
  if (SPEC[kind].shell) {
    const shell = new THREE.Mesh(shellGeo(geo), shellMaterial(u, kind, v));
    shell.name = 'shell';
    g.add(shell);
  }
  return g;
}

/** A chest that opens: body and lid (turned about its hinge), each with its shell. `setChestOpen` turns the lid. */
export function chestObject(u: WindUniforms, seed = seedOf('chest', 0)): THREE.Group {
  const parts = chestParts(rngOf(seed));
  const g = new THREE.Group();
  g.name = 'geo-chest';
  const mat = toonMaterial(u, { color: 0xffffff, vertexColors: true });
  const ink = outlineMaterial(u, SPEC.chest.ink);
  const hinge = new THREE.Group();
  hinge.name = 'hinge';
  hinge.position.copy(parts.hinge);
  for (const [geo, into] of [
    [parts.body, g],
    [parts.lid, hinge],
  ] as const) {
    const body = new THREE.Mesh(geo, mat);
    body.castShadow = true;
    body.receiveShadow = true;
    into.add(body, new THREE.Mesh(shellGeo(geo), ink));
  }
  g.add(hinge);
  return g;
}

/** Opens or shuts a chest made by `chestObject`. */
export function setChestOpen(chest: THREE.Object3D, open: boolean) {
  const hinge = chest.getObjectByName('hinge');
  if (hinge) hinge.rotation.x = open ? CHEST_OPEN : 0;
}
