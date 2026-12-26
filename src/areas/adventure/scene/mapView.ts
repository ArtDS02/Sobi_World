// Drawing an exploration area (spec §3.2): the ground baked from its tiles (zone tile art when there is some, flat colours until GĐ14)
// with the small dressing scattered on it (decals.ts),
// the props standing on their footprints (drawn as wide as their base, sorted by the bottom edge so the walker passes behind tall
// ones), the things (chests, gates, springs, travellers, stones, shrine, portal) and the enemy groups with their element icons. Phaser
// only; the numbers come from the content and the scene state.
import * as Phaser from 'phaser';
import { followContactShadow } from '../../../ui/world/contactShadow';
import { FALLBACK_PROP_KEY, textureKey } from '../../../ui/world/keys';
import { PROPS, type AreaMap } from '../logic/config/content';
import { thingsOf, type Thing } from '../logic/maps';
import { decalsOf, wallPropsOf } from './decals';
import { drawCliffs } from './mapCliffs';
import { dressCorruption } from './mapCorruption';
import { chestSparkle, corruptionMarks, foeLabel, NO_MARKS, sleepMark, type CorruptionMarks } from './foeMarks';
import { ExitSigns } from './exitSigns';
import { drawCover } from './mapCovers';
import { edgeColour, layGround } from './mapGround';
import { layScenery, type SceneryFades } from './mapScenery';
import { layScene } from './mapScene';
import { chestArt, crackArt, MIMIC_ART, puzzleArt, SPRING_ART } from './mapKit';
import { dressArea, type AreaDressing } from './mapDepth';
import type { AdventureSceneState } from './sceneState';

export const zoneOfMapId = (map: AreaMap): string => map.zoneId.replace(/^zone_/, '');

export { edgeColour };

/** The art of a thing, by its state; `has` says whether a kit picture is loaded (else the older art). */
export function thingArt(t: Thing, map: AreaMap, s: AdventureSceneState, has: (id: string) => boolean = () => false): { id: string; state?: string } {
  switch (t.kind) {
    case 'chest': {
      // The kit's chest of its kind (decision 045), else the older one.
      const open = s.openedChests.includes(t.id);
      const kit = chestArt(map.chests.find((c) => c.id === t.id)?.type, open);
      return has(kit) ? { id: kit } : { id: 'adv_chest', state: open ? 'open' : 'closed' };
    }
    case 'node':
      return { id: map.nodes.find((n) => n.id === t.id)?.kind === 'ore' ? 'adv_node_ore' : 'adv_node_herb' };
    case 'gate': {
      const gate = map.gates.find((g) => g.id === t.id);
      // A false wall: the kit's boulder or cracked wall, broken once opened; else the zone's wall tile with a crack (decision 045).
      if (gate?.look === 'crack') {
        const kit = crackArt(zoneOfMapId(map), t.id, s.openedGates.includes(t.id));
        return kit && has(kit) ? { id: kit } : { id: `adv_tile_${zoneOfMapId(map)}_wall` };
      }
      return { id: `adv_gate_${(gate?.element ?? 'void').toLowerCase()}` };
    }
    case 'puzzle': {
      // An element device, dark until lit (the kit's own pair), else the shrine dimmed.
      const p = map.puzzles.find((x) => x.id === t.id);
      const kit = puzzleArt(t.id, p?.element ?? 'LIGHT', s.litPuzzles.includes(t.id));
      return has(kit) ? { id: kit } : { id: 'adv_shrine' };
    }
    case 'spring': {
      const kit = SPRING_ART[zoneOfMapId(map)];
      return kit && has(kit) ? { id: kit } : { id: 'adv_spring' };
    }
    case 'npc':
      return { id: 'adv_npc_traveler' };
    case 'lore':
      return { id: 'adv_lore_stone' };
    case 'shrine':
      return { id: 'adv_shrine' };
    case 'portal':
      return { id: 'adv_portal', state: s.portalLit ? 'on' : 'off' };
    case 'exit':
      return { id: 'adv_exit' };
  }
}

const key = (scene: Phaser.Scene, id: string, state?: string): string => {
  const k = textureKey(id, state ?? 'asset');
  return scene.textures.exists(k) ? k : FALLBACK_PROP_KEY;
};

/** An image whose bottom-centre stands on the bottom edge of a rectangle of tiles, as wide as `w` tiles × scale. */
function standOn(scene: Phaser.Scene, k: string, map: AreaMap, x: number, y: number, w: number, h: number, scale = 1): Phaser.GameObjects.Image {
  const t = map.tile;
  const img = scene.add.image((x + w / 2) * t, (y + h) * t, k).setOrigin(0.5, 1);
  const width = w * t * scale;
  const ratio = img.height > 0 ? img.width / img.height : 1;
  img.setDisplaySize(width, width / Math.max(0.2, ratio));
  img.setDepth((y + h) * t);
  return img;
}

