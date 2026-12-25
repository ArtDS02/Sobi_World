// The trees of the object kit (docs/agent-loop/forest-3d/design5-lookdev.md §A2–A3, after design3-trees.md §A3), drawn like the
// lookdev pictures: every crown is MANY small overlapping leaf puffs on 3–6 lobes (kit/crown.ts `puffCrown`, kit/puffs.ts), on a
// flared trunk whose foot spreads into 3–5 root ridges (one welded 12-sided tube) in the measured bark's two tones, 2–3 branches
// reaching into the crown. Each kind its own shape:
// - oak (L2): a full round crown over a trunk showing about a third of the height;
// - grove (the area's landmark, L3's group): a bigger round crown held high;
// - canopy (L3's broad tree): a low, wide roof of 5–6 lobes;
// - pine: 5–7 drooping tiers with soft scalloped rims, blue-green (unchanged here, C1b-3b);
// - sapling (scene only, L5): a young tree, 4–6 separate clumps each on its own branch.
// The `lod` copy of an oak or a canopy keeps the same puff centres on the plainest balls and a bare trunk stub; `lod` 2 the
// biggest few puffs. The puffs' tones are the lookdev tables (crownTones.ts LOOKDEV), picked in the shader (toon.ts `puff`).
import * as THREE from 'three';
import { PALETTE } from '../palette';
import { crownTones, puffCrown, seededLobes, type Lobe, type Lod, type PuffCrown } from './crown';
import { lookBark, roots } from './roots';
import { between, finish, lerp, limb, lin, meshOf, mix, part, rngOf, type Part, type Rng } from './shape';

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
export function flaredTrunk(r: Rng, top: number, rTop: number, o: { bare?: number; sides?: number; paint?: (p: THREE.Vector3, n: THREE.Vector3) => THREE.Color; flare?: number; roots?: readonly [number, number]; bend?: number } = {}): Part {
  const sides = o.sides ?? SIDES;
  const lobes = 3 + Math.floor(r() * 3);
  const turn = Math.floor(r() * sides) * ((Math.PI * 2) / sides);
  const amp = between(r, ...(o.roots ?? [0.35, 0.5]));
  const flare = o.flare ?? FLARE;
  const bark = Array.from({ length: sides }, () => [between(r, -1, 1), r() * Math.PI * 2] as const);
  // A gentle bow of the bare trunk (C1b-3a v3: no straight tube), `bend` × rTop at most mid-way, its way seeded, none at either end.
  const bendA = o.bend ? r() * Math.PI * 2 : 0;
  const bendK = (o.bend ?? 0) * rTop;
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
      const rad = rTop * (1 + flare * f + amp * lobe * f) + relief;
      const w = bendK * Math.sin(Math.PI * Math.min(1, y / Math.max(1e-3, bare))) * (1 - f);
      pos.push(Math.cos(a) * rad + Math.cos(bendA) * w, y, Math.sin(a) * rad + Math.sin(bendA) * w);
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
    return k % 3 === 0 ? 0.74 : k % 3 === 1 ? 1.06 : 1;
  };
  const paint = o.paint ?? barkPaint;
  return part(g, (p, n) => paint(p, n).multiplyScalar(groove(p)));
}

/** A plain trunk stub (5 sides, no roots) for a tree whose foot is hidden by its neighbours. */
function stub(top: number, rad: number): Part {
  return part(new THREE.CylinderGeometry(rad * 0.8, rad, top, 5, 1, true).translate(0, top / 2, 0), barkPaint);
}

export { lookBark, roots, ROOT_REACH } from './roots';

/** The lookdev trunk (design5 §A3): a slight flare and 3–5 strong root ridges splaying into the ground, the measured bark. */
export const ROOTS = { paint: lookBark, flare: 1.05, roots: [0.75, 1.0] as const, bend: 0.35 };

/** A crown build per kind (design5 §A2.2, the counts measured on the lookdev crops in C1b/v3a/puffs.json): puffs per lobe, puff
 *  diameter / crown width, most puffs at Lod 0 (the kind's budget less trunk, branches and core: 80 triangles a puff), cap. */
