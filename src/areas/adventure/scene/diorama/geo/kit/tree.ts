// The trees of the object kit (docs/agent-loop/forest-3d/design3-trees.md §A2–A3, design4.md §A2), drawn like the area's picture:
// every crown is ONE cauliflower mass of leaf clusters (kit/crown.ts: a welded icosphere over 3–6 joined lobes, its surface parted
// into Worley leaf cells, kit/cells.ts), on a short, thick trunk whose foot flares into 3–5 root ridges (one welded 12-sided tube,
// no separate root pipes). Each kind its own shape:
// - oak: a full round dome reaching low, a short flared trunk;
// - grove (the area's landmark): as the picture's front tree, a bigger round crown held higher, its trunk showing under it;
// - canopy: a low, wide roof of 4–6 lobes with a flat underside;
// - pine: 5–7 drooping tiers with soft scalloped rims (10–12 teeth), blue-green, slender, its trunk hidden under the lowest tier;
// - sapling (scene only): a young tree, a small round crown on a slim trunk.
// The `lod` copy of an oak or a canopy (a tree inside the packed wood, geo/placeRules.ts `inner`) keeps the crown's box on the
// plain icosphere (320 triangles) and a bare trunk stub; `lod` 2 (the far margin woods) the plainest (80).
// Colours come only from the measured palette (geo/palette.ts) and the paired picture trees' tones, through crown.ts `crownTones`.
import * as THREE from 'three';
import { PALETTE } from '../palette';
import { crownMesh, crownTones, seededLobes, type CrownTones, type Lod } from './crown';
import { between, finish, lerp, limb, lin, meshOf, mix, part, type Part, type Rng } from './shape';

export type { Lod } from './crown';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const bark = () => lin(PALETTE.trunk[1]);
const barkLight = () => lin(PALETTE.trunk[0]);

/** Bark: lighter on the side facing up and toward the sun's side, darker in the root folds. */
const barkPaint = (_p: THREE.Vector3, n: THREE.Vector3) => mix(bark(), barkLight(), 0.5 + 0.5 * n.y + 0.25 * -n.x);

/** A trunk from the ground to `top` (radius `rTop`), its foot flared to `rFoot`, with 3 roots reaching 1.3 × the foot's radius
 *  (the hidden nook's roof trunks, geo/canopyGeo.ts; the woods' trees use `flaredTrunk`). */
export function trunkWithRoots(r: Rng, top: number, rFoot: number, rTop: number, sides: number): Part[] {
  const rMid = lerp(rFoot, rTop, 0.45);
  const g = new THREE.CylinderGeometry(1, 1, 1, sides, 3, true);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i += 1) {
    const s = pos.getY(i) + 0.5; // 0 foot … 1 top
    const rad = s < 1 / 3 ? lerp(rFoot, rMid, s * 3) : lerp(rMid, rTop, (s - 1 / 3) * 1.5);
    pos.setXYZ(i, pos.getX(i) * rad, s * top, pos.getZ(i) * rad);
  }
  const parts: Part[] = [part(g, barkPaint)];
  const turn = r() * Math.PI * 2;
  for (let k = 0; k < 3; k += 1) {
    const a = turn + (k * Math.PI * 2) / 3 + between(r, -0.3, 0.3);
    const dir = V(Math.cos(a), 0, Math.sin(a));
    const from = dir.clone().multiplyScalar(rFoot * 0.35).setY(rFoot * 1.6);
    const to = dir.clone().multiplyScalar(rFoot * 1.3 + rFoot * 0.35).setY(0);
    parts.push(part(limb(from, to, rFoot * 0.55, rFoot * 0.12, 5), barkPaint));
  }
  return parts;
}

/** Sides of the woods' trunk tube (design4 §A2.6: 12, so no straight silhouette edge shows). */
const SIDES = 12;
/** Height of the foot's flare and of the root ridges, tiles; the flare's swell at the ground (share of the top radius). */
const FLARE_H = 0.5;
const FLARE = 0.85;
/** Rings of the flare (share of FLARE_H), then rings every ≤ RING_STEP tiles up the bare trunk, and one more to the top. */
const FLARE_RINGS = [0, 0.12, 0.3, 0.6] as const;
const RING_STEP = 0.3;
/** Bark relief: each side moved in or out by up to this (tiles; a slim trunk a quarter of its radius), varying slowly up the trunk (vertical streaks). */
const BARK = 0.04;

