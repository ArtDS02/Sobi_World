// Many copies of the object kit (docs/agent-loop/forest-3d/design.md §A): one InstancedMesh per kind × variant × culling chunk of 12
// tiles, each copy with its seeded turn (0–2π), lean (±4°), size (0.85–1.15) and colour (±6 %, `instanceColor`), its ink shell
// sharing the copies' matrices. The shell is drawn from a welded copy of the body (one normal per corner), so a box or a folded
// face keeps a closed outline. Materials are shared per kind × variant (the wind needs the variant's height).
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CHEST_OPEN, chestParts } from './kit/chest';
import { lookdevTones } from './kit/crown';
import { rngOf } from './kit/shape';
import type { Lod } from './kit/tree';
import { LOD_KINDS, SPEC, VARIANTS, heightOf, kindGeo, seedOf, type Kind } from './kit/variants';
import { TRUNK_INK_PX, outlineMaterial, trunkInk } from './outline';
import { AO_LOW_UNDER, castsShadow } from './overlap';
import { PALETTE } from './palette';
import { puffShell } from './puffShader';
import { puffDepthMaterial, toonMaterial } from './toon';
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
  /** O2 (overlap.ts `aoOf`): the extra contact shade of the lowest 30 %, 0 = none. */
  ao?: number;
  /** O5 (overlap.ts `underOf`): the whole-body shade under a taller tree's crown, 0 = none. */
  under?: number;
}

/** Materials per wind clock (a rebuilt view brings its own uniforms: a material cached for an older view would read a clock that
 *  no longer runs, and the woods would stand still — U3c v2 found the crowns frozen after the lab's rebuild), then kind × variant. */
const bodiesOf = new WeakMap<WindUniforms, Map<string, THREE.Material>>();
const shellsOf = new WeakMap<WindUniforms, Map<string, THREE.Material>>();
const cacheOf = (w: WeakMap<WindUniforms, Map<string, THREE.Material>>, u: WindUniforms) => {
  let m = w.get(u);
  if (!m) w.set(u, (m = new Map()));
  return m;
};
const welded = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();

/** The inner ink's strength per lookdev kind: the L5 pictures' small saplings and bushes draw it fainter (innerInk measured ≈ 0). */
const PUFF_INK_K: Partial<Record<string, number>> = { sapling: 0.22, bush: 0.2, bushL: 0.2 };

/** The lit toon material of a kind's variant (white base, the colour is in the vertices); `ao` reads the copies' `aoLow`; `rim`
 *  off for a plain copy (Lod ≥ 1); a stacked-puff crown (design5 §A2) takes its lookdev tones, `plain` without the band noise
 *  (Lod ≥ 1, light quality). */
