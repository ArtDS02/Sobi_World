// The one-mass trees of the object kit (docs/agent-loop/forest-3d/design3-trees.md §D): every crown (oak, grove, canopy, bush) is
// one connected mesh, its normals stay near the envelope's (≤ 25° on average), it carries 60–90 bump centres and is the same for
// the same seed; the triangle budgets by kind × Lod; the tree group's silhouette bands never overlap; the pine is slender on screen;
// the soft toon ramp (dark step ≥ 0.6, smooth changes) leaves the crisp ramp as it was; the trees' ink is fine and green; and the
// variants of each kind differ in silhouette (game-pitch raster, same height, bottom centres aligned).
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { describe, expect, it } from 'vitest';
import { PITCH } from '../../src/areas/adventure/scene/diorama/followCam';
import { crownMesh, crownTones, seededLobes } from '../../src/areas/adventure/scene/diorama/geo/kit/crown';
import { rngOf, trianglesOf } from '../../src/areas/adventure/scene/diorama/geo/kit/shape';
import { SPEC, TREE_KINDS, VARIANTS, kindGeo, type Kind } from '../../src/areas/adventure/scene/diorama/geo/kit/variants';
import { TREE_INK_PX, outlineMaterial, treeInk, trunkInk } from '../../src/areas/adventure/scene/diorama/geo/outline';
import { SOFT_DARK, TOON_STEPS, toonRamp } from '../../src/areas/adventure/scene/diorama/geo/toon';
import { drawOf, NEAR_TILES } from '../../src/areas/adventure/scene/diorama/geo/dressGeo';
import { geoBatch, kindMaterial } from '../../src/areas/adventure/scene/diorama/geo/instances';
import { latticeCentres } from '../../src/areas/adventure/scene/diorama/geo/kit/crown';
import { NEAR } from '../../src/areas/adventure/scene/diorama/geo/kit/tree';
import type { GeoPlace } from '../../src/areas/adventure/scene/diorama/geo/placeRules';
import type { Grid } from '../../src/areas/adventure/scene/diorama/field';

const u = { uTime: { value: 0 }, uWind: { value: 0 } };

/** Connected pieces of the crown's triangles (lump > 0), welded by position. */
function crownPieces(g: THREE.BufferGeometry): number {
  const pos = g.getAttribute('position');
  const lump = g.getAttribute('lump');
  const keep: number[] = [];
  for (let t = 0; t < pos.count / 3; t += 1) if (lump.getX(t * 3) > 0) for (let k = 0; k < 3; k += 1) keep.push(pos.getX(t * 3 + k), pos.getY(t * 3 + k), pos.getZ(t * 3 + k));
  const bare = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(keep, 3));
  const w = mergeVertices(bare, 1e-4);
  const idx = w.index!;
  const parent = Array.from({ length: w.getAttribute('position').count }, (_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i]!)));
  for (let i = 0; i < idx.count; i += 3) {
    const a = find(idx.getX(i));
    parent[find(idx.getX(i + 1))] = a;
    parent[find(idx.getX(i + 2))] = a;
  }
  return new Set(parent.map((_, i) => find(i))).size;
}

