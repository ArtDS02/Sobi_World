// The moving stream on the trial page (design map-2d U5 §B8b): loads the pack's stream picture and draws it with the same
// WaterLayer the game uses. Keys here are the pack's plain names (this page does not prefix them).
import type * as Phaser from 'phaser';
import type { Pack } from '../../src/areas/adventure/logic/map2d/pack';
import { WaterLayer } from '../../src/areas/adventure/scene/map2d/waterLayer';

/** Queues the stream's picture (a pack of a map with water). `raw` may be a pack that was not checked yet. */
export function loadWater(scene: Phaser.Scene, base: string, raw: Pack): void {
  const file = raw.water ? raw.files[raw.water.file] : undefined;
  if (raw.water && file) scene.load.image(raw.water.file, `${base}/${file}`);
}

/** The stream's quads, or null when the pack has no water (or the page is not drawing with WebGL). */
export function addWater(scene: Phaser.Scene, pack: Pack): WaterLayer | null {
  if (!pack.water) return null;
  const layer = new WaterLayer(scene, pack.water.file, pack.water);
  return layer.cells > 0 ? layer : null;
}