/**
 * The woods' trunk (design4 §A2.6): one welded 12-sided tube from the ground to `top`; its foot flares r = rTop·(1 + FLARE·(1 − y /
 * FLARE_H)²) and 3–5 root ridges swell it further (cosine lobes 0.35–0.5 rTop, gone by FLARE_H), so the foot is 1.8–2.6 × the
 * trunk's middle and the roots bend smoothly into the ground (no step); rings are close in the flare and ≤ RING_STEP apart up to
 * `bare` (the trunk seen under the crown), one long row inside the crown. The bark's two tones with darker vertical grooves.
 */
export function flaredTrunk(r: Rng, top: number, rTop: number, o: { bare?: number; sides?: number } = {}): Part {
  const sides = o.sides ?? SIDES;
  const lobes = 3 + Math.floor(r() * 3);
  const turn = Math.floor(r() * sides) * ((Math.PI * 2) / sides);
  const amp = between(r, 0.35, 0.5);
  const bark = Array.from({ length: sides }, () => [between(r, -1, 1), r() * Math.PI * 2] as const);
  const flareH = Math.min(FLARE_H, top * 0.4);
  const bare = Math.min(top, o.bare ?? top);
  const rings: number[] = FLARE_RINGS.map((s) => s * flareH);
  const y0 = flareH * FLARE_RINGS[FLARE_RINGS.length - 1]!;
  const rest = Math.max(0, bare - y0);
  const steps = Math.ceil(rest / RING_STEP);
  for (let k = 1; k <= steps; k += 1) rings.push(y0 + (rest * k) / steps);
  if (top - rings[rings.length - 1]! > 1e-3) rings.push(top);
  const pos: number[] = [];
  const idx: number[] = [];
  rings.forEach((y, j) => {
    const f = Math.max(0, 1 - y / flareH) ** 2;
    for (let k = 0; k < sides; k += 1) {
      const a = (k / sides) * Math.PI * 2;
      const lobe = Math.max(0, Math.cos(lobes * (a - turn))) ** 1.5;
      const [b, ph] = bark[k]!;
      const relief = Math.min(BARK, 0.25 * rTop) * b * (0.7 + 0.3 * Math.sin(y * 2.3 + ph));
      const rad = rTop * (1 + FLARE * f + amp * lobe * f) + relief;
      pos.push(Math.cos(a) * rad, y, Math.sin(a) * rad);
      if (j > 0) {
        const a0 = (j - 1) * sides + k;
        const a1 = (j - 1) * sides + ((k + 1) % sides);
        const b0 = j * sides + k;
        const b1 = j * sides + ((k + 1) % sides);
        idx.push(a0, b0, a1, a1, b0, b1);
      }
    }
  });
  const g = meshOf(pos, idx);
  // Groove shade by side, read back from the angle (the paint sees only the place and normal).
  const groove = (p: THREE.Vector3) => {
    const k = Math.round(((Math.atan2(p.z, p.x) + Math.PI * 2) % (Math.PI * 2)) / ((Math.PI * 2) / sides)) % sides;
    return k % 3 === 0 ? 0.82 : 1;
  };
  return part(g, (p, n) => barkPaint(p, n).multiplyScalar(groove(p)));
}

/** A plain trunk stub (5 sides, no roots) for a tree whose foot is hidden by its neighbours. */
function stub(top: number, rad: number): Part {
  return part(new THREE.CylinderGeometry(rad * 0.8, rad, top, 5, 1, true).translate(0, top / 2, 0), barkPaint);
}

/** Leaf cells per crown build (design4 §A2.1–2): full-crown detail (a cluster spans ≥ 4 vertices), cell size (share of the crown's
 *  width; smaller cells than these break the ≥ 4 vertices per cluster at the budget; C1b v2 softens them in toon.ts CELL_SOFT) and rim swell; the plain copies keep their Lod's detail, baked. */
export const LEAF = {
  round: { detail: 8, cell: 0.24, swell: 0.08 },
  landmark: { detail: 8, cell: 0.23, swell: 0.08 },
  roof: { detail: 9, cell: 0.155, swell: 0.08 },
  mound: { detail: 5, cell: 0.4, swell: 0.1 },
  tall: { detail: 6, cell: 0.38, swell: 0.1 },
  young: { detail: 6, cell: 0.28, swell: 0.09 },
} as const;

