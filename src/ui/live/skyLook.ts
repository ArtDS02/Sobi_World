// What the weather overlay draws (fx-polish U2, U2b): pure tables and rules, tested in tests/unit/skyLook.test.ts.
// - skyPlan: which layers show, from the effects level, reduce motion and the weather. off = the tint only, light = one far and
//   one near layer, full = far, mid and near; fog keeps at most two soft bands (design §G.1); reduce motion keeps them, still.
// - skyClip: where the weather may show in the Area on screen (its scope): cut off below a line (the water surface of an
//   aquarium place) with a soft edge, or nothing at all, tint included (the deep sea).
// - seasonSnowDamp: the farm's own winter snow thins while the weather snows too, so two thick snow layers never stack.
import type { EffectsMode } from '../../systems/animation/rankAtmosphere';
import type { WeatherId } from '../../systems/weather/weather';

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

/** Fog is two soft bands at most (one at light): more reads as a grey veil over the scene. */
const FOG_BANDS: Readonly<Record<EffectsMode, readonly SkyBand[]>> = {
  off: [],
  light: ['near'],
  full: ['far', 'near'],
};

export const skyPlan = (effects: EffectsMode, reduceMotion: boolean, weather?: WeatherId): SkyPlan => ({
  bands: weather === 'foggy' ? FOG_BANDS[effects] : BANDS[effects],
  moving: !reduceMotion,
});

/** Where an Area lets the weather show. Absent fields = the whole screen. */
export interface SkyScope {
  /** A line in px of the sky layer (top = 0): nothing of the weather is drawn below it. */
  clipBottom?: number;
  /** No weather at all here, not even the tint (a place under the sea). */
  suppressed?: boolean;
}

export interface SkyClip {
  /** Hide the whole weather overlay (the chips stay). */
  suppressed: boolean;
  /** A CSS mask for the overlay (a soft edge `SKY_CLIP_FEATHER` px tall ending at the line), or null = no cut. */
  mask: string | null;
}

/** The soft edge above the cut line, px (design: 12–24). */
export const SKY_CLIP_FEATHER = 18;

export const skyClip = (scope: SkyScope | null | undefined): SkyClip => {
  if (!scope) return { suppressed: false, mask: null };
  if (scope.suppressed) return { suppressed: true, mask: null };
  const y = scope.clipBottom;
  if (y === undefined || !Number.isFinite(y)) return { suppressed: false, mask: null };
  if (y <= 0) return { suppressed: true, mask: null };
  const line = Math.round(y);
  const solid = Math.max(0, line - SKY_CLIP_FEATHER);
  return { suppressed: false, mask: `linear-gradient(to bottom, #000 ${solid}px, transparent ${line}px)` };
};

/** How much of the farm's season particles show: half in winter while the weather snows, else all (design §G.1). */
export const WEATHER_SNOW_DAMP = 0.5;
export const seasonSnowDamp = (season: string | null, weather: WeatherId | null): number =>
  season === 'winter' && weather === 'snowy' ? WEATHER_SNOW_DAMP : 1;
