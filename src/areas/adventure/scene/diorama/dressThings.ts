// What stands on the open ground of the diorama: grass tufts and flowers that bend away from the party, a border of grass along the
// paths, reeds on the banks (never above half a tile on a tile one can walk on), the landmark props, the decorations, the things of the
// area (stones, gates, springs, travellers, exits…) and the enemy groups and chests (foes.ts brings those to life).
// Pictures come by id through the host's resolver; what each thing shows follows the scene state, as in the 2D map (`thingArt`).
import * as THREE from 'three';
import { BATTLE_FX, ENEMIES, PROPS, type AreaMap } from '../../logic/config/content';
import { thingsOf } from '../../logic/maps';
import { decorOf } from '../../logic/scenery';
import { chestArt, exitArt, MIMIC_ART } from '../mapKit';
import { chestObject } from './geo/instances';
import { thingArt, zoneOfMapId } from '../mapView';
import type { AdventureSceneState } from '../sceneState';
import { SPRITE, cardOf, type ArtFn } from './artKit';
import { buildBarrier } from './barriers';
import { TILT, cardBatch, shadowStandIns, type CardLook, type CardUniforms, type Placed } from './cards';
import { decksOf, deckAt } from './decks';
import { recolor, reedCard, softEdges } from './extraArt';
import { K, heightAt, kindAt, weightsAt, type Grid } from './field';
import { crackCard } from './cracks';
import { Foes } from './foes';
import { InkPool } from './inkPool';
import { LandmarkGlow } from './landmarkGlow';
import { Spores } from './spores';
import { WheelSpin, WindowLamp } from './marshLife';
import { hash2, noise2 } from './noise';
import { tuftCard, type Card } from './textures';

/** Height of a tall landmark (an oak, a dead tree) as a multiple of its footprint's width over the picture's aspect (a wide one keeps 1.45). */
const LANDMARK = 1.6;
/** Landmarks drawn larger than their footprint says, kept whole (their grey stones are no painted shadow) and alive with a soft glow. */
const LANDMARKS: Readonly<Record<string, { scale: number; glow: boolean; spores?: boolean; /** A warm lamp in the window (u, v on the picture). */ lamp?: readonly [number, number]; /** No cast shadow from a stand-in (it showed as a hard block): a soft round one under it. */ soft?: boolean }>> = {
  prop_adv_lm_f2: { scale: 1.2, glow: true },
  prop_adv_lm_f3: { scale: 1.15, glow: false },
  prop_adv_lm_n1: { scale: 1.1, glow: false, spores: true },
  prop_adv_lm_n2: { scale: 1.35, glow: false, soft: true },
  prop_adv_lm_n3: { scale: 1.55, glow: false, soft: true, lamp: [0.385, 0.36] },
};
const FOE_H: Record<string, number> = { normal: 1.7, elite: 2.3, mutant: 2.0, subboss: 2.6, boss: 3.2, special: 2.2 };

export interface Things {
  group: THREE.Group;
  foes: Foes;
  /** Breathes the glow of the exits (call each frame with the clock, seconds). */
  glow(t: number): void;
}

/** A soft dark ellipse lying on the ground (a thing's contact shadow), `w` × `d` tiles. */
function contactShadow(blob: THREE.Texture, x: number, y: number, z: number, w: number, d: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: blob, color: 0x050c05, transparent: true, opacity: 0.55, depthWrite: false }));
  m.position.set(x, y + 0.05, z);
  m.scale.set(w, 1, d);
  m.renderOrder = 3;
  return m;
}

