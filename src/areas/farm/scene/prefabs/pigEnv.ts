// What a PigSprite needs from its scene (MainFarmScene builds one for all pigs).
import type { Yard } from '../state/yard';
import type { FarmLayout } from '../view/pigView';

export interface PigEnv {
  layout: FarmLayout;
  /** The free ground right now (owned decorations take some of it). */
  yard: () => Yard;
  /** Size of every pig for the number of pigs (yard.ts crowdScale). */
  crowd: () => number;
  /** Trough x in design px (eat turns toward it), or null without a trough. */
  troughX: () => number | null;
  /** settings.reduceMotion right now. */
  reduceMotion: () => boolean;
}