export const BUILD = {
  oak: { perLobe: [5, 6], puff: [0.22, 0.27], max: 22, lodMax: 22, cap: 1.65 },
  grove: { perLobe: [5, 7], puff: [0.19, 0.235], max: 26, lodMax: 26, cap: 1.7 },
  canopy: { perLobe: [9, 11], puff: [0.13, 0.165], max: 56, lodMax: 32, cap: 1.6, bands: [0.55, 0.25] },
  sapling: { perLobe: [2, 3], puff: [0.27, 0.32], max: 14, lodMax: 14, cap: 1.7, bands: [0.55, 0.25] },
  bush: { perLobe: [13, 16], puff: [0.19, 0.24], max: 20, lodMax: 11, cap: 1.6, bands: [0.45, 0.15] },
  bushL: { perLobe: [9, 11], puff: [0.17, 0.21], max: 30, lodMax: 15, cap: 1.45, bands: [0.55, 0.2] },
} as const;
export type BuildKind = keyof typeof BUILD;

/** The crown part (id 1) of a tree or bush, its puffs laid out by its own random (`seed`), so every Lod has the same centres. */
export function crownPart(seed: number, kind: BuildKind, o: { lod: Lod; lobes: Lobe[]; size: THREE.Vector3; at: THREE.Vector3; out?: number; clumps?: boolean; coreLow?: boolean }): { part: Part; crown: PuffCrown } {
  const b: { perLobe: readonly [number, number]; puff: readonly [number, number]; max: number; lodMax: number; cap: number; bands?: readonly [number, number] } = BUILD[kind];
  const crown = puffCrown(rngOf(seed), { lod: o.lod, lobes: o.lobes, size: o.size, at: o.at, perLobe: b.perLobe, puff: b.puff, max: b.max, lodMax: b.lodMax, cap: b.cap, out: o.out, clumps: o.clumps, coreLow: o.coreLow, bands: b.bands });
  return { part: { geo: crown.geo, paint: lin(0xffffff), smooth: true, id: 1, keep: true }, crown };
}

/** 2–3 brown branches from the trunk's top into the front lobes (design5 §A3: seen in the crown's gaps), 5 sides each. */
function branches(r: Rng, crown: PuffCrown, from: THREE.Vector3, rad: number, n: number): Part[] {
  const lobes = [...crown.lobes].sort((a, b) => b.c[2] - a.c[2]).slice(0, n);
  return lobes.map((l) => {
    // Out to the lower rim of the lobe, where its puffs part: the tip shows in the crown's gaps at 52° (C1b-3a v3).
    const c = new THREE.Vector3(...l.c);
    const out = new THREE.Vector3(c.x - from.x, 0, c.z - from.z + 1e-6).normalize();
    const to = c.addScaledVector(out, Math.min(l.r[0], l.r[2]) * between(r, 0.55, 0.75)).setY(l.c[1] - l.r[1] * between(r, 0.25, 0.4));
    return part(limb(from, to, rad, rad * 0.35, 5), lookBark);
  });
}

/** A crown's seed, drawn before anything that differs by Lod. */
export const seedOfCrown = (r: Rng) => Math.floor(r() * 0xffffffff) >>> 0;
/** The crown's build of a variant (crown.ts `styled`): `t` is (variant + seed share) / 4, so each variant has its own. */
export const styleOf = (t: number) => Math.min(3, Math.floor(t * 4));
/** Trunk radius at the top, share of the crown's width (the picture: trunk / crown 0.20–0.28 across the flare's top). */
const TRUNK_SHARE = 0.115;

/**
 * Oak: `t` 0–1 picks the size, `aspect` = overall width / height at yaw 0. A full round crown of 4–5 lobes × 4–5 puffs (the lookdev
 * L2 oak) over a flared trunk showing about a third of the height (design5 §A3), 2–3 branches into the crown.
 */
