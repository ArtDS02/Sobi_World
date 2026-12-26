// Save-driven state of static farm props: the trough's fill texture and which decorations show
// (spec §20.2, DECISIONS PG-3). The scene creates the images; this only toggles them.
import type * as Phaser from 'phaser';
import type { DecorId } from '../../logic/config/ids';
import type { FarmGame } from '../../logic/types';
import { FALLBACK_PROP_KEY, troughTextureKey } from '../view/textureKeys';

type Visible = Phaser.GameObjects.Components.Visible;

export class FarmProps {
  private readonly decor: {
    id: string;
    spot: number;
    art: Visible;
    shadow: Visible | null;
    refreshShadow?: () => void;
  }[] = [];

  /** A decoration placement: its art (and shadow) show only while the save owns `id` and stands it on this `spot`. */
  addDecor(id: string, spot: number, art: Visible, shadow: Visible | null, refreshShadow?: () => void) {
    this.decor.push({ id, spot, art, shadow, refreshShadow });
  }

  /** Whether the save shows decoration `id` on `spot`. */
  static shows(save: FarmGame | null, id: string, spot: number): boolean {
    const plan = save?.decorPlan?.[id as DecorId] ?? { spot: 0, stored: false };
    return !!save?.decor.includes(id as DecorId) && !plan.stored && plan.spot === spot;
  }

  sync(
    textures: Phaser.Textures.TextureManager,
    trough: Phaser.GameObjects.Image | null,
    save: FarmGame | null,
  ) {
    for (const d of this.decor) {
      const shown = FarmProps.shows(save, d.id, d.spot);
      d.art.setVisible(shown);
      d.shadow?.setVisible(shown);
      if (shown) d.refreshShadow?.();
    }
    if (!trough || !save) return;
    const key = troughTextureKey(save.trough.food, save.trough.capacity);
    const next = textures.exists(key) ? key : FALLBACK_PROP_KEY;
    if (trough.texture.key !== next) trough.setTexture(next);
  }
}