/** The crown part (id 1) of a tree. */
function crownPart(r: Rng, o: { lod: Lod; lobes: number; style?: number; top?: boolean; wide?: boolean; spread?: number; floor: number; size: THREE.Vector3; at: THREE.Vector3; tones?: CrownTones; leaf?: keyof typeof LEAF }): Part {
  const lobes = seededLobes(r, o.lobes, { top: o.top, wide: o.wide, spread: o.spread, style: o.style });
  const leaf = LEAF[o.leaf ?? 'round'];
  const c = crownMesh(r, { lod: o.lod, lobes, floor: o.floor, size: o.size, at: o.at, tones: o.tones ?? crownTones('tree'), detail: o.lod === 0 ? leaf.detail : undefined, cell: leaf.cell, swell: leaf.swell });
  return { geo: c.geo, paint: lin(0xffffff), smooth: true, id: 1, keep: true };
}

/** The crown's build of a variant (crown.ts `styled`): `t` is (variant + seed share) / 4, so each variant has its own. */
export const styleOf = (t: number) => Math.min(3, Math.floor(t * 4));

/** Trunk radius at the top, share of the crown's width (the picture: trunk / crown 0.20–0.28 across the flare's top). */
const TRUNK_SHARE = 0.115;

/**
 * Oak: `t` 0–1 picks the size, `aspect` = overall width / height at yaw 0. A full round dome (width 3.7–4.3, about as tall as
 * wide) reaching low over a short flared trunk that enters it at 25–35 % of its height; the crown leans a little off the trunk.
 */
export function oak(r: Rng, t: number, aspect: number, lod: Lod = 0): THREE.BufferGeometry {
  const cw = lerp(3.7, 4.3, t);
  const h = cw / aspect;
  // The crown's height by build (round, tall, two shoulders, lopsided), so the variants differ in silhouette with the soft lobes.
  const ch = cw * [between(r, 0.9, 0.98), between(r, 1.0, 1.08), between(r, 0.82, 0.88), between(r, 0.9, 1.0)][styleOf(t)]!;
  const bottom = h - ch;
  const lean = between(r, 0.04, 0.1) * cw * (r() < 0.5 ? -1 : 1);
  const rTop = cw * TRUNK_SHARE;
  const into = ch * between(r, 0.25, 0.35);
  const trunk = lod ? stub(bottom + into, rTop) : flaredTrunk(r, bottom + into, rTop, { bare: bottom });
  const crown = crownPart(r, { lod, lobes: 3 + Math.floor(r() * 3), style: styleOf(t), top: r() < 0.6, floor: -0.7, size: V(cw, ch, cw * between(r, 0.84, 0.94)), at: V(lean, bottom, 0), tones: { ...crownTones('tree'), lit: OAK_LIT } });
  return finish([trunk, crown], { foot: 0.8 });
}

/** Where an oak's light tones begin (height share): the picture's T1 lit share (flecks 0.12 ± 0.06; the woods' 0.75 drew 0.19–0.23
 *  on three variants, U3c v3 Chỉ đạo 5). */
const OAK_LIT = 0.85;

/** Most trunk a grove shows under its crown, tiles (world). */
const GROVE_BARE = 1.7;

/** How far a grove's lobes sit from its axis: apart enough that the rim keeps a deep notch between two (the picture's T2 two;
 *  0.5 let the lobes merge to none on three of four variants, U3c v3). */
const GROVE_SPREAD = 0.72;

/** Grove (the landmark): `aspect` = overall width / height; a bigger round crown held higher, its flared trunk showing, a slight seeded lean. */
export function grove(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const cw = lerp(4.15, 4.6, t);
  const h = cw / aspect;
  // The trunk shown under the crown stays ≤ GROVE_BARE (the picture's T2: ≤ 1.4 tiles on screen, U3c v2): a short crown grows down.
  const ch = Math.max(cw * between(r, 0.92, 1.02), h - GROVE_BARE);
  const bottom = h - ch;
  const rTop = cw * TRUNK_SHARE * 0.92;
  // The lean's side alternates with the build, so neighbouring variants lean apart.
  const lean = between(r, 0.08, 0.12) * cw * [-1, 1, 0, 1][styleOf(t)]!;
  const trunk = flaredTrunk(r, bottom + ch * between(r, 0.25, 0.32), rTop, { bare: bottom });
  const crown = crownPart(r, { lod: 0, leaf: 'landmark', lobes: 4 + Math.floor(r() * 2), style: styleOf(t), top: true, spread: GROVE_SPREAD, floor: -0.7, size: V(cw, ch, cw * between(r, 0.82, 0.9)), at: V(lean, bottom, 0) });
  return finish([trunk, crown], { foot: 0.8 });
}

