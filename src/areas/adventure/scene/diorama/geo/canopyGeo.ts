// The hidden nook's canopy in code-built geometry (docs/agent-loop/forest-3d/design.md §A "Vùng ẩn (E)", §B U3 PHẢI THẤY 4): a roof
// of round leaf lumps (the kit's dented blobs with radial normals, toon + ink like the woods) over every cover's rectangle, laid out
// by canopyLayout.ts so the camera sees no ground of the nook through it and the path north of it stays clear. Opaque while the
// leader is out; as the leader's foot tile comes within a tile of the rectangle it fades over 0.5 s (coverFade.ts) — variant A to
// nothing (then hidden, no shadow), variant B to a 15 % veil that keeps casting its dappled shadow (the shadow pass drops cells of a
// noise, so light falls through in spots). Only the fade blends: whole, the roof is opaque and writes depth like everything else;
// fading, a depth-only copy drawn first keeps the blend to the roof's front-most surface (one veil, not lumps stacked).
// The way in shows its ground under a lifted edge, with three small stones on the path leading in (no glow). Trunks: none of its
// own; the woods' trees on the rectangle's blocked tiles hold it up, and no trunk stands on a walkable tile.
import * as THREE from 'three';
import type { AreaMap } from '../../../logic/config/content';
import type { Grid } from '../field';
import { hash2 } from '../noise';
import { canopyLumps, archColumns, type Lump, type Rect } from './canopyLayout';
import { fadeTarget, newFade, stepFade, type CoverVariant } from './coverFade';
import { footY } from './dressGeo';
import { geoBatch, shellGeo, type GeoItem } from './instances';
import { blob, finish, lin, mix, part, rngOf, type Part } from './kit/shape';
import { outlineMaterial } from './outline';
import { PALETTE } from './palette';
import { toonMaterial } from './toon';
import { BEND, windPatch, type WindUniforms } from './wind';

/** Height the wind reads the roof's sway against (its lumps sit 2.2–4 high: the top bends most). */
const SWAY_H = 4;
/** The dappled shadow: cells of a value noise per tile (0.9: patches about a tile wide) and the share of light let through. */
const LEAF_SCALE = 0.9;
const LEAF_GAP = 0.5;
/** The heavy ink of the woods' crowns (kit/variants.ts HEAVY). */
const INK_PX = 3.4;

/** A lump's colour: its layer and the seed pick the tone (darker base, lighter top), a lit fleck on top, a darker underside. */
function lumpPaint(l: Lump, k: number) {
  const tones = [lin(PALETTE.crownDark[0]), lin(PALETTE.crownMid[0]), lin(PALETTE.crownLight[0]), lin(PALETTE.crownLight[1])];
  const step = Math.min(2, Math.max(0, l.layer + Math.floor(k * 2)));
  const base = tones[step]!;
  const fleck = tones[step + 1]!;
  return (_p: THREE.Vector3, n: THREE.Vector3) => (n.y > 0.6 ? mix(base, fleck, 0.55) : base.clone().multiplyScalar(n.y < -0.35 ? 0.7 : n.y < 0 ? 0.86 : 1));
}

/** The roof's geometry from its lumps (world space): the top layer's lumps 7 × 4, the base's (mostly under it) 7 × 3; light 6 × 3. */
function roofGeo(lumps: readonly Lump[], seed: number, light: boolean): THREE.BufferGeometry {
  const r = rngOf(seed);
  const seg = (l: Lump): [number, number] => (light ? [6, 3] : l.layer ? [7, 4] : [7, 3]);
  const parts: Part[] = lumps.map((l, i) => part(blob(r, l.r, -0.25, seg(l)).translate(l.x, l.y, l.z), lumpPaint(l, r()), true, i + 1, true));
  return finish(parts, { ground: false });
}

