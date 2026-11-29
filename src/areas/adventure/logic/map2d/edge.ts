// The surplus around a pack's picture: the game's camera may scroll past the area's edges (room for the HUD above and
// below, or a stage wider than the picture), where nothing is painted. Each strip there shows the picture's own edge
// mirrored, fading to the flat surround, so the picture runs out without a hard edge. Pure.

/** How far past the picture's edges the strips reach (game px). */
export interface EdgeSize {
  top: number;
  bottom: number;
  side: number;
}

export interface EdgeStrip {
  name: string;
  /** Where it lies (game px, the picture's top left is 0, 0). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** The part of the picture it mirrors. */
  src: { x: number; y: number; w: number; h: number };
  flipX: boolean;
  flipY: boolean;
  /** The sides it fades toward: -1 left / up, 1 right / down, 0 none. */
  fadeX: -1 | 0 | 1;
  fadeY: -1 | 0 | 1;
}

/** The four strips and four corners around a `width` × `height` picture. */
export function edgeStrips(width: number, height: number, size: EdgeSize): EdgeStrip[] {
  const { top, bottom, side } = size;
  const strip = (name: string, col: -1 | 0 | 1, row: -1 | 0 | 1): EdgeStrip => {
    const w = col === 0 ? width : side;
    const h = row === 0 ? height : row < 0 ? top : bottom;
    return {
      name,
      x: col < 0 ? -side : col > 0 ? width : 0,
      y: row < 0 ? -top : row > 0 ? height : 0,
      w,
      h,
      src: { x: col > 0 ? width - w : 0, y: row > 0 ? height - h : 0, w, h },
      flipX: col !== 0,
      flipY: row !== 0,
      fadeX: col,
      fadeY: row,
    };
  };
  return [strip('top', 0, -1), strip('bottom', 0, 1), strip('left', -1, 0), strip('right', 1, 0), strip('top-left', -1, -1), strip('top-right', 1, -1), strip('bottom-left', -1, 1), strip('bottom-right', 1, 1)];
}

/** The biggest brightness step (0..1 of the full range) between two neighbours of a line of values (0..255). */
export function maxJump(values: readonly number[]): number {
  let jump = 0;
  for (let i = 1; i < values.length; i += 1) jump = Math.max(jump, Math.abs(values[i]! - values[i - 1]!) / 255);
  return jump;
}

/** What a picture shows where the picture meets a strip (all 0..1 of the full range). */
export interface SeamStats {
  /** The biggest step between the mean brightness of two neighbouring lines across the seam (4 lines each side). */
  step: number;
  /** The same, between lines deep inside the picture: how much the picture itself steps from line to line. */
  baseStep: number;
  /** Mean per-pixel difference of the lines 3 px out and 4 px in (a cut tree, a dark hairline). */
  pixel: number;
  /** The same 7 px apart inside the picture. */
  basePixel: number;
  /** Mean brightness of the strip's first `band` lines minus the picture's last `band` lines (signed). */
  toneMean: number;
  /** The same per spot along the edge, the median of them: a bright thing standing in the picture's band (the party, an exit's
   * picture, which the strip does not carry) does not count as the strip's tone. */
  tone: number;
}

const mean = (v: readonly number[]) => (v.length === 0 ? 0 : v.reduce((a, b) => a + b, 0) / v.length);
const apart = (a: readonly number[], b: readonly number[]) => mean(a.map((v, i) => Math.abs(v - (b[i] ?? v))));

/** `line(k)`: the brightness (0..255) along the line k px out from the seam (k ≥ 0 in the strip, k < 0 in the picture). */
export function seamStats(line: (k: number) => readonly number[], band: number): SeamStats {
  const steps = (from: number, to: number) => {
    let most = 0;
    for (let k = from; k < to; k += 1) most = Math.max(most, Math.abs(mean(line(k + 1)) - mean(line(k))) / 255);
    return most;
  };
  const span = (from: number, to: number) => mean(Array.from({ length: to - from }, (_, i) => mean(line(from + i))));
  const deep = -Math.max(12, band);
  const sum = (from: number, to: number) => {
    const acc = line(from).map(() => 0);
    for (let k = from; k < to; k += 1) line(k).forEach((v, i) => (acc[i] = (acc[i] ?? 0) + v / (to - from)));
    return acc;
  };
  const outside = sum(1, band + 1);
  const inside = sum(-band, 0);
  const spots = outside.map((v, i) => v - (inside[i] ?? v)).sort((a, b) => a - b);
  return {
    step: steps(-4, 3),
    baseStep: steps(deep, deep + 7),
    pixel: apart(line(3), line(-4)) / 255,
    basePixel: apart(line(-4), line(-11)) / 255,
    toneMean: (span(1, band + 1) - span(-band, 0)) / 255,
    tone: (spots[Math.floor(spots.length / 2)] ?? 0) / 255,
  };
}

/** The part of the picture a strip stretches over its whole size: only the `band` px next to the picture's edge on the sides
 * it fades toward (the full length along the edge). Stretched out, what is there smears away from the picture instead of
 * mirroring into a recognisable second copy of the wall or tree on the edge. */
export function edgeBand(strip: EdgeStrip, width: number, height: number, band: number): EdgeStrip['src'] {
  const along = (fade: -1 | 0 | 1, size: number, full: { at: number; len: number }) =>
    fade === 0 ? full : { at: fade < 0 ? 0 : size - Math.min(band, size), len: Math.min(band, size) };
  const x = along(strip.fadeX, width, { at: strip.src.x, len: strip.src.w });
  const y = along(strip.fadeY, height, { at: strip.src.y, len: strip.src.h });
  return { x: x.at, y: y.at, w: x.len, h: y.len };
}