/** Canopy: a wide low roof of 4–6 lobes with a flat underside on a thick trunk; `aspect` = width / height; `lod` the plain copy. */
export function canopy(r: Rng, t: number, aspect: number, lod: Lod = 0): THREE.BufferGeometry {
  const cw = lerp(5, 5.8, t);
  const h = cw / aspect;
  const ch = h * between(r, 0.5, 0.7);
  const bottom = h - ch;
  const rTop = cw * 0.075;
  const into = ch * between(r, 0.25, 0.35);
  const trunk = lod ? stub(bottom + into, rTop) : flaredTrunk(r, bottom + into, rTop, { bare: bottom });
  const crown = crownPart(r, { lod, leaf: 'roof', lobes: 4 + Math.floor(r() * 3), style: styleOf(t), wide: true, spread: 0.5, floor: -0.35, size: V(cw, ch, cw * between(r, 0.58, 0.64)), at: V(between(r, 0.03, 0.1) * cw * (r() < 0.5 ? -1 : 1), bottom, 0), tones: crownTones('canopy') });
  return finish([trunk, crown], { foot: 0.8 });
}

/** Pine tones: the deep wood's blue-green firs (crownTones('pine'), measured on the picture's pine). */
function pineTones(): { dark: THREE.Color; mid: THREE.Color; light: THREE.Color } {
  const t = crownTones('pine');
  return { dark: t.dark, mid: t.mid, light: t.light };
}

/** A tier's shoulder ring (share of its rim radius) and its rim's droop (share of its height): a narrow shoulder and a deep droop
 *  flare each tier's rim out past the tier above, so the side silhouette is a saw of tier tips (U3c v3: the picture's pine 1.5
 *  teeth per tile of upper rim; 0.55 / 0.14 drew a near-straight cone, 0.4–0.7). */
const [SHOULDER, DROOP] = [0.42, 0.22];

/**
 * One drooping tier: apex, a shoulder ring and a scalloped rim of `teeth` soft teeth (3 rim points each: the tooth's round tip a
 * little lower than the gaps), a slightly hollow underside. 4 × 3 × teeth triangles.
 */
function tier(r: Rng, rad: number, h: number, teeth: number, droop: number): THREE.BufferGeometry {
  const M = teeth * 3;
  const pos: number[] = [0, h, 0];
  const idx: number[] = [];
  const turn = r() * Math.PI * 2;
  for (let i = 0; i < M; i += 1) {
    const a = turn + (i / M) * Math.PI * 2;
    pos.push(Math.cos(a) * rad * SHOULDER, h * 0.42, Math.sin(a) * rad * SHOULDER);
  }
  for (let i = 0; i < M; i += 1) {
    const a = turn + (i / M) * Math.PI * 2;
    // Within a tooth: gap, tip, tip (the tip rounded over two points), so the rim is soft scallops, not spikes.
    const tip = i % 3 === 0 ? 0 : 1;
    const k = tip ? 1 : 0.74;
    pos.push(Math.cos(a) * rad * k, -droop * (tip ? 1 : 0.4), Math.sin(a) * rad * k);
  }
  pos.push(0, h * 0.2, 0);
  const bottom = 1 + M * 2;
  for (let i = 0; i < M; i += 1) {
    const j = (i + 1) % M;
    idx.push(0, 1 + j, 1 + i);
    idx.push(1 + i, 1 + j, 1 + M + j, 1 + i, 1 + M + j, 1 + M + i);
    idx.push(bottom, 1 + M + i, 1 + M + j);
  }
  return meshOf(pos, idx);
}