export function kindMaterial(u: WindUniforms, kind: Kind, v: number, ao = false, rim = true, plain = false): THREE.Material {
  const look = SPEC[kind].look;
  const key = `${kind}:${v % VARIANTS}${ao ? ':ao' : ''}${rim ? '' : ':plain'}${look && plain ? ':smooth' : ''}`;
  const bodies = cacheOf(bodiesOf, u);
  let m = bodies.get(key);
  if (!m) {
    const s = SPEC[kind];
    const g = kindGeo(kind, v);
    if (!g.boundingBox) g.computeBoundingBox();
    const puff = look ? { ...lookdevTones(look), width: g.boundingBox!.max.x - g.boundingBox!.min.x, plain, inkK: PUFF_INK_K[look] ?? 1 } : undefined;
    const mat = toonMaterial(u, { color: 0xffffff, vertexColors: true, bend: s.bend, height: heightOf(g), underside: s.underside, soft: !!s.tree, ao, rim, puff });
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
  const shells = cacheOf(shellsOf, u);
  let m = shells.get(key);
  if (!m) {
    const s = SPEC[kind];
    const ink = s.tree ? { exact: true, trunk: s.tree.trunk ? { color: trunkInk(), px: TRUNK_INK_PX } : undefined } : {};
    const mat = outlineMaterial(u, s.ink, s.bend, heightOf(kindGeo(kind, v)), s.inkPx, ink);
    // A stacked-puff crown's shell keeps only a band of its ink width outside each ball's cut rim (puffShader.ts).
    if (s.look) puffShell(mat, s.inkPx);
    shells.set(key, (m = mat));
  }
  return m;
}

/** The body welded at shared corners with averaged normals: what the shell pushes out. */
export function shellGeo(g: THREE.BufferGeometry): THREE.BufferGeometry {
  let w = welded.get(g);
  if (!w) {
    const bare = new THREE.BufferGeometry();
    bare.setAttribute('position', g.getAttribute('position').clone());
    // The crown / trunk mark (a tree's two-tone ink, outline.ts): a crown and its trunk never weld into one shell.
    const lump = g.getAttribute('lump');
    if (lump) bare.setAttribute('lump', lump.clone());
    // A puff crown's centres and rims: the shell is cut like the body (one ball's corners still weld, they share them).
    for (const name of ['puffC', 'puffInfo']) {
      const a = g.getAttribute(name);
      if (a) bare.setAttribute(name, a.clone());
    }
    w = mergeVertices(bare, 1e-4);
    w.computeVertexNormals();
    w.boundingSphere = g.boundingSphere;
    welded.set(g, w);
  }
  return w;
}

/** A crown's hue turn (degrees) as a colour factor: the palette's mid crown green turned by `deg` over the same green. */
function hueFactor(deg: number): THREE.Color {
  const base = new THREE.Color(PALETTE.crownMid[0]);
  const hsl = { h: 0, s: 0, l: 0 };
  base.getHSL(hsl);
  const turned = new THREE.Color().setHSL((hsl.h + deg / 360 + 1) % 1, hsl.s, hsl.l);
  return new THREE.Color(turned.r / base.r, turned.g / base.g, turned.b / base.b);
}

/** The seeded placement of a copy: turn, lean ±4°, size 0.85–1.15, and its colour factor (±6 %; a tree's ±5 % and its hue ±4°
 *  between yellow-green and blue-green, design5 §A4: the lookdev tones' ΔE kept). */
export function placement(it: GeoItem, m: THREE.Matrix4, c: THREE.Color) {
  const r = rngOf(it.seed);
  const yaw = it.yaw ?? r() * Math.PI * 2;
  const seededLean = ((r() * 2 - 1) * 4 * Math.PI) / 180;
  const lean = it.still ? 0 : seededLean;
  const leanDir = r() * Math.PI * 2;
  const seeded = 0.85 + r() * 0.3;
  const size = it.size ?? seeded;
  const tree = !!SPEC[it.kind].tree;
  const k = 1 + (r() * 2 - 1) * (tree ? 0.05 : 0.06);
  const q = new THREE.Quaternion()
    .setFromAxisAngle(new THREE.Vector3(Math.cos(leanDir), 0, Math.sin(leanDir)), lean)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
  m.compose(new THREE.Vector3(it.x, it.y, it.z), q, new THREE.Vector3(size, size, size));
  c.setRGB(k * (1 + (r() - 0.5) * 0.03), k, k * (1 + (r() - 0.5) * 0.03));
  if (tree) c.multiply(hueFactor((r() * 2 - 1) * 4));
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
    const ao = list.some((it) => (it.ao ?? 0) > 0 || (it.under ?? 0) > 0);
    const body = new THREE.InstancedMesh(ao ? withAo(geo, list) : geo, kindMaterial(u, kind, v, ao, !lod, !!lod || light), list.length);
    if (SPEC[kind].look) body.customDepthMaterial = puffDepthMaterial();
    body.name = `${kind}|lod${lod ?? 0}${bare ? '|bare' : ''}`;
    list.forEach((it, i) => {
      placement(it, m, c);
      body.setMatrixAt(i, m);
      body.setColorAt(i, c);
    });
    // design4 O3: in full quality every kind casts (light: the trees, bushes and rocks). A bare plain crown (inside the packed wood)
    // throws its shadow only onto its neighbours' crowns: it casts none, the wood's edge trees do. Light: a plain crown none either.
    body.castShadow = castsShadow(kind, light) && !bare && !(light && lod);
    body.receiveShadow = true;
    body.computeBoundingSphere();
    if (body.boundingSphere) body.boundingSphere.radius += 0.5;
    group.add(body);
    // A crown's (or a fern's) shadow is cast by its next plainer copy (Lod + 1): a soft shadow shows no knobs, the crown's own triangles drawn a
    // second time for the sun would cost a third of the frame (U3c v2 Chỉ đạo 1).
    if (body.castShadow && (lod ?? 0) < 2 && LOD_KINDS.includes(kind)) {
      body.castShadow = false;
      // A fern's shadow (design4 O3: every kind casts in full quality) from its one-frond copy: within the frame's budget.
      group.add(shadowProxy(body, kindGeo(kind, v, kind === 'fern' ? 2 : (((lod ?? 0) + 1) as Lod))));
    }
    if (SPEC[kind].shell && !bare) group.add(Object.assign(shellOf(body, shellGeo(geo), shellMaterial(u, kind, v)), { name: `${body.name}|shell` }));
  }
  return group;
}