export function oak(r: Rng, t: number, aspect: number, lod: Lod = 0): THREE.BufferGeometry {
  const cw = lerp(3.7, 4.3, t);
  const h = cw / aspect;
  const ch = h * [between(r, 0.63, 0.66), between(r, 0.65, 0.68), between(r, 0.61, 0.64), between(r, 0.63, 0.67)][styleOf(t)]!;
  const bottom = h - ch;
  const lean = between(r, 0.03, 0.08) * cw * (r() < 0.5 ? -1 : 1);
  const rTop = cw * TRUNK_SHARE;
  const into = ch * between(r, 0.25, 0.35);
  const lobes = seededLobes(r, 4 + (r() < 0.5 ? 1 : 0), { top: true, style: styleOf(t) });
  const depth = cw * between(r, 0.8, 0.88);
  const seed = seedOfCrown(r);
  const { part: crown, crown: c } = crownPart(seed, 'oak', { lod, lobes, size: V(cw, ch, depth), at: V(lean, bottom, 0) });
  if (lod) return finish([stub(bottom + into, rTop), crown], { foot: 0.8 });
  const trunk = flaredTrunk(r, bottom + into, rTop, { bare: bottom, ...ROOTS });
  return finish([trunk, ...roots(r, rTop), ...branches(r, c, V(lean * 0.3, bottom + ch * 0.12, 0), rTop * 0.55, 2 + (r() < 0.5 ? 1 : 0)), crown], { foot: 0.8 });
}

/** How far a grove's lobes sit from its axis: apart enough that the rim keeps a deep notch between two (the picture's T2 two;
 *  0.5 let the lobes merge to none on three of four variants, U3c v3). */
const GROVE_SPREAD = 0.62;

/** Grove (the landmark, the lookdev L3 group's trees): `aspect` = overall width / height; a bigger round crown of 4–5 lobes held
 *  high on a flared trunk, a slight seeded lean, 2–3 branches. */
export function grove(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const cw = lerp(4.15, 4.6, t);
  const h = cw / aspect;
  const ch = h * between(r, 0.65, 0.7);
  const bottom = h - ch;
  const rTop = cw * TRUNK_SHARE * 0.92;
  // The lean's side alternates with the build, so neighbouring variants lean apart.
  const lean = between(r, 0.03, 0.06) * cw * [-1, 1, 0, 1][styleOf(t)]!;
  const lobes = seededLobes(r, 4 + (r() < 0.5 ? 1 : 0), { top: true, spread: GROVE_SPREAD, style: styleOf(t) });
  const depth = cw * between(r, 0.8, 0.88);
  const seed = seedOfCrown(r);
  const { part: crown, crown: c } = crownPart(seed, 'grove', { lod: 0, lobes, size: V(cw, ch, depth), at: V(lean, bottom, 0) });
  const trunk = flaredTrunk(r, bottom + ch * between(r, 0.25, 0.32), rTop, { bare: bottom, ...ROOTS });
  return finish([trunk, ...roots(r, rTop), ...branches(r, c, V(lean * 0.3, bottom + ch * 0.12, 0), rTop * 0.55, 2 + (r() < 0.5 ? 1 : 0)), crown], { foot: 0.8 });
}

/** Canopy (the lookdev L3 broad tree): a wide low roof of 5–6 lobes × 5–6 puffs on a thick flared trunk; `aspect` = width / height. */
export function canopy(r: Rng, t: number, aspect: number, lod: Lod = 0): THREE.BufferGeometry {
  const cw = lerp(5, 5.8, t);
  const h = cw / aspect;
  const ch = h * between(r, 0.48, 0.54);
  const bottom = h - ch;
  const rTop = cw * 0.075;
  const into = ch * between(r, 0.25, 0.35);
  const lobes = seededLobes(r, 5 + (r() < 0.5 ? 1 : 0), { wide: true, spread: 0.55, style: styleOf(t) });
  const depth = cw * between(r, 0.5, 0.56);
  const lean = between(r, 0.03, 0.08) * cw * (r() < 0.5 ? -1 : 1);
  const seed = seedOfCrown(r);
  const { part: crown, crown: c } = crownPart(seed, 'canopy', { lod, lobes, size: V(cw, ch, depth), at: V(lean, bottom, 0), out: 0.75 });
  if (lod) return finish([stub(bottom + into, rTop), crown], { foot: 0.8 });
  const trunk = flaredTrunk(r, bottom + into, rTop, { bare: bottom, ...ROOTS });
  return finish([trunk, ...roots(r, rTop), ...branches(r, c, V(lean * 0.3, bottom + ch * 0.15, 0), rTop * 0.6, 3), crown], { foot: 0.8 });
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
