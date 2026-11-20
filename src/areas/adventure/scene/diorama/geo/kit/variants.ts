// The object kit's table (docs/agent-loop/forest-3d/design.md §B U2): every kind with its triangle budget (body, without the ink
// shell), its wind bend, whether it gets a shell or is drawn from both sides, the outline's base colour, its height range and the
// band its silhouette's width / height (at yaw 0) falls in. No two bands overlap, so no two kinds share a silhouette's proportion.
// Four seeded variants per kind, built once and cached; the same kind and variant always give the same vertices.
import type * as THREE from 'three';
import { PALETTE } from '../palette';
import { OUTLINE_PX } from '../outline';
import { BEND } from '../wind';
import { bush, fern } from './bush';
import { chest } from './chest';
import { rock, log, stump } from './rock';
import { lerp, rngOf } from './shape';
import { flower, grass, lily, mushroom } from './small';
import { canopy, grove, oak, pine, type Lod } from './tree';

export const KINDS = ['oak', 'pine', 'canopy', 'bush', 'fern', 'mushroom', 'rock', 'grass', 'flower', 'stump', 'log', 'lily', 'chest', 'grove'] as const;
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
}

/** The heavy ink of trees and bushes, px at 1600 wide (U2 v2 2.6 read thinner than the picture's ink; U3a: 3.4, a bush a little
 *  less, its round lumps widen it); the rest keep OUTLINE_PX. */
const HEAVY = 3.4;
const THIN = OUTLINE_PX;

export const SPEC: Readonly<Record<Kind, KindSpec>> = {
  oak: { budget: 1100, bend: BEND.crown, shell: true, twoSided: false, ink: PALETTE.crownMid[0], height: [3.6, 4.6], aspect: [0.7, 0.78], bigShadow: true, inkPx: HEAVY },
  pine: { budget: 500, bend: BEND.crown, shell: true, twoSided: false, ink: PALETTE.crownDark[0], height: [4, 5.5], aspect: [0.42, 0.48], bigShadow: true, inkPx: HEAVY },
  canopy: { budget: 1400, bend: BEND.crown, shell: true, twoSided: false, ink: PALETTE.crownMid[0], height: [2.7, 3.2], aspect: [1.62, 1.8], bigShadow: true, inkPx: HEAVY },
  bush: { budget: 300, bend: BEND.bush, shell: true, twoSided: false, ink: PALETTE.crownLight[0], height: [0.5, 0.7], aspect: [1.82, 1.98], bigShadow: true, inkPx: HEAVY - 0.4 },
  fern: { budget: 260, bend: BEND.fern, shell: false, twoSided: true, ink: PALETTE.fern[0], height: [0.4, 0.9], aspect: [2.05, 2.25], bigShadow: false, inkPx: THIN, underside: 0.7 },
  mushroom: { budget: 120, bend: BEND.mushroom, shell: false, twoSided: false, ink: PALETTE.trunk[0], height: [0.15, 0.3], aspect: [0.6, 0.67], bigShadow: false, inkPx: THIN },
  rock: { budget: 160, bend: BEND.rock, shell: true, twoSided: false, ink: PALETTE.rock[0], height: [0.3, 0.6], aspect: [2.35, 2.6], bigShadow: true, inkPx: THIN },
  grass: { budget: 24, bend: BEND.grass, shell: false, twoSided: true, ink: PALETTE.grass[2], height: [0.15, 0.25], aspect: [0.96, 1.06], bigShadow: false, inkPx: THIN },
  flower: { budget: 40, bend: BEND.flower, shell: false, twoSided: true, ink: PALETTE.grass[2], height: [0.2, 0.3], aspect: [0.5, 0.57], bigShadow: false, inkPx: THIN },
  stump: { budget: 150, bend: BEND.stump, shell: true, twoSided: false, ink: PALETTE.trunk[1], height: [0.35, 0.5], aspect: [1.1, 1.18], bigShadow: true, inkPx: THIN },
  log: { budget: 200, bend: BEND.log, shell: true, twoSided: false, ink: PALETTE.trunk[1], height: [0.28, 0.38], aspect: [3, 6.6], bigShadow: true, inkPx: THIN },
  lily: { budget: 16, bend: 0, shell: false, twoSided: false, ink: PALETTE.crownMid[0], height: [0.015, 0.025], aspect: [12, 50], bigShadow: false, inkPx: THIN },
  // The landmark (the picture's four big round trees): a crown high on a tall trunk, a little narrower per tall than an oak.
  grove: { budget: 1300, bend: BEND.crown, shell: true, twoSided: false, ink: PALETTE.crownMid[0], height: [4.3, 4.7], aspect: [0.672, 0.698], bigShadow: true, inkPx: HEAVY },
  chest: { budget: 200, bend: 0, shell: true, twoSided: false, ink: PALETTE.trunk[1], height: [0.6, 0.66], aspect: [1.22, 1.3], bigShadow: true, inkPx: THIN },
};

/** A stable seed of a kind's variant (FNV-1a of its name). */
export function seedOf(kind: Kind, v: number): number {
  let h = 0x811c9dc5;
  for (const ch of `${kind}:${v}`) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
  return h >>> 0;
}

/** Kinds with a plain copy (`lod`): a tree inside the packed wood, a fern in light quality or the margin woods. */
export const LOD_KINDS: readonly Kind[] = ['oak', 'canopy', 'fern'];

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
      return bush(r, t, aspect);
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