export interface MapObjects {
  layer: Phaser.GameObjects.Container;
  things: Map<string, Phaser.GameObjects.Image>;
  /** Each group's picture with its resting scale and its own breathing phase, its shadow and its tag. */
  groups: Map<
    string,
    {
      img: Phaser.GameObjects.Image;
      sx: number;
      sy: number;
      phase: number;
      shadow: Phaser.GameObjects.Ellipse;
      label: Phaser.GameObjects.Container;
      /** A dark glow under a group corrupted 3 or more, and the Zzz over a sleeping one (decision 045). */
      aura: Phaser.GameObjects.Image | null;
      zzz: Phaser.GameObjects.Image | Phaser.GameObjects.Text | null;
      /** Its corruption marks (decision 045): violet veins on the ground under it from 3, crystal spikes behind it from 4. */
      marks: CorruptionMarks;
    }
  >;
  sparkles: Map<string, Phaser.GameObjects.Text>;
  /** The signs at the ways out, and the mist over a shut one. */
  signs: ExitSigns;
  dressing: AreaDressing;
  /** The overhead covers over hidden places, drawn over the party (decision 045). */
  covers: Map<string, Phaser.GameObjects.Container>;
  /** The hand-placed decorations that fade near the party (decision 047). */
  scenery: SceneryFades;
}

/** Builds the whole area; `destroy` the returned layer to drop it. `motion` = false (reduced motion): the dressing stays still. */
export function buildMap(scene: Phaser.Scene, map: AreaMap, s: AdventureSceneState, motion = true): MapObjects {
  const t = map.tile;
  const zone = zoneOfMapId(map);
  const layer = scene.add.container(0, 0);
  // A painted area (map.scene) lays its one picture; the others are drawn from their tiles, cliffs and scattered dressing.
  const painted = !!map.scene;
  const depth = dressArea(scene, layer, map, zone, motion, painted);
  depth.under();
  if (painted) layScene(scene, layer, map, edgeColour(map));
  else {
    layGround(scene, layer, map, zone);
    drawCliffs(scene, layer, map, zone);
  }
  const dressing = depth.ground();
  dressCorruption(scene, layer, map, s.corruption, motion);
  for (const d of painted ? [] : decalsOf(map, zone)) {
    const k = textureKey(d.art);
    if (!scene.textures.exists(k)) continue;
    const img = scene.add.image(d.x, d.y, k).setOrigin(0.5, 1).setDepth(-9).setFlipX(d.flip);
    img.setDisplaySize(d.size, (d.size * img.height) / Math.max(1, img.width));
    layer.add(img);
  }
  // The kit's trees, rocks and ruins along the edges of the way, sorted with the walker by their foot.
  for (const d of painted ? [] : wallPropsOf(map, zone)) {
    const k = textureKey(d.art);
    if (!scene.textures.exists(k)) continue;
    const img = scene.add.image(d.x, d.y, k).setOrigin(0.5, 1).setDepth(d.y).setFlipX(d.flip);
    layer.add(img.setDisplaySize(d.size, (d.size * img.height) / Math.max(1, img.width)));
  }
  for (const p of map.props) {
    const def = PROPS[p.prop];
    if (def) layer.add(standOn(scene, key(scene, def.art), map, p.x, p.y, def.w, def.h, def.scale));
  }
  const scenery = layScenery(scene, layer, map);
  const things = new Map<string, Phaser.GameObjects.Image>();
  const sparkles = new Map<string, Phaser.GameObjects.Text>();
  for (const th of thingsOf(map)) {
    if (th.kind === 'exit') continue;
    const a = thingArt(th, map, s, (id) => scene.textures.exists(textureKey(id)));
    const img = standOn(scene, key(scene, a.id, a.state), map, th.x, th.y, th.w, th.h, 1);
    // A tall thin device (a lightning rod) or a chest no taller than its place; its lit picture keeps the same scale.
    const tallest = th.kind === 'puzzle' ? 1.8 : th.kind === 'chest' ? 1.2 : Infinity;
    if (img.displayHeight > tallest * t) img.setScale(img.scaleX * ((tallest * t) / img.displayHeight));
    things.set(th.id, img);
    if (a.id === 'adv_npc_traveler' && img.texture.key !== FALLBACK_PROP_KEY) {
      const shadow = scene.add.image(img.x, img.y, img.texture.key).setDepth(img.depth - 0.01);
      followContactShadow(shadow, img, 0.09);
      layer.add(shadow);
    }
    layer.add(img);
    if (th.kind === 'gate' && a.id.startsWith('adv_tile_')) {
      // Laid exactly over its tiles like the wall around it, with a crack across.
      img.setOrigin(0).setPosition(th.x * t, th.y * t).setDisplaySize(th.w * t, th.h * t);
      layer.add(img.setData('crack', crackOver(scene, map, th)).getData('crack') as Phaser.GameObjects.Graphics);
    }
    if (th.kind === 'chest') {
      const sp = chestSparkle(scene, (th.x + 0.5) * t, (th.y - 0.2) * t);
      sparkles.set(th.id, sp);
      layer.add(sp);
    }
  }
  const groups: MapObjects['groups'] = new Map();
  for (const g of s.groups) {
    // A mimic wears a closed chest, a tile high (decision 045).
    const mimic = scene.textures.exists(textureKey(MIMIC_ART)) ? textureKey(MIMIC_ART) : key(scene, 'adv_chest', 'closed');
    const img = scene.add.image(0, 0, g.disguised ? mimic : key(scene, g.art)).setOrigin(0.5, 1);
    // The picture keeps its empty margins here (the diorama trims them): it is drawn so that what shows is as big as the rank says.
    const size = g.disguised ? 1 : g.size;
    const frameH = g.disguised ? 1 : g.drawn.frameH;
    const shape = img.height > 0 ? img.width / img.height : 1;
    const ratio = g.disguised ? shape : g.drawn.w / g.size;
    img.setOrigin(0.5, g.disguised ? 1 : 1 - g.drawn.foot).setDisplaySize(frameH * t * shape, frameH * t);
    // Corruption darkens the picture toward violet; a golden variant shines gold instead.
    img.setTint(g.disguised ? 0xffffff : g.affix?.golden ? 0xffe27a : (CORRUPTION_TINT[g.corruption - 1] ?? 0xffffff));
    const shadow = scene.add.ellipse(0, 0, size * t * ratio * 0.7, size * t * 0.18, g.corruption >= 3 ? 0x3a0a4a : 0x000000, g.corruption >= 3 ? 0.4 : 0.22);
    const aura = g.corruption >= 3 && !g.disguised ? scene.add.image(0, 0, 'adv-fx-blob').setDisplaySize(size * t * ratio * 1.3, size * t * 0.75).setTint(0x4a0f6a).setAlpha(0) : null;
    const zzz = g.asleep ? sleepMark(scene, t) : null;
    const marks = g.disguised ? NO_MARKS : corruptionMarks(scene, g.corruption, size * t, ratio);
    const phase = [...g.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7) % 100;
    const label = foeLabel(scene, g.name);
    groups.set(g.id, { img, sx: img.scaleX, sy: img.scaleY, phase, shadow, label, aura, zzz, marks });
    layer.add([shadow, ...(marks.veins ? [marks.veins] : []), ...(aura ? [aura] : []), ...marks.spikes, img, ...(zzz ? [zzz] : []), label]);
  }
  const signs = new ExitSigns(scene, map);
  const covers = new Map<string, Phaser.GameObjects.Container>();
  for (const c of map.covers) covers.set(c.id, drawCover(scene, map, c));
  layer.once(Phaser.GameObjects.Events.DESTROY, () => (covers.forEach((g) => g.destroy()), signs.dispose()));
  return { layer, things, groups, sparkles, signs, dressing, covers, scenery };
}

