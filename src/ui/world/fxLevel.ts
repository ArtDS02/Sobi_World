// Effects level for the ambient / feedback particles of every Area (fx-polish): one place that turns the player's
// "effects" and "reduce motion" settings into particle counts and a seeded rng. Presentation only.
import { mulberry32, type Rng } from '../../core/rng';
import { effectsWith, type EffectsMode, type EffectsScale } from '../../systems/animation/rankAtmosphere';

/** The scale of an effects mode; `still` (reduce motion) wins where both speak (no twinkle, no moving sequence). */
export const fxScale = (mode: EffectsMode, still: boolean): EffectsScale => effectsWith(mode, still);

/** How many of `n` designed particles show at this level: 0 (off), about half (light), all (full). */
export const fxCount = (n: number, scale: EffectsScale): number => Math.round(n * scale.particles);

/** The rng of a presentation effect: the same seed gives the same picture (screenshots repeat). */
export const fxRng = (seed: number): Rng => mulberry32(seed);
