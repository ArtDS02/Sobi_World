// The clean edge of a character / foe / chest picture (docs/agent-loop/forest-3d/design.md §A, G). The kit's pictures were cut out of
// a light grey backdrop (RGB ~195): the clear pixels keep that grey, and the outermost opaque ring is mixed with it (measured on the
// chest: 0.50 luminance against 0.29 for the ink just inside). Filtered and mipmapped, both show as a pale fringe. Two passes on the
// RGBA bytes: (1) the outermost ring (a pixel next to a fully clear one) loses half its alpha, rounded down, so it falls under the
// 0.5 cut and only softens the edge through filtering; (2) the colour of the pixels still opaque (alpha >= 128) grows four rings
// outward into everything below, that ring included, alpha untouched. Eroding first means the grey ring never feeds the bleed.
// Pure: no DOM, no Three (the unit test runs it on an 8 x 8 picture).

/** How many rings of colour grow into the transparent pixels. */
export const BLEED_RINGS = 4;

const N4 = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/** Erodes the outer edge's alpha by half, then bleeds the opaque colour outward over it and the clear pixels; changes `px` in place. */
export function cleanSpriteEdge(px: Uint8ClampedArray | Uint8Array, w: number, h: number): void {
  erode(px, w, h);
  bleed(px, w, h);
}

/** `BLEED_RINGS` rings: each pixel below alpha 128 next to a filled one takes the mean colour of its filled 4-neighbours. */
export function bleed(px: Uint8ClampedArray | Uint8Array, w: number, h: number): void {
  const filled = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i += 1) filled[i] = px[i * 4 + 3]! >= 128 ? 1 : 0;
  for (let ring = 0; ring < BLEED_RINGS; ring += 1) {
    const next: number[] = [];
    for (let y = 0; y < h; y += 1)
      for (let x = 0; x < w; x += 1) {
        const i = y * w + x;
        if (filled[i]) continue;
        let r = 0;
        let g = 0;
        let b = 0;
        let n = 0;
        for (const [dx, dy] of N4) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          const j = ny * w + nx;
          if (!filled[j]) continue;
          r += px[j * 4]!;
          g += px[j * 4 + 1]!;
          b += px[j * 4 + 2]!;
          n += 1;
        }
        if (!n) continue;
        px[i * 4] = Math.round(r / n);
        px[i * 4 + 1] = Math.round(g / n);
        px[i * 4 + 2] = Math.round(b / n);
        next.push(i);
      }
    // A ring is filled only after the whole pass, so it grows one pixel per ring in every direction.
    for (const i of next) filled[i] = 1;
  }
}

/** Halves (rounded down) the alpha of every visible pixel that touches a fully clear one (4-neighbours; the border counts as clear). */
export function erode(px: Uint8ClampedArray | Uint8Array, w: number, h: number): void {
  const clear = (x: number, y: number) => x < 0 || y < 0 || x >= w || y >= h || px[(y * w + x) * 4 + 3] === 0;
  const edge: number[] = [];
  for (let y = 0; y < h; y += 1)
    for (let x = 0; x < w; x += 1) {
      if (px[(y * w + x) * 4 + 3] === 0) continue;
      if (N4.some(([dx, dy]) => clear(x + dx, y + dy))) edge.push(y * w + x);
    }
  for (const i of edge) px[i * 4 + 3] = Math.floor(px[i * 4 + 3]! * 0.5);
}