describe('geo trees: one-mass crowns', () => {
  it.each(['oak', 'grove', 'canopy', 'bush'] as const)('%s: the crown is one connected piece', (kind) => {
    for (let v = 0; v < VARIANTS; v += 1) expect(crownPieces(kindGeo(kind, v)), `${kind} ${v}`).toBe(1);
  });

  it('keeps the normals near the envelope, carries 60–90 bumps, the same for the same seed', () => {
    for (let s = 1; s <= 6; s += 1) {
      const build = () => crownMesh(rngOf(s), { lod: 0, lobes: seededLobes(rngOf(s * 7), 3 + (s % 3), { top: s % 2 === 0 }), bumps: 60 + s * 5, floor: -0.7, size: new THREE.Vector3(4, 4, 3.6), at: new THREE.Vector3(0, 1, 0), tones: crownTones() });
      const c = build();
      expect(c.bumps).toBeGreaterThanOrEqual(60);
      expect(c.bumps).toBeLessThanOrEqual(90);
      const nor = c.geo.getAttribute('normal');
      let sum = 0;
      for (let i = 0; i < nor.count; i += 1) {
        const d = nor.getX(i) * c.envNormal[i * 3]! + nor.getY(i) * c.envNormal[i * 3 + 1]! + nor.getZ(i) * c.envNormal[i * 3 + 2]!;
        sum += Math.acos(Math.min(1, Math.max(-1, d)));
      }
      expect((sum / nor.count) * (180 / Math.PI)).toBeLessThanOrEqual(25);
      expect(Array.from(build().geo.getAttribute('position').array)).toEqual(Array.from(c.geo.getAttribute('position').array));
    }
  });

  it('keeps the budgets by kind and Lod', () => {
    // U3c v2 Chỉ đạo 1–2: the full crowns carry the toothed rim (≈ 2 064), the plain copies stay as they were.
    const max: Partial<Record<Kind, readonly number[]>> = { oak: [2100, 420, 140], canopy: [2100, 420, 140], grove: [2100], pine: [900], bush: [750, 420, 140] };
    for (const [kind, caps] of Object.entries(max) as [Kind, number[]][])
      for (let v = 0; v < VARIANTS; v += 1) caps.forEach((cap, lod) => expect(trianglesOf(kindGeo(kind, v, lod as 0 | 1 | 2)), `${kind} ${v} lod ${lod}`).toBeLessThanOrEqual(cap));
  });

  it('keeps the tree group in bands of their own, the pine slender on screen', () => {
    const bands = TREE_KINDS.map((k) => SPEC[k].aspect).sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < bands.length; i += 1) expect(bands[i]![0]).toBeGreaterThan(bands[i - 1]![1]);
    for (let v = 0; v < VARIANTS; v += 1) {
      const b = screenBox(kindGeo('pine', v));
      expect(b.w / b.h, `pine ${v}`).toBeGreaterThanOrEqual(0.52);
      expect(b.w / b.h, `pine ${v}`).toBeLessThanOrEqual(0.65);
    }
  });
});

describe('geo trees: the near crowns and the frame budget (U3c v2)', () => {
  it('a near crown puts its knobs on its own mesh corners (the lattice divides the mesh)', () => {
    for (const n of Object.values(NEAR)) {
      expect((n.detail + 1) % (n.lattice + 1), JSON.stringify(n)).toBe(0);
      const centres = latticeCentres(n.lattice);
      const mesh = latticeCentres(n.detail);
      for (const c of centres) expect(Math.min(...mesh.map((m) => m.distanceTo(c)))).toBeLessThan(1e-4);
    }
  });

  it('the full crown only by the walkable ground; the inner wood the plainest; a landmark always full', () => {
    const cols = 20;
    const rows = 20;
    const blocked = new Uint8Array(cols * rows).fill(1);
    blocked[10 * cols + 10] = 0;
    const g = { cols, rows, blocked } as unknown as Grid;
    const at = (x: number, extra: Partial<GeoPlace> = {}) => ({ kind: 'oak', x: x + 0.5, z: 10.5, tile: 10 * cols + x, deep: true, ...extra }) as GeoPlace;
    expect(drawOf(at(10 + NEAR_TILES), g).lod).toBe(0);
    expect(drawOf(at(10 + NEAR_TILES + 1), g)).toEqual({ lod: 1, bare: false });
    expect(drawOf(at(16, { landmark: true, kind: 'grove' }), g).lod).toBe(0);
    expect(drawOf(at(16, { inner: true }), g)).toEqual({ lod: 2, bare: true });
  });

  it('a full crown casts its shadow by its plain copy, drawn only in the shadow pass', () => {
    const u = { uTime: { value: 0 }, uWind: { value: 1 } };
    const group = geoBatch([{ kind: 'oak', v: 0, x: 1, y: 0, z: 1, seed: 7, lod: 0 }], u);
    const body = group.children.find((c) => c.name === 'oak|lod0') as THREE.InstancedMesh;
    const proxy = group.children.find((c) => c.name === 'oak|lod0|shadow') as THREE.InstancedMesh;
    expect(body.castShadow).toBe(false);
    expect(proxy.castShadow).toBe(true);
    expect(proxy.geometry.drawRange.count).toBe(0);
    expect((proxy.geometry.index?.count ?? proxy.geometry.getAttribute('position').count) / 3).toBe(trianglesOf(kindGeo('oak', 0, 1)));
    expect(proxy.instanceMatrix).toBe(body.instanceMatrix);
  });

  it('a new wind clock gets its own materials (a rebuilt view never reads a stopped clock)', () => {
    const a = { uTime: { value: 0 }, uWind: { value: 1 } };
    const b = { uTime: { value: 0 }, uWind: { value: 1 } };
    expect(kindMaterial(a, 'oak', 0)).toBe(kindMaterial(a, 'oak', 0));
    expect(kindMaterial(a, 'oak', 0)).not.toBe(kindMaterial(b, 'oak', 0));
  });
});