/** The shadow of the roof: the depth pass with the wind and holes in cells of a value noise (light through the leaves). */
function dappledDepth(u: WindUniforms): THREE.MeshDepthMaterial {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (sh) => {
    windPatch(sh, u, BEND.crown, SWAY_H);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLeaf;').replace('#include <project_vertex>', '#include <project_vertex>\nvLeaf = (modelMatrix * vec4(transformed, 1.)).xz;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vLeaf;
#define LEAF_SCALE ${LEAF_SCALE.toFixed(2)}
#define LEAF_GAP ${LEAF_GAP.toFixed(2)}
float leafHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float leafNoise(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(leafHash(i), leafHash(i + vec2(1., 0.)), f.x), mix(leafHash(i + vec2(0., 1.)), leafHash(i + vec2(1., 1.)), f.x), f.y); }`,
      )
      .replace('void main() {', 'void main() {\n  if (leafNoise(vLeaf * LEAF_SCALE) < LEAF_GAP) discard;');
  };
  m.customProgramCacheKey = () => 'geo-canopy-depth';
  return m;
}

/** The roof's depth alone (no colour), drawn first while it fades: the blended roof then shows only its front-most surface, so
 *  its opacity is what it says (overlapping lumps would stack to a darker, thicker veil). Pushed back a hair (no fight with the
 *  body's own depth). */
function depthOnly(u: WindUniforms): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  m.onBeforeCompile = (sh) => windPatch(sh, u, BEND.crown, SWAY_H);
  m.customProgramCacheKey = () => 'geo-canopy-pre';
  return m;
}

/** The three small stones on the path into each way in (decoration, ≤ 0.3 high, on walkable ground). */
function entryStones(rects: readonly Rect[], walk: (x: number, y: number) => boolean, g: Grid): GeoItem[] {
  const out: GeoItem[] = [];
  for (const c of rects) {
    const cols = [...archColumns(c, walk)].sort((a, b) => a - b);
    if (!cols.length) continue;
    const mid = cols[Math.floor(cols.length / 2)]! + 0.5;
    const steps = [
      [-0.35, -0.75],
      [0.05, -0.2],
      [0.4, 0.3],
    ] as const;
    steps.forEach(([dx, dz], i) => {
      const x = mid + dx;
      const z = c.y + dz;
      out.push({ kind: 'rock', v: i, x, y: footY(g, x, z, 0.12), z, seed: Math.floor(hash2(c.x * 13 + i, c.y * 7, 91) * 2 ** 31), size: 0.36 + i * 0.04, yaw: i * 1.7 });
    });
  }
  return out;
}

export class CanopyGeo {
  private readonly state = newFade();

  private constructor(
    readonly group: THREE.Group,
    private readonly roof: THREE.Group,
    private readonly mats: readonly (THREE.MeshToonMaterial | THREE.MeshBasicMaterial)[],
    private readonly pre: readonly THREE.Mesh[],
    private readonly rects: readonly Rect[],
    private readonly variant: CoverVariant,
  ) {}

  /** The roof over every cover of `area` (null without one); `variant` its fade (A gone, B a veil). */
  static build(area: AreaMap, g: Grid, u: WindUniforms, variant: CoverVariant, light: boolean): CanopyGeo | null {
    const rects: Rect[] = area.covers.map((c) => ({ x: c.x, y: c.y, w: c.w, h: c.h }));
    if (!rects.length) return null;
    const walk = (x: number, y: number) => x >= 0 && y >= 0 && x < g.cols && y < g.rows && !g.blocked[y * g.cols + x];
    const body = toonMaterial(u, { color: 0xffffff, vertexColors: true, bend: BEND.crown, height: SWAY_H });
    const ink = outlineMaterial(u, PALETTE.crownMid[0], BEND.crown, SWAY_H, INK_PX);
    const depth = dappledDepth(u);
    const preMat = depthOnly(u);
    const pre: THREE.Mesh[] = [];
    const roof = new THREE.Group();
    roof.name = 'geo-canopy-roof';
    rects.forEach((c, n) => {
      const all = canopyLumps(c, walk, (i, j, k) => hash2(c.x * 97 + i, c.y * 89 + j, 400 + k));
      // Light quality: the base layer only (the top layer's lumps are the budget of the cheap path, design §C.7).
      const lumps = light ? all.filter((l) => l.layer === 0) : all;
      if (!lumps.length) return;
      const geo = roofGeo(lumps, Math.floor(hash2(c.x, c.y, 401 + n) * 2 ** 31), light);
      const mesh = new THREE.Mesh(geo, body);
      // Light quality casts the roof's shadow only for variant B (its dappled light is what B shows; the budget, design §C.7).
      mesh.castShadow = !light || variant === 'B';
      mesh.receiveShadow = true;
      mesh.customDepthMaterial = depth;
      mesh.renderOrder = 2;
      const first = new THREE.Mesh(geo, preMat);
      first.renderOrder = 1;
      first.visible = false;
      pre.push(first);
      roof.add(first, mesh);
      // Light quality: no ink shell on the roof (the budget of the cheap path, design §C.7).
      if (light) return;
      const shell = new THREE.Mesh(shellGeo(geo), ink);
      shell.castShadow = false;
      shell.renderOrder = 2;
      roof.add(shell);
    });
    const group = new THREE.Group();
    group.name = 'geo-canopy';
    group.add(roof, geoBatch(entryStones(rects, walk, g), u, light));
    return new CanopyGeo(group, roof, [body, ink], pre, rects, variant);
  }

  /** The roof's fade now (1 whole … 0 gone). */
  get fadeNow(): number {
    return this.state.value;
  }

  /** Eases the fade toward its variant's floor while the leader's foot tile is within a tile of a cover, toward whole when not. */
  update(party: { x: number; z: number }, dt: number) {
    const was = this.state.value;
    stepFade(this.state, fadeTarget(this.rects, party.x, party.z, this.variant), dt);
    if (this.state.value !== was || dt === 0) this.apply(this.state.value);
  }

  /** Whole: opaque, writes depth. Fading: blended, no depth write. Gone (A): hidden, so it casts no shadow either. */
  private apply(v: number) {
    this.roof.visible = v > 0.001;
    const whole = v >= 0.999;
    for (const m of this.mats) {
      if (m.transparent === whole) {
        m.transparent = !whole;
        m.needsUpdate = true;
      }
      m.opacity = whole ? 1 : v;
      m.depthWrite = whole;
    }
    for (const p of this.pre) p.visible = !whole;
  }
}
