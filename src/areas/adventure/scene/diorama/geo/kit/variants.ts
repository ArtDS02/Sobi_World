// The object kit's table (docs/agent-loop/forest-3d/design.md §B U2, design3-trees.md §A3): every kind with its triangle budget
// (body, without the ink shell), its wind bend, whether it gets a shell or is drawn from both sides, the outline's base colour, its
// height range and the band its silhouette's width / height (at yaw 0) falls in. No two trees (TREE_KINDS) share a band.
// Four seeded variants per kind, built once and cached; the same kind and variant always give the same vertices.
import type * as THREE from 'three';
import { PALETTE } from '../palette';
import { OUTLINE_PX, TREE_INK_PX, pineInk, treeInk } from '../outline';
import { BEND } from '../wind';
import { bush, bushL, fern } from './bush';
import { chest } from './chest';
import { rock, log, stump } from './rock';
import { lerp, rngOf } from './shape';
import { flower, grass, lily, mushroom } from './small';
import type { LookKind } from './crownTones';
import { canopy, grove, oak, pine, type Lod } from './tree';
import { sapling } from './young';

/** The tree group (≥ 2.5 tall): their silhouette bands never overlap (design3-trees.md §A3; the low kinds are told apart by size). */
export const TREE_KINDS = ['oak', 'pine', 'canopy', 'grove'] as const;

export const KINDS = ['oak', 'pine', 'canopy', 'bush', 'fern', 'mushroom', 'rock', 'grass', 'flower', 'stump', 'log', 'lily', 'chest', 'grove', 'bushL', 'sapling'] as const;
export type Kind = (typeof KINDS)[number];

/** Seeded variants per kind. */
export const VARIANTS = 4;

export interface KindSpec {
  /** Most triangles of the body (the ink shell not counted). */
  budget: number;
  /** Wind bend at the top, tiles (wind.ts). */
  bend: number;
  /** Ink shell (inverted hull). */
  shell: boolean;
  /** Drawn from both sides (thin leaves). */
  twoSided: boolean;
  /** The outline's base colour (sRGB hex). */
  ink: number;
  /** Height range of the variants, tiles. */
  height: readonly [number, number];
  /** Band of the silhouette's width / height at yaw 0. */
  aspect: readonly [number, number];
  /** Casts a shadow in light quality too (trees, bushes, rocks). */
  bigShadow: boolean;
  /** Width of the ink shell, device px (trees and bushes take the heavy ink of the area's picture). */
  inkPx: number;
  /** Two-sided leaves wound front-up: the underside's colour share (toon.ts), default 1. */
  underside?: number;
  /** A tree or bush (design3-trees.md §A3): the soft toon ramp, the fine green ink taken as is (`ink`), the trunk its own ink. */
  tree?: { trunk: boolean };
  /** A stacked-puff crown (kit/crown.ts, design5 §A2) and its lookdev tone table (crownTones.ts LOOKDEV). */
  look?: LookKind;
}

/** The trees' and bushes' fine green ink (design3-trees.md §A3: 1.2 px at 1600 wide, crownDark × 0.55, no black); the rest keep
 *  OUTLINE_PX. */
const FINE = TREE_INK_PX;
const THIN = OUTLINE_PX;
const INK = treeInk();