/** The crack across a false wall: a dark zigzag over its rock. */
function crackOver(scene: Phaser.Scene, map: AreaMap, th: { x: number; y: number; w: number; h: number }): Phaser.GameObjects.Graphics {
  const cx = (th.x + th.w / 2) * map.tile;
  const top = (th.y + 0.12) * map.tile;
  const h = th.h * map.tile * 0.76;
  const g = scene.add.graphics().lineStyle(3, 0x2a1d14, 0.85);
  g.beginPath().moveTo(cx - 4, top);
  for (let i = 1; i <= 5; i += 1) g.lineTo(cx + (i % 2 === 0 ? -7 : 7), top + (h * i) / 5);
  return g.strokePath();
}

/** Tint of a group's picture by corruption 1–5 (decision 045): from its own colours toward a sick violet. */
export const CORRUPTION_TINT = [0xffffff, 0xf0e2f6, 0xe0c8ee, 0xcfaae6, 0xb98ad8];

/** Re-points the things whose state changed (a chest opened, a gate gone, a portal lit). */
export function refreshThings(scene: Phaser.Scene, map: AreaMap, objs: MapObjects, s: AdventureSceneState) {
  for (const th of thingsOf(map)) {
    const img = objs.things.get(th.id);
    if (!img) continue;
    if (th.kind === 'gate') {
      // A kit false wall stays, broken; any other gate goes once opened.
      const wall = thingArt(th, map, s, (id) => scene.textures.exists(textureKey(id)));
      if (!wall.id.startsWith('adv_tile_') && wall.id.startsWith('adv_map_')) {
        const k = key(scene, wall.id);
        if (img.texture.key !== k) img.setTexture(k);
        continue;
      }
      img.setVisible(!s.openedGates.includes(th.id));
      (img.getData('crack') as Phaser.GameObjects.Graphics | undefined)?.setVisible(img.visible);
      continue;
    }
    const a = thingArt(th, map, s, (id) => scene.textures.exists(textureKey(id)));
    const k = key(scene, a.id, a.state);
    if (img.texture.key !== k) img.setTexture(k);
    if (th.kind === 'puzzle' && a.id === 'adv_shrine') img.setTint(s.litPuzzles.includes(th.id) ? 0xfff2b0 : 0x8a8a9a);
    const used = (th.kind === 'node' || th.kind === 'npc' || th.kind === 'shrine') && s.usedSpots.includes(th.id);
    img.setAlpha(used || (th.kind === 'spring' && s.springUsed) ? 0.55 : 1);
  }
}
