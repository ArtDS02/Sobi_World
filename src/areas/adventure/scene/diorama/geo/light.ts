// The sun of the code-built geometry (docs/agent-loop/forest-3d/design.md, U1 v2): the presets' sun shines from the camera's side,
// which flattens a lit volume to one tone and hides every shadow behind what casts it. With geo the main light comes from the upper
// left and behind (north-west of the frame, 40–50° high) at every time of day, so the lit and shaded sides of a volume part clearly
// and shadows fall south-east, down and right in the frame, where they are seen. Colour and strength stay the preset's.
import type { TimeOfDay } from '../look';

/** Unit direction from the ground toward the sun: azimuth north-west, elevation `deg`. */
const fromNorthWest = (deg: number): readonly [number, number, number] => {
  const e = (deg * Math.PI) / 180;
  const h = Math.cos(e) * Math.SQRT1_2;
  return [-h, Math.sin(e), -h];
};

/** The geometry's sun per time of day (day 48°, evening 40°, moon 50°). */
export const GEO_SUN: Readonly<Record<TimeOfDay, readonly [number, number, number]>> = {
  day: fromNorthWest(48),
  golden: fromNorthWest(40),
  night: fromNorthWest(50),
};