/** The body's geometry with the copies' O2 shade (`aoLow`, one per copy): the kit's buffers shared, only the wrapper is new. */
function withAo(geo: THREE.BufferGeometry, list: readonly GeoItem[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  for (const [name, attr] of Object.entries(geo.attributes)) g.setAttribute(name, attr);
  g.setIndex(geo.index);
  g.boundingBox = geo.boundingBox;
  g.boundingSphere = geo.boundingSphere;
  // Under a crown the lowest 30 % takes AO_LOW_UNDER on top of the whole-body shade (overlap.ts O5), else its O2 shade.
  g.setAttribute('aoLow', new THREE.InstancedBufferAttribute(Float32Array.from(list, (it) => ((it.under ?? 0) > 0 && (it.ao ?? 0) > 0 ? AO_LOW_UNDER : (it.ao ?? 0))), 1));
  g.setAttribute('aoBody', new THREE.InstancedBufferAttribute(Float32Array.from(list, (it) => it.under ?? 0), 1));
  return g;
}

const proxyGeos = new Map<THREE.BufferGeometry, THREE.BufferGeometry>();
const proxyMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });

/**
 * A copy drawn only into the sun's shadow map: the plain geometry with the body's matrices. Its draw range is empty except while the
 * shadow pass draws it (three's onBeforeShadow / onAfterShadow), so the camera's pass skips it (no triangles).
 */
function shadowProxy(body: THREE.InstancedMesh, plain: THREE.BufferGeometry): THREE.InstancedMesh {
  let geo = proxyGeos.get(plain);
  if (!geo) {
    geo = new THREE.BufferGeometry();
    geo.setAttribute('position', plain.getAttribute('position'));
    // A puff crown's shadow lets round sun spots through (design5 §A5, toon.ts puffDepthMaterial).
    // and is cut ball by ball like the body (puffC).
    for (const name of ['puffInfo', 'puffC']) {
      const a = plain.getAttribute(name);
      if (a) geo.setAttribute(name, a);
    }
    if (plain.index) geo.setIndex(plain.index);
    geo.setDrawRange(0, 0);
    proxyGeos.set(plain, geo);
  }
  const g = geo;
  const proxy = new THREE.InstancedMesh(g, proxyMat, body.count);
  proxy.instanceMatrix = body.instanceMatrix;
  proxy.boundingSphere = body.boundingSphere;
  proxy.castShadow = true;
  proxy.receiveShadow = false;
  if (g.getAttribute('puffInfo')) proxy.customDepthMaterial = puffDepthMaterial();
  proxy.name = `${body.name}|shadow`;
  proxy.onBeforeShadow = () => g.setDrawRange(0, Infinity);
  proxy.onAfterShadow = () => g.setDrawRange(0, 0);
  return proxy;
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
  if (SPEC[kind].look) body.customDepthMaterial = puffDepthMaterial();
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
