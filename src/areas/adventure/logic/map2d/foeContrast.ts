// Does a creature stand out from the ground it stands on? Told from two mean colours: how far apart they are in light and in hue. One
// that sinks gets a light behind it (scene/map2d/foeHalo.ts), stronger the closer the two are. Pure.

/** r, g, b, 0..1 each. */
export type Rgb = readonly [number, number, number];

/** At this distance or more a creature needs no help; at `SUNK` or less it gets the full light. */
export const CLEAR = 0.23;
const SUNK = 0.14;
const MOST = 0.95;
const LEAST = 0.68;

/** Where the ground has the colours of the creatures that live on it: pink dusk soil under purple ones, rosy stone under stone ones. */
const SAME_COLOURS: ReadonlySet<string> = new Set(['zone_sleepless', 'zone_ruins']);

export const hasHalos = (zoneId: string): boolean => SAME_COLOURS.has(zoneId);

const light = (c: Rgb): number => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];

/** Distance of two colours: light counts most (a shape is read by it), then red against green, then blue against yellow. */
export function contrastOf(a: Rgb, b: Rgb): number {
  const [la, lb] = [light(a), light(b)];
  const redGreen = a[0] - a[1] - (b[0] - b[1]);
  const blueYellow = a[2] - la - (b[2] - lb);
  return Math.hypot((la - lb) * 1.2, redGreen, blueYellow);
}

/** The light behind a creature of mean colour `foe` on `ground`; null: none needed. */
export function haloOf(foe: Rgb, ground: Rgb): { color: Rgb; alpha: number } | null {
  const far = contrastOf(foe, ground);
  if (far >= CLEAR) return null;
  const pale: Rgb = [1, 0.9, 0.78];
  const color = ground.map((v, i) => v * 0.4 + pale[i]! * 0.6) as [number, number, number];
  const near = Math.min(1, (CLEAR - far) / (CLEAR - SUNK));
  return { color, alpha: LEAST + (MOST - LEAST) * near };
}
