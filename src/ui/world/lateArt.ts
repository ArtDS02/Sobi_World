// The big paintings of the areas (their backdrops and skins, the battle arenas) and the pigs of the party are not in memory from the start: each is loaded the
// first time a scene wants to draw it. A scene already swaps its fallback when a texture arrives (TextureManager ADD).
import type * as Phaser from 'phaser';
import { FALLBACK_PROP_KEY, textureKey } from './keys';

const REGISTRY_KEY = 'late-art';
/** Manifest ids of the pictures loaded late: paintings (about 5.5 MB each in memory, drawn one at a time), and 261 pig frames of 1 MB. */
const LATE = /^(pig_|bg_(battle|adventure|cloud|garden|aquarium)(_|$))/;

export const isLateArt = (id: string): boolean => LATE.test(id);

type Urls = ReadonlyMap<string, string>;

/** Called once with the picture list: where each late picture is. */
export function registerLateArt(game: Phaser.Game, urls: Urls) {
  game.registry.set(REGISTRY_KEY, urls);
}

/** Loads the painting `id` unless it is there, on its way, or not a late one. Safe to call every frame. */
export function wantArt(scene: Phaser.Scene, id: string) {
  const key = textureKey(id);
  if (!isLateArt(id) || scene.textures.exists(key)) return;
  const url = (scene.game.registry.get(REGISTRY_KEY) as Urls | undefined)?.get(id);
  if (!url) return;
  const asked = (scene.data.get(REGISTRY_KEY) as Set<string> | undefined) ?? new Set<string>();
  if (asked.has(id)) return;
  scene.data.set(REGISTRY_KEY, asked.add(id));
  // Once in it may be freed (dropArt, the farm's PigArt) and wanted again; one that fails is not asked again.
  scene.load.once(`filecomplete-image-${key}`, () => asked.delete(id));
  scene.load.image(key, url);
  if (!scene.load.isLoading()) scene.load.start();
}

/** The texture to draw `id` with now: its own (asked for when it is a late one), or the fallback until it arrives. */
export function artKey(scene: Phaser.Scene, id: string): string {
  wantArt(scene, id);
  return scene.textures.exists(textureKey(id)) ? textureKey(id) : FALLBACK_PROP_KEY;
}

/** Frees a late painting nothing draws any more; wanting it again loads it again. */
export function dropArt(scene: Phaser.Scene, id: string) {
  const key = textureKey(id);
  if (!isLateArt(id) || !scene.textures.exists(key)) return;
  scene.textures.remove(key);
}