/** Pine: `aspect` = width / height at yaw 0 (slender); 5–7 drooping tiers, the lowest hiding the trunk. */
export function pine(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const h = lerp(8.9, 10.1, t);
  const w = aspect * h;
  // 5–7 tiers of 10–12 soft teeth (design4 C1b: 5–7 tiers, 6–10 ripples seen per tier; the budget 1 000).
  const n = 5 + Math.floor(r() * 3);
  const teeth = n === 7 ? 10 : 12;
  const rTop = w * 0.05;
  const tones = pineTones();
  const parts: Part[] = [flaredTrunk(r, h * 0.45, rTop, { bare: h * 0.06, sides: 8 })];
  const y0 = h * 0.06;
  const span = h - y0;
  // The top tier's apex lands on the height: (n − 1) steps, then a tier 1.9 steps tall raised by its droop.
  const step = span / (n - 1 + 1.9 * (1 + DROOP));
  const lean = between(r, -0.08, 0.08) * w;
  // The taper and the belly differ per tree: a slim spire or a fuller cone.
  const style = styleOf(t);
  const taper = [0.72, 0.58, 0.86, 0.7][style]! * between(r, 0.95, 1.05);
  const belly = [0, -0.3, 0.3, 0.1][style]!;
  const tilt = style === 3 ? w * 0.16 * (r() < 0.5 ? -1 : 1) : 0;
  for (let k = 0; k < n; k += 1) {
    const share = k / (n - 1);
    const rad = (w / 2) * (1 - share * taper + belly * share * (1 - share)) * (k ? between(r, 0.9, 1.06) : 1);
    const th = step * 1.9;
    const g = tier(r, rad, th, teeth, th * DROOP).translate((lean + tilt) * share + between(r, -0.02, 0.02) * w, y0 + k * step + th * DROOP, 0);
    g.scale(1, 1, between(r, 0.68, 0.76));
    // The tiers' tones step evenly from the dark foot to the light top (three hard groups drew L* steps over 12 where a light tier
    // met the dark one under it, U3c v3 check 3); a tier's top leans to the next lighter tone, its underside a little darker.
    const base = share < 0.5 ? tones.dark.clone().lerp(tones.mid, share * 2) : tones.mid.clone().lerp(tones.light, (share - 0.5) * 2);
    const tip = share < 0.5 ? tones.mid.clone().lerp(tones.light, share * 2) : tones.light.clone().multiplyScalar(1 + 0.12 * (share - 0.5) * 2);
    parts.push(part(g, (_p, nn) => (nn.y < -0.2 ? base.clone().multiplyScalar(0.82) : mix(base, tip, Math.max(0, nn.y) * 0.8)), true, 1));
  }
  return finish(parts, { foot: 0.8 });
}

/** The bush's crown (kit/bush.ts): a low mound of 2–3 lobes, the bushes' lighter greens, 4–8 leaf clusters (LEAF.mound). */
export function bushCrown(r: Rng, size: THREE.Vector3, style = 0, lod: Lod = 0): Part {
  return crownPart(r, { lod, leaf: 'mound', lobes: 2 + Math.floor(r() * 2), style, wide: true, spread: 0.5, floor: -0.2, size, at: V(0, 0, 0), tones: crownTones('bush') });
}

/** The tall bush's crown (kit/bush.ts `bushL`): a rounder mound of 3 lobes, 6–10 leaf clusters (LEAF.tall). */
export function tallBushCrown(r: Rng, size: THREE.Vector3, style = 0, lod: Lod = 0): Part {
  return crownPart(r, { lod, leaf: 'tall', lobes: 3, style, spread: 0.45, floor: -0.35, size, at: V(0, 0, 0), tones: crownTones('bush') });
}

/**
 * Sapling (design4 §A2.6, scene only: the "small" step of the size ladder): a young tree 2.2–3.0 tall, its round crown 1.6–2.4 wide
 * with 6–12 leaf clusters on a slim flared trunk; `aspect` = overall width / height.
 */
export function sapling(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const h = lerp(2.2, 3.0, t);
  const cw = aspect * h;
  const ch = cw * between(r, 0.82, 0.95);
  const bottom = h - ch;
  const rTop = cw * 0.06;
  const trunk = flaredTrunk(r, bottom + ch * 0.3, rTop, { bare: bottom });
  const lean = between(r, 0.03, 0.08) * cw * (r() < 0.5 ? -1 : 1);
  const crown = crownPart(r, { lod: 0, leaf: 'young', lobes: 3 + Math.floor(r() * 2), style: styleOf(t), top: r() < 0.5, floor: -0.6, size: V(cw, ch, cw * between(r, 0.85, 0.95)), at: V(lean, bottom, 0), tones: crownTones('bush') });
  return finish([trunk, crown], { foot: 0.8 });
}
