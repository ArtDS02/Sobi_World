// The painting behind the camp, the cards and the battles. One arena at a time is kept in memory (see ui/world/lateArt.ts).
import type * as Phaser from 'phaser';
import { textureKey } from '../../../ui/world/keys';
import { dropArt, wantArt } from '../../../ui/world/lateArt';
import { arenaOf } from '../logic/arena';
import { ZONES, type AreaMap } from '../logic/config/content';

const isArena = (id: string) => id.startsWith('bg_battle_');

/** Points the backdrop at `id`; it stays clear while its picture is still loading (the scene calls again when it arrives). */
export function showArt(scene: Phaser.Scene, backdrop: Phaser.GameObjects.Image, id: string) {
  wantArt(scene, id);
  const key = textureKey(id);
  const there = id !== '' && scene.textures.exists(key);
  backdrop.setVisible(true).setAlpha(there ? 1 : 0);
  if (!there || backdrop.texture.key === key) return;
  const before = backdrop.texture.key;
  backdrop.setTexture(key);
  if (isArena(before)) dropArt(scene, before);
}

/** The party walks in `map`: the arena of its fights is loaded before the first one starts. */
export function warmArena(scene: Phaser.Scene, map: AreaMap) {
  const zone = ZONES[map.zoneId];
  if (zone) wantArt(scene, arenaOf(zone, map.id, false));
}