// The stacked-puff crowns (design5 §A2.10, bodies without the shell, Lod 0 / 1 / 2): oak 2 100 / 520 / 200, grove 2 300, canopy
// 2 600 / 700 / 220, sapling 1 600, bush 750 / 240, bushL 1 100 / 320 (tree.ts BUILD caps the puffs); the frame stays in budget
// (Đẹp ≤ 700k, Nhẹ ≤ 270k at frame A) because only the trees by the walkable ground take the full crown (dressGeo.ts `drawOf`)
// and every crown's shadow is its plainer copy (instances.ts shadowProxy).
export const SPEC: Readonly<Record<Kind, KindSpec>> = {
  oak: { budget: 2100, bend: BEND.crown, shell: true, twoSided: false, ink: INK, height: [4.4, 5.3], aspect: [0.8, 0.88], bigShadow: true, inkPx: FINE, tree: { trunk: true }, look: 'oak' },
  pine: { budget: 1000, bend: BEND.crown, shell: true, twoSided: false, ink: pineInk(), height: [8.8, 10.4], aspect: [0.37, 0.44], bigShadow: true, inkPx: FINE, tree: { trunk: true } },
  canopy: { budget: 2600, bend: BEND.crown, shell: true, twoSided: false, ink: INK, height: [2.2, 2.8], aspect: [2.05, 2.3], bigShadow: true, inkPx: FINE, tree: { trunk: true }, look: 'canopy' },
  bush: { budget: 750, bend: BEND.bush, shell: true, twoSided: false, ink: INK, height: [0.55, 0.7], aspect: [2.0, 2.6], bigShadow: true, inkPx: FINE, tree: { trunk: false }, look: 'bush' },
  fern: { budget: 260, bend: BEND.fern, shell: false, twoSided: true, ink: PALETTE.fern[0], height: [0.4, 0.9], aspect: [2.05, 2.25], bigShadow: false, inkPx: THIN, underside: 0.7 },
  mushroom: { budget: 120, bend: BEND.mushroom, shell: false, twoSided: false, ink: PALETTE.trunk[0], height: [0.15, 0.3], aspect: [0.6, 0.67], bigShadow: false, inkPx: THIN },
  rock: { budget: 160, bend: BEND.rock, shell: true, twoSided: false, ink: PALETTE.rock[0], height: [0.3, 0.6], aspect: [2.35, 2.6], bigShadow: true, inkPx: THIN },
  grass: { budget: 24, bend: BEND.grass, shell: false, twoSided: true, ink: PALETTE.grass[2], height: [0.15, 0.25], aspect: [0.96, 1.06], bigShadow: false, inkPx: THIN },
  flower: { budget: 40, bend: BEND.flower, shell: false, twoSided: true, ink: PALETTE.grass[2], height: [0.2, 0.3], aspect: [0.5, 0.57], bigShadow: false, inkPx: THIN },
  stump: { budget: 150, bend: BEND.stump, shell: true, twoSided: false, ink: PALETTE.trunk[1], height: [0.35, 0.5], aspect: [1.1, 1.18], bigShadow: true, inkPx: THIN },
  log: { budget: 200, bend: BEND.log, shell: true, twoSided: false, ink: PALETTE.trunk[1], height: [0.28, 0.38], aspect: [3, 6.6], bigShadow: true, inkPx: THIN },
  lily: { budget: 16, bend: 0, shell: false, twoSided: false, ink: PALETTE.crownMid[0], height: [0.015, 0.025], aspect: [12, 50], bigShadow: false, inkPx: THIN },
  // The landmark (the picture's four big round trees): a crown high on a tall trunk, a little narrower per tall than an oak.
  grove: { budget: 2300, bend: BEND.crown, shell: true, twoSided: false, ink: INK, height: [5.7, 6.6], aspect: [0.69, 0.75], bigShadow: true, inkPx: FINE, tree: { trunk: true }, look: 'grove' },
  // Scene only (design4 E3): the tall bush (d ≥ 2 from a path) and the sapling, the size ladder's "small" tree.
  bushL: { budget: 1100, bend: BEND.bush, shell: true, twoSided: false, ink: INK, height: [0.9, 1.3], aspect: [1.5, 1.8], bigShadow: true, inkPx: FINE, tree: { trunk: false }, look: 'bushL' },
  sapling: { budget: 1600, bend: BEND.crown, shell: true, twoSided: false, ink: INK, height: [2.2, 3.0], aspect: [0.72, 0.8], bigShadow: true, inkPx: FINE, tree: { trunk: true }, look: 'sapling' },
  chest: { budget: 200, bend: 0, shell: true, twoSided: false, ink: PALETTE.trunk[1], height: [0.6, 0.66], aspect: [1.22, 1.3], bigShadow: true, inkPx: THIN },
};

/** A stable seed of a kind's variant (FNV-1a of its name). */
export function seedOf(kind: Kind, v: number): number {
  let h = 0x811c9dc5;
  for (const ch of `${kind}:${v}`) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
  return h >>> 0;
}

/** Kinds with a plain copy (`lod`): a tree inside the packed wood, a fern in light quality or the margin woods; a bush's plain
 *  copy casts its shadow (instances.ts shadowProxy). */
export const LOD_KINDS: readonly Kind[] = ['oak', 'canopy', 'fern', 'bush', 'bushL'];

/** Builds a kind's variant from its seed (uncached; the same seed gives the same geometry); `lod` the plain copy of an oak or canopy. */
export function buildKind(kind: Kind, v: number, seed = seedOf(kind, v), lod: Lod = 0): THREE.BufferGeometry {
  const r = rngOf(seed);
  // Size spread over the variants (each its quarter of the range), the proportion inside the band, clear of its edges.
  const t = (v % VARIANTS + r()) / VARIANTS;
  const [lo, hi] = SPEC[kind].aspect;
  const aspect = lerp(lo, hi, 0.15 + 0.7 * r());
  switch (kind) {
    case 'oak':
      return oak(r, t, aspect, lod);
    case 'pine':
      return pine(r, t, aspect);
    case 'canopy':
      return canopy(r, t, aspect, lod);
    case 'bush':
      return bush(r, t, aspect, lod);
    case 'fern':
      return fern(r, t, aspect, lod);
    case 'mushroom':
      return mushroom(r, t, aspect);
    case 'rock':
      return rock(r, t, aspect);
    case 'grass':
      return grass(r, t, aspect);
    case 'flower':
      return flower(r, t, aspect, v);
    case 'stump':
      return stump(r, t, aspect);
    case 'log':
      return log(r, t);
    case 'lily':
      return lily(r, t);
    case 'chest':
      return chest(r);
    case 'grove':
      return grove(r, t, aspect);
    case 'bushL':
      return bushL(r, t, aspect, lod);
    case 'sapling':
      return sapling(r, t, aspect);
  }
}

const cache = new Map<string, THREE.BufferGeometry>();

/** The cached geometry of a kind's variant (0 … VARIANTS − 1); `lod` its plain copy (LOD_KINDS only, else the same). */
export function kindGeo(kind: Kind, v: number, lod: Lod = 0): THREE.BufferGeometry {
  const plain = LOD_KINDS.includes(kind) ? lod : 0;
  const key = `${kind}:${v % VARIANTS}${plain ? `:lod${plain}` : ''}`;
  let g = cache.get(key);
  if (!g) {
    g = buildKind(kind, v % VARIANTS, undefined, plain);
    cache.set(key, g);
  }
  return g;
}

/** Height of a finished geometry (its foot at y = 0). */
export function heightOf(g: THREE.BufferGeometry): number {
  if (!g.boundingBox) g.computeBoundingBox();
  return g.boundingBox!.max.y;
}
