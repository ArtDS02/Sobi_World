// The picture of the mist (ui/components/mistTransition): three sheets of soft cloud, each with its own size, speed and direction,
// thickening from the edges of the screen inward. Worked out on a small grid and drawn large, so it stays soft and costs little.

/** Side of the repeating cloud texture; a power of two, so wrapping is a mask. */
const N = 256;
const MASK = N - 1;

export type Rgb = readonly [number, number, number];
export interface MistColors {
  /** The hollow, turned-away parts of the clouds. */
  shade: Rgb;
  /** Their lit tops. */
  light: Rgb;
}

/** Keeps every place read from the texture positive. The sheets lie at different angles, so no grid shows through. */
const FAR = 4096;

const smooth = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** Repeating cloud noise, 0..1, the same on every machine. */
function cloudTexture(seed: number): Float32Array {
  const out = new Float32Array(N * N);
  let s = seed >>> 0;
  const next = () => (s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) >>> 0) / 4294967296;
  let weight = 1;
  for (let cells = 4; cells <= 64; cells *= 2, weight *= 0.47) {
    const knots = Float32Array.from({ length: cells * cells }, next);
    const step = N / cells;
    for (let y = 0; y < N; y++) {
      const cy = Math.floor(y / step);
      const fy = smooth(y / step - cy);
      const a = cy * cells;
      const b = ((cy + 1) % cells) * cells;
      for (let x = 0; x < N; x++) {
        const cx = Math.floor(x / step);
        const fx = smooth(x / step - cx);
        const c2 = (cx + 1) % cells;
        const top = knots[a + cx]! + (knots[a + c2]! - knots[a + cx]!) * fx;
        const low = knots[b + cx]! + (knots[b + c2]! - knots[b + cx]!) * fx;
        out[y * N + x]! += (top + (low - top) * fy) * weight;
      }
    }
  }
  let min = Infinity;
  let max = -Infinity;
  for (const v of out) {
    min = Math.min(min, v);
    max = Math.max(max, v);
  }
  for (let i = 0; i < out.length; i++) out[i] = (out[i]! - min) / (max - min);
  return out;
}

let textures: readonly [Float32Array, Float32Array] | null = null;

/** Reads the texture between its points; `x`, `y` in texture pixels, never negative. */
function at(tex: Float32Array, x: number, y: number): number {
  const xi = x | 0;
  const yi = y | 0;
  const fx = x - xi;
  const x0 = xi & MASK;
  const x1 = (xi + 1) & MASK;
  const r0 = (yi & MASK) * N;
  const r1 = ((yi + 1) & MASK) * N;
  const top = tex[r0 + x0]! + (tex[r0 + x1]! - tex[r0 + x0]!) * fx;
  const low = tex[r1 + x0]! + (tex[r1 + x1]! - tex[r1 + x0]!) * fx;
  return top + (low - top) * (y - yi);
}

/** How wide the soft rim of a cloud is, on the scale of the thickness below. */
const HAZE_RIM = 0.8;
const CLOUD_RIM = 0.46;

export interface MistPainter {
  /** `amount` 0 = clear, 1 = nothing behind is visible; `t` seconds of drifting. */
  draw(amount: number, t: number): void;
}

export function createMistPainter(ctx: CanvasRenderingContext2D, colors: MistColors): MistPainter {
  textures ??= [cloudTexture(0x51f15e), cloudTexture(0x2b7e15)];
  const [big, fine] = textures;
  const { width: w, height: h } = ctx.canvas;
  const image = ctx.createImageData(w, h);
  const px = image.data;
  // 0 in the middle of the screen, 1 at its corners: the mist comes in from the edges and leaves the middle first.
  const edge = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) edge[y * w + x] = Math.min(1, Math.hypot((x / w - 0.5) * 1.9, (y / h - 0.5) * 1.75) / 1.15);
  }
  const [sr, sg, sb] = colors.shade;
  const [lr, lg, lb] = [colors.light[0] - sr, colors.light[1] - sg, colors.light[2] - sb];
  const unit = 256 / w; // texture pixels per grid pixel, whatever the grid

  return {
    draw(amount, t) {
      // The player seems to move slowly into the clouds.
      const zoom = 1 / (1 + 0.05 * t);
      const hazeFrom = 0.98 - amount * 1.5;
      const cloudFrom = 0.98 - amount * 1.1;
      const closing = smooth((amount - 0.8) / 0.2); // the last gaps close for certain
      for (let y = 0, i = 0, p = 0; y < h; y++) {
        const v = (y - h / 2) * unit * zoom;
        for (let x = 0; x < w; x++, i++, p += 4) {
          const u = (x - w / 2) * unit * zoom;
          const e = edge[i]!;
          const far = at(big, FAR + u * 0.52 + v * 0.3 + t * 5, FAR + v * 0.66 - u * 0.2 + t * 1.5);
          // The far sheet bends the near ones: billows instead of sliding pictures.
          const bend = (far - 0.5) * 34;
          const mu = FAR + u * 0.86 - v * 0.44 - t * 11 + bend;
          const mv = FAR + v * 1.12 + u * 0.3 + t * 2.5 + bend * 0.6;
          const mid = at(fine, mu, mv);
          const near = at(big, FAR + u * 1.6 + v * 0.9 + t * 21 - bend, FAR + v * 1.9 - u * 0.65 - t * 4 + bend);
          const body = far * 0.42 + mid * 0.38 + near * 0.2;
          const haze = smooth((far * 0.45 + e * 0.67 - hazeFrom) / HAZE_RIM);
          const cloud = smooth((body * 0.75 + e * 0.45 - cloudFrom) / CLOUD_RIM);
          const alpha = 1 - (1 - haze) * (1 - cloud) * (1 - closing);
          if (alpha <= 0.002) {
            px[p + 3] = 0;
            continue;
          }
          // Light from the upper left: a cloud is bright where it is thicker than just beyond it.
          const beyond = at(fine, mu - 7, mv - 9);
          const lit = Math.min(1, Math.max(0, 0.04 + body * 0.95 + (mid - beyond) * 0.9));
          px[p] = sr + lr * lit;
          px[p + 1] = sg + lg * lit;
          px[p + 2] = sb + lb * lit;
          px[p + 3] = alpha * 255;
        }
      }
      ctx.putImageData(image, 0, 0);
    },
  };
}