export async function dressThings(art: ArtFn, map: AreaMap, g: Grid, u: CardUniforms, quality: number, blob: THREE.Texture, s: AdventureSceneState, opts: { /** Multiple of the reeds' density, drawn pale (default 1 = plain green). */ reeds?: number; /** Drawn size of an element device as a multiple of its default. */ deviceScale?: number; inkPools?: boolean; /** Share of the landmark's spores (default 1). */ spore?: number; /** Height of a shut barrier as a multiple of the default (a taller wall with a soft shadow at its foot). */ barrier?: number; /** Flowers and grass streaks on the high ground (a plateau of tall cliffs). */ plateau?: boolean; /** The code-built geometry draws the grass, flowers and reeds (geo/dressGeo.ts) and no card is see-through. */ geo?: boolean } = {}): Promise<Things> {
  const { inkPools = false, spore = 1, barrier = 1, plateau = false, reeds: reedK = 1, deviceScale = 1, geo = false } = opts;
  const see = !geo;
  const group = new THREE.Group();
  const ground = (x: number, z: number) => heightAt(g, x, z);
  const r = (x: number, y: number, k: number) => hash2(Math.round(x * 97), Math.round(y * 89), k);
  const walkable = (x: number, z: number) => x >= 0 && z >= 0 && x < g.cols && z < g.rows && !g.blocked[Math.floor(z) * g.cols + Math.floor(x)];
  const add = (card: Card | null, items: Placed[], look: CardLook, shadow?: [[number, number, number], number]) => {
    if (!card || !items.length) return;
    group.add(cardBatch(card, items, u, look));
    if (shadow) group.add(shadowStandIns(items, card.aspect, shadow[0], shadow[1]));
  };

  /** The grass, flowers and reeds of the open ground: the geometry draws its own (geo/dressGeo.ts). */
  const plant = (card: Card, items: Placed[], look: CardLook) => {
    if (!geo) add(card, items, look);
  };

  /** Things that move on their own each frame (a landmark's glow). */
  const lives: ((t: number) => void)[] = [];

  // Grass tufts and flowers on the open grass. Low: at most half a tile.
  const tufts: Placed[][] = [[], [], []];
  const ts = 0.62 / Math.sqrt(quality);
  for (let z = 0.2; z < g.rows; z += ts)
    for (let x = 0.2; x < g.cols; x += ts) {
      const jx = x + (r(x, z, 14) - 0.5) * ts;
      const jz = z + (r(x, z, 15) - 0.5) * ts;
      const [path, forest, water, rk] = weightsAt(g, jx, jz);
      if (path + forest + water + rk > 0.25 || r(x, z, 16) > 0.42 + noise2(jx * 0.35, jz * 0.35, 3) * 0.5) continue;
      const v = noise2(jx * 0.45, jz * 0.45, 8) > 0.6 && r(x, z, 17) < 0.55 ? 2 : r(x, z, 18) < 0.5 ? 0 : 1;
      tufts[v]!.push({ x: jx, z: jz, y: ground(jx, jz), h: 0.3 + r(x, z, 19) * 0.2, flip: r(x, z, 20) < 0.5 });
    }
  tufts.forEach((items, i) => plant(tuftCard(100 + i, i === 2), items, { sway: 1.6, tilt: TILT, push: 0.28 }));

  // The high ground of a map of tall cliffs: patches of flowers and darker grass streaks, so the plateau is no flat green sheet.
  if (plateau) {
    const flowers: Placed[] = [];
    const streaks: Placed[] = [];
    for (let z = 0.1; z < g.rows; z += 0.28)
      for (let x = 0.1; x < g.cols; x += 0.28) {
        const jx = x + (r(x, z, 41) - 0.5) * 0.28;
        const jz = z + (r(x, z, 42) - 0.5) * 0.28;
        if (kindAt(g, Math.floor(jx), Math.floor(jz)) !== K.high || !walkable(jx, jz)) continue;
        const patch = noise2(jx * 0.3, jz * 0.3, 51);
        const at = { x: jx, z: jz, y: ground(jx, jz), h: 0.3 + r(x, z, 43) * 0.2, flip: r(x, z, 44) < 0.5 };
        if (patch > 0.6 && r(x, z, 45) < 0.5) flowers.push(at);
        else if (patch < 0.38 && r(x, z, 46) < 0.3) streaks.push({ ...at, h: 0.4 + r(x, z, 47) * 0.1 });
      }
    plant(tuftCard(300, true), flowers, { sway: 1.6, tilt: TILT, push: 0.28 });
    plant(tuftCard(400, false), streaks, { sway: 1.4, tilt: TILT, push: 0.25 });
  }

  // A dense border of grass along every path and reeds on the banks (never on a bridge deck).
  const edge: Placed[] = [];
  const reeds: Placed[] = [];
  const decks = decksOf(g);
  for (let z = 0.15; z < g.rows; z += 0.3)
    for (let x = 0.15; x < g.cols; x += 0.3) {
      const jx = x + (r(x, z, 30) - 0.5) * 0.3;
      const jz = z + (r(x, z, 31) - 0.5) * 0.3;
      if (deckAt(decks, jx, jz)) continue;
      const [path, forest, water, rk] = weightsAt(g, jx, jz);
      const at = { x: jx, z: jz, y: ground(jx, jz), flip: r(x, z, 32) < 0.5 };
      if (forest < 0.2 && water < 0.2 && rk < 0.2 && path > 0.3 && path < 0.5 && r(x, z, 33) < 0.7) edge.push({ ...at, h: 0.3 + r(x, z, 34) * 0.2 });
      if (water > (reedK > 1 ? 0.14 : 0.24) && water < (reedK > 1 ? 0.52 : 0.47) && noise2(jx * 0.6, jz * 0.6, 12) > (reedK > 1 ? 0.34 : 0.42) && r(x, z, 37) < 0.45 * Math.min(reedK, 2.2)) {
        const tall = 0.7 + r(x, z, 38) * 0.45;
        reeds.push({ ...at, h: walkable(jx, jz) ? Math.min(0.5, tall) : tall });
      }
    }
  plant(tuftCard(200, false), edge, { sway: 1.4, tilt: TILT, push: 0.25 });
  plant(reedCard(7, reedK > 1), reeds, { sway: 1.2, tilt: TILT, push: 0.2 });

  // The landmark props: they stand on the back half of their footprint, their picture overhangs the front.
  for (const p of map.props) {
    const def = PROPS[p.prop];
    const plain = def ? await cardOf(art, def.art) : null;
    if (!def || !plain) continue;
    const x = p.x + def.w / 2;
    const z = p.y + def.h - 0.3;
    const look = LANDMARKS[p.prop];
    const card = look ? await cardOf(art, def.art, true) : plain;
    // A landmark is the biggest thing in the area: drawn well above the ordinary trees (about 1/6 of the frame wide).
    if (!card) continue;
    const h = (def.w / card.aspect) * (card.aspect < 1 ? LANDMARK : 1.45) * (look?.scale ?? 1);
    add(card, [{ x, z, y: ground(x, z), h }], { sway: 0.35, tilt: TILT, see }, look?.soft ? undefined : [[0.7, 0.4, 0.26], 0.14]);
    if (look?.soft) group.add(contactShadow(blob, x, ground(x, z), z - 0.2, def.w * 1.5, 2.6));
    if (look?.glow) {
      const lg = new LandmarkGlow(new THREE.Vector3(x, ground(x, z), z), h * card.aspect, h, blob);
      group.add(lg.group);
      lives.push((t) => lg.update(t, 1));
    }
    if (look?.lamp) {
      const lamp = new WindowLamp(new THREE.Vector3(x, ground(x, z), z), h * card.aspect, h, blob, look.lamp[0], look.lamp[1]);
      group.add(lamp.group);
      lives.push((t) => lamp.update(t));
    }
    if (look?.spores) {
      const sp = new Spores(new THREE.Vector3(x, ground(x, z), z), h * card.aspect, h, blob, Math.max(4, Math.round(26 * quality * spore)));
      group.add(sp.group);
      lives.push((t) => sp.update(t, 1));
    }
  }

  // Hand-placed decorations (decision 047) and the things of the area, one batch per picture.
  const pictures = new Map<string, { card: Card; items: Placed[] }>();
  const put = async (id: string, state: string | undefined, x: number, z: number, width: number, keep: boolean | number = false) => {
    const key = `${id}|${state ?? ''}|${keep}`;
    let p = pictures.get(key);
    if (!p) {
      const loaded = await cardOf(art, id, keep, state);
      if (!loaded) return;
      // The log tunnel's picture is cut by its own frame at the top and the right: those edges melt into the woods.
      const card = id.endsWith('exit_log_tunnel') ? softEdges(loaded, { top: 0.16, right: 0.2 }) : loaded;
      p = { card, items: [] };
      pictures.set(key, p);
    }
    p.items.push({ x, z, y: ground(x, z), h: width / p.card.aspect, flip: false });
    return width / p.card.aspect;
  };
  for (const d of decorOf(map)) await put(d.art, undefined, d.x, d.y, d.w);
  const has = (id: string) => art(id) !== null;
  const cracks: Placed[] = [];
  const glows: THREE.Sprite[] = [];
  const zone = zoneOfMapId(map);
  for (const t of thingsOf(map)) {
    if (t.kind === 'chest') continue;
    if (t.kind === 'exit') {
      const e = map.exits.find((x) => x.id === t.id);
      const open = s.exits.find((x) => x.id === t.id)?.open ?? true;
      const id = exitArt(zone, e?.kind, open);
      const wide = Math.max(t.w, t.h) + 1.7;
      // Shut: what the 2D map draws barring it (the zone's bramble), as a thorny wall over the exit's tiles; open: the passage.
      const bar = !open && id ? await cardOf(art, id) : null;
      if (bar) group.add(buildBarrier(bar, t, u, ground, 41, 1.25 * barrier));
      if (bar && barrier > 1) group.add(contactShadow(blob, t.x + t.w / 2, ground(t.x + t.w / 2, t.y + t.h), t.y + t.h - 0.1, t.w + 1.4, 1.8));
      else if (id) await put(id, undefined, t.x + t.w / 2, t.y + t.h - 0.1, wide);
      // A soft warm-gold glow on the ground at an open exit (a shut one has its ember thorns: a glow there showed through the bramble
      // as a box). It stands on the ground, never over the party.
      if (open) {
        const spot = new THREE.Sprite(new THREE.SpriteMaterial({ map: blob, color: new THREE.Color(1.6, 1.35, 0.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 }));
        spot.position.set(t.x + t.w / 2, ground(t.x + t.w / 2, t.y + t.h / 2) + 0.35, t.y + t.h / 2);
        spot.scale.set(wide * 1.5, wide * 0.8, 1);
        glows.push(spot);
        group.add(spot);
      }
      continue;
    }
    const a = thingArt(t, map, s, has);
    if (t.kind === 'gate' && !a.id.startsWith('adv_map_') && !a.id.startsWith('adv_tile_')) {
      // An element gate (the 2D map hides it once opened): while shut, a thorny wall over its tiles, like a shut exit.
      if (s.openedGates.includes(t.id)) continue;
      const plainBar = await cardOf(art, a.id, false, a.state);
      // The water gate's picture is a fire's flames (TODO in docs/ASSET_TODO.md): turned to cold blue so it reads as the element it asks for.
      const bar = plainBar && a.id === 'adv_gate_water' ? recolor(plainBar, 'hue-rotate(185deg) saturate(1.15)') : plainBar;
      if (bar) {
        group.add(buildBarrier(bar, t, u, ground, 43, 1.25 * barrier));
        if (barrier > 1) group.add(contactShadow(blob, t.x + t.w / 2, ground(t.x + t.w / 2, t.y + t.h), t.y + t.h - 0.1, t.w + 1.4, 1.8));
        continue;
      }
    }
    // A boulder gate: its painted ground shadow is cut away (it would show as a hard band) and a soft round one lies under it.
    const boulder = t.kind === 'gate' && a.id.includes('boulder');
    if (boulder) group.add(contactShadow(blob, t.x + t.w / 2, ground(t.x + t.w / 2, t.y + t.h - 0.3), t.y + t.h - 0.35, t.w * 0.95, 2));
    const wide = Math.max(1.1, t.w + 0.4) * (t.kind === 'puzzle' ? deviceScale : 1);
    const bh = await put(a.id, a.state, t.x + t.w / 2, t.y + t.h - 0.12, wide, boulder ? 0.85 : false);
    // A lit water wheel turns: glints ride its rim and drops spill off it.
    if (t.kind === 'puzzle' && a.id.includes('wheel') && s.litPuzzles.includes(t.id) && bh) {
      const foot = new THREE.Vector3(t.x + t.w / 2, ground(t.x + t.w / 2, t.y + t.h - 0.12), t.y + t.h - 0.12);
      const spin = new WheelSpin(foot, wide, bh, blob);
      group.add(spin.group);
      lives.push((tt) => spin.update(tt));
    }
    // The cracks of a stone that has a crack (drawn in code), in front of its picture.
    if (boulder && bh && t.kind === 'gate' && !s.openedGates.includes(t.id)) cracks.push({ x: t.x + t.w / 2, z: t.y + t.h - 0.04, y: ground(t.x + t.w / 2, t.y + t.h - 0.04) + bh * 0.2, h: bh * 0.62, flip: false });
  }
  for (const { card, items } of pictures.values()) add(card, items, { sway: 0, tilt: TILT, see }, [[0.5, 0.4, 0.4], 0]);
  add(crackCard(), cracks, { sway: 0, tilt: TILT, see });

  // The waterfall is drawn by waterfall.ts (the view builds it from the `w` tiles).

  // Enemy groups and chests (a boss of the corruption stands in a pool of its ink).
  const foes = new Foes(u, blob, ground);
  group.add(foes.group);
  const mimic = await cardOf(art, MIMIC_ART, true, undefined, SPRITE);
  for (const gr of map.groups) {
    if (inkPools && gr.kind === 'boss') {
      const pool = new InkPool(blob, gr.x + 0.5, ground(gr.x + 0.5, gr.y + 0.9), gr.y + 0.9);
      group.add(pool.group);
      lives.push((t) => pool.update(t));
    }
    const view = s.groups.find((x) => x.id === gr.id);
    const id = view?.art ?? ENEMIES[gr.pool[0]?.enemies[0] ?? '']?.art;
    const card = id ? await cardOf(art, id, true, undefined, SPRITE) : null;
    if (!card) continue;
    foes.addFoe({ id: gr.id, card, mimic, x: gr.x + 0.5, z: gr.y + 0.9, h: (view?.size || FOE_H[gr.kind ?? 'normal'] || 1.7) * ((id && BATTLE_FX.creatures[id]?.mapScale) || 1), phase: hash2(gr.x, gr.y, 22) * 6 });
    if (view) foes.setFoe(gr.id, { asleep: view.asleep, defeated: view.defeated, golden: !!view.affix?.golden, disguised: view.disguised });
  }
  for (const c of map.chests) {
    const [card, openCard] = await Promise.all([cardOf(art, chestArt(c.type, false), true, undefined, SPRITE), cardOf(art, chestArt(c.type, true), true, undefined, SPRITE)]);
    if (!card) continue;
    // The geometry's chest: the kit's 3D box in the middle of its tile (the picture stands at the tile's front edge).
    const model = geo ? chestObject(u, Math.floor(hash2(c.x, c.y, 24) * 2 ** 31)) : undefined;
    foes.addChest({ id: c.id, card, openCard, x: c.x + 0.5, z: c.y + (model ? 0.55 : 0.9), phase: hash2(c.x, c.y, 23) * 6, model });
    foes.setChest(c.id, s.openedChests.includes(c.id));
  }
  const glow = (t: number) => {
    lives.forEach((f) => f(t));
    glows.forEach((s, i) => (s.material.opacity = 0.32 + 0.2 * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 2))));
  };
  return { group, foes, glow };
}
