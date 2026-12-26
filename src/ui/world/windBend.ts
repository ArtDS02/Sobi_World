// How a crop or a flower leans in the one wind of its scene (ui/world/env/windField.ts), as numbers for BentPlant (pure): it leans with
// the wind, springs round that lean at its own pace, and a gust crossing the field bends row after row.

/** The bend of plant `k`: `amp` in the unit of `reach` (its lean in a full gust) and the sway phase that gives the lean now. */
export function bendInWind(wind: number, timeS: number, k: number, reach: number, lag: number): { amp: number; phase: number } {
  const own = (k * 0.618) % 1;
  const spring = Math.sin(timeS * (1.9 + 0.9 * own) + k * 1.7) * 0.72 + Math.sin(timeS * 4.1 + k * 2.9) * 0.28;
  const swing = 0.22 + 0.5 * wind;
  const lean = 1.15 * wind + swing * spring;
  const amp = (1.15 * wind + swing) * 1.25;
  // stemLean draws amp * sin(phase - lag) at the top.
  return { amp: reach * amp, phase: Math.asin(lean / amp) + lag };
}
