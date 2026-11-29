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
