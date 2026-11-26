// Which layers of the weather overlay show (fx-polish U2): a pure table from the player's effects level and reduce motion.
// off = the tint only, light = one far and one near layer, full = far, mid and near; reduce motion keeps the layers but still.
import type { EffectsMode } from '../../systems/animation/rankAtmosphere';

export type SkyBand = 'far' | 'mid' | 'near';

export interface SkyPlan {
  /** The particle layers drawn over the tint, far first. */
  bands: readonly SkyBand[];
  /** False with reduce motion: the layers stand still. */
  moving: boolean;
}

const BANDS: Readonly<Record<EffectsMode, readonly SkyBand[]>> = {
  off: [],
  light: ['far', 'near'],
  full: ['far', 'mid', 'near'],
};

export const skyPlan = (effects: EffectsMode, reduceMotion: boolean): SkyPlan => ({ bands: BANDS[effects], moving: !reduceMotion });