describe('geo trees: toon and ink', () => {
  it('the soft ramp: a dark step ≥ 0.6, each change through ≥ 3 values; the crisp ramp unchanged', () => {
    const soft = toonRamp('soft').image.data as Uint8Array;
    const luma = (k: number) => (0.2126 * soft[k * 4]! + 0.7152 * soft[k * 4 + 1]! + 0.0722 * soft[k * 4 + 2]!) / 255;
    const n = soft.length / 4;
    expect(luma(0)).toBeGreaterThanOrEqual(0.6);
    expect(Math.min(...SOFT_DARK)).toBeGreaterThan(0.5);
    const values = Array.from({ length: n }, (_, k) => soft[k * 4 + 1]!);
    const steps = [SOFT_DARK[1] * 255, 0.82 * 255, 255];
    const between = (a: number, b: number) => values.filter((x) => x > a + 2 && x < b - 2).length;
    expect(between(steps[0]!, steps[1]!)).toBeGreaterThanOrEqual(3);
    expect(between(steps[1]!, steps[2]!)).toBeGreaterThanOrEqual(3);
    const hard = toonRamp('hard');
    expect(hard.magFilter).toBe(THREE.NearestFilter);
    const hv = new Set(Array.from(hard.image.data as Uint8Array).filter((_, i) => i % 4 === 0));
    expect([...hv].sort((a, b) => a - b)).toEqual(TOON_STEPS.map((s) => Math.round(s * 255)));
  });

  it('the trees ink fine and green (≤ 1.5 px, L* ≥ 12, chroma ≥ 10)', () => {
    const mat = outlineMaterial(u, treeInk(), 0, 4, TREE_INK_PX, { exact: true, trunk: { color: trunkInk(), px: 1 } });
    expect(TREE_INK_PX).toBeLessThanOrEqual(1.5);
    expect((mat.userData.ink as { px: number }).px).toBeLessThanOrEqual(1.5);
    for (const hex of [treeInk(), trunkInk()]) {
      const [L, a, b] = labOf(hex);
      expect(L).toBeGreaterThanOrEqual(12);
      expect(L).toBeLessThanOrEqual(30);
      if (hex === treeInk()) expect(Math.hypot(a, b)).toBeGreaterThanOrEqual(10);
    }
    for (const k of TREE_KINDS) expect(SPEC[k].inkPx).toBeLessThanOrEqual(1.5);
  });
});

