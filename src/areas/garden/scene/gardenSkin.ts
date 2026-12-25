// The Garden's buildings in the theme of the skin the zone on screen wears (decision 056): mill, composter and sprinkler swap to their
// `<art>_<skin>` picture when that skin's themed set was delivered; otherwise they keep the plain art.
import type * as Phaser from 'phaser';
import { skinBuildingArt } from '../../../core/config/plotSkins';
import { followContactShadow } from '../../../ui/world/contactShadow';
import { FALLBACK_PROP_KEY, textureKey } from '../../../ui/world/keys';
import { GARDEN_VIEW } from './gardenView';

export function themeBuildings(textures: Phaser.Textures.TextureManager, parts: ReadonlyMap<string, { img: Phaser.GameObjects.Image } | undefined>, plain: ReadonlyMap<string, string>, skin: string | null) {
  for (const [id, base] of plain) {
    const key = textureKey(skinBuildingArt(base, skin, 'garden'));
    const img = parts.get(id)?.img;
    if (img && img.texture.key !== key && textures.exists(key)) img.setTexture(key);
  }
}

/** Tinh Tú uses the approved plain buildings; colour them for the night backdrop. */
export function gardenBuildingTint(built: boolean, skin: string | null): number {
  return built ? (skin === 'starry' ? 0xb7c5e6 : 0xffffff) : GARDEN_VIEW.unbuiltTint;
}

const shadows = new WeakMap<Phaser.GameObjects.Image, Phaser.GameObjects.Image>();

/** Lays (or re-lays, after a building changed its picture or size) the shadow under each building. */
export function shadeBuildings(parts: Iterable<{ img: Phaser.GameObjects.Image }>) {
  for (const { img } of parts) {
    let shadow = shadows.get(img);
    if (!shadow) {
      shadow = img.scene.add.image(img.x, img.y, FALLBACK_PROP_KEY).setDepth(img.depth - 0.001).setVisible(false);
      shadows.set(img, shadow);
    }
    followContactShadow(shadow, img, GARDEN_VIEW.buildingShadowReach);
  }
}