describe('geo trees: variants differ', () => {
  it.each(['oak', 'grove', 'canopy', 'pine', 'bush'] as const)('%s: ≥ 3 of 4 variants with silhouette IoU ≤ 0.80 pairwise', (kind) => {
    const sil = Array.from({ length: VARIANTS }, (_, v) => raster(kindGeo(kind, v)));
    const ok = (set: number[]) => set.every((a, i) => set.slice(i + 1).every((b) => iou(sil[a]!, sil[b]!) <= 0.8));
    const triples = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]];
    expect(triples.some(ok), JSON.stringify(sil.map((a) => sil.map((b) => +iou(a, b).toFixed(2))))).toBe(true);
  });

  it('a bush is not a small oak (IoU ≤ 0.6)', () => {
    expect(iou(raster(kindGeo('bush', 0)), raster(kindGeo('oak', 0)))).toBeLessThanOrEqual(0.6);
  });
});

const cp = Math.cos(PITCH);
const sp = Math.sin(PITCH);
const screenY = (y: number, z: number) => y * cp - z * sp;

function screenBox(g: THREE.BufferGeometry) {
  const p = g.getAttribute('position');
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (let i = 0; i < p.count; i += 1) {
    const sy = screenY(p.getY(i), p.getZ(i));
    x0 = Math.min(x0, p.getX(i));
    x1 = Math.max(x1, p.getX(i));
    y0 = Math.min(y0, sy);
    y1 = Math.max(y1, sy);
  }
  return { x0, y0, w: x1 - x0, h: y1 - y0 };
}

const N = 96;

/** The game-pitch silhouette, scaled to N px tall, its foot (x = 0, the bottom centre of the trunk) at the bottom middle of a
 *  2N × N grid. */
function raster(g: THREE.BufferGeometry): Uint8Array {
  const b = screenBox(g);
  const k = (N - 1) / b.h;
  const cx = 0;
  const out = new Uint8Array(2 * N * N);
  const p = g.getAttribute('position');
  const at = (i: number) => [N + (p.getX(i) - cx) * k, (screenY(p.getY(i), p.getZ(i)) - b.y0) * k] as const;
  for (let t = 0; t < p.count; t += 3) {
    const [a, c, d] = [at(t), at(t + 1), at(t + 2)];
    const minX = Math.max(0, Math.floor(Math.min(a[0], c[0], d[0])));
    const maxX = Math.min(2 * N - 1, Math.ceil(Math.max(a[0], c[0], d[0])));
    const minY = Math.max(0, Math.floor(Math.min(a[1], c[1], d[1])));
    const maxY = Math.min(N - 1, Math.ceil(Math.max(a[1], c[1], d[1])));
    const area = (c[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (c[1] - a[1]);
    if (Math.abs(area) < 1e-9) continue;
    for (let y = minY; y <= maxY; y += 1)
      for (let x = minX; x <= maxX; x += 1) {
        const px = x + 0.5;
        const py = y + 0.5;
        const w0 = ((c[0] - px) * (d[1] - py) - (d[0] - px) * (c[1] - py)) / area;
        const w1 = ((d[0] - px) * (a[1] - py) - (a[0] - px) * (d[1] - py)) / area;
        if (w0 >= 0 && w1 >= 0 && w0 + w1 <= 1) out[y * 2 * N + x] = 1;
      }
  }
  return out;
}

function iou(a: Uint8Array, b: Uint8Array): number {
  let and = 0;
  let or = 0;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] && b[i]) and += 1;
    if (a[i] || b[i]) or += 1;
  }
  return or ? and / or : 0;
}

/** CIE L*a*b* of an sRGB hex. */
function labOf(hex: number): [number, number, number] {
  const lin = [16, 8, 0].map((s) => {
    const c = ((hex >> s) & 255) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const x = (0.4124564 * lin[0] + 0.3575761 * lin[1] + 0.1804375 * lin[2]) / 0.95047;
  const y = 0.2126729 * lin[0] + 0.7151522 * lin[1] + 0.072175 * lin[2];
  const z = (0.0193339 * lin[0] + 0.119192 * lin[1] + 0.9503041 * lin[2]) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}
