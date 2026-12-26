// Small picture maths for the lobby's art tools: float RGBA pictures, one-channel maps, blur, noise, resampled pasting. No dependency
// beyond the project's PNG reader.
import { readFileSync, writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import { mulberry32 } from '../../../src/core/rng';

export type Rgb = readonly [number, number, number];
/** Interleaved RGBA, 0..1. */
export interface Pic { w: number; h: number; d: Float32Array }
export interface Map1 { w: number; h: number; d: Float32Array }

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const ramp = (v: number, lo: number, hi: number) => { const t = clamp01((v - lo) / (hi - lo)); return t * t * (3 - 2 * t); };
export const lum = (r: number, g: number, b: number) => r * 0.3 + g * 0.59 + b * 0.11;
/** Piecewise linear curve through (xs, ys). */
export function curve(v: number, xs: readonly number[], ys: readonly number[]): number {
  if (v <= xs[0]!) return ys[0]!;
  for (let i = 1; i < xs.length; i++) if (v <= xs[i]!) return ys[i - 1]! + ((ys[i]! - ys[i - 1]!) * (v - xs[i - 1]!)) / (xs[i]! - xs[i - 1]!);
  return ys.at(-1)!;
}
export const pic = (w: number, h: number): Pic => ({ w, h, d: new Float32Array(w * h * 4) });
export const map1 = (w: number, h: number): Map1 => ({ w, h, d: new Float32Array(w * h) });

export function load(path: string): Pic {
  const p = PNG.sync.read(readFileSync(path));
  return { w: p.width, h: p.height, d: Float32Array.from(p.data, (v) => v / 255) };
}
export function save(p: Pic, path: string) {
  const png = new PNG({ width: p.w, height: p.h });
  for (let i = 0; i < p.d.length; i++) png.data[i] = Math.round(clamp01(p.d[i]!) * 255);
  const data = PNG.sync.write(png, { colorType: 6, deflateLevel: 9 });
  writeFileSync(path, data);
  console.log(path.split(/[\\/]/).pop(), `${p.w}x${p.h}`, Math.round(data.length / 1024), 'KB');
}

/** Three box passes: close to a Gaussian of `r` px. Edges repeat. */
export function blur(m: Map1, r: number): Map1 {
  let a = m.d;
  const { w, h } = m;
  const k = Math.max(1, Math.round(r));
  const line = (src: Float32Array, dst: Float32Array, at: number, step: number, n: number) => {
    let sum = 0;
    for (let i = -k; i <= k; i++) sum += src[at + Math.max(0, Math.min(n - 1, i)) * step]!;
    for (let i = 0; i < n; i++) {
      dst[at + i * step] = sum / (2 * k + 1);
      sum += src[at + Math.min(n - 1, i + k + 1) * step]! - src[at + Math.max(0, i - k) * step]!;
    }
  };
  for (let pass = 0; pass < 3; pass++) {
    const b = new Float32Array(w * h);
    for (let y = 0; y < h; y++) line(a, b, y * w, 1, w);
    const c = new Float32Array(w * h);
    for (let x = 0; x < w; x++) line(b, c, x, w, h);
    a = c;
  }
  return { w, h, d: a };
}

/** Soft noise of blobs about `size` px, 0..1 round 0.5. */
export function noise(w: number, h: number, size: number, seed: number): Map1 {
  const rng = mulberry32(seed);
  const gw = Math.ceil(w / size) + 3;
  const gh = Math.ceil(h / size) + 3;
  const g = Float32Array.from({ length: gw * gh }, () => rng.next());
  const out = map1(w, h);
  const s = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [u, v] = [x / size, y / size];
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [fx, fy] = [s(u - i), s(v - j)];
    const at = (a: number, b: number) => g[(j + b) * gw + i + a]!;
    out.d[y * w + x] = (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy;
  }
  return out;
}

/** Bilinear read of a cut-out (its alpha is the mask), premultiplied. */
export function read(p: Pic, x: number, y: number, out: Float32Array) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [fx, fy] = [x - i, y - j];
  out.fill(0);
  for (const [dx, dy, k] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]] as const) {
    const o = (Math.max(0, Math.min(p.h - 1, j + dy)) * p.w + Math.max(0, Math.min(p.w - 1, i + dx))) * 4;
    const a = p.d[o + 3]! * k;
    out[0]! += p.d[o]! * a; out[1]! += p.d[o + 1]! * a; out[2]! += p.d[o + 2]! * a; out[3]! += a;
  }
}

/** Lays a cut-out down at (x, y), scaled, maybe mirrored; `strength` thins it. */
export function paste(dst: Pic, src: Pic, x: number, y: number, scale = 1, flip = false, strength = 1) {
  const c = new Float32Array(4);
  const [W, H] = [Math.floor(src.w * scale), Math.floor(src.h * scale)];
  for (let j = Math.max(0, -Math.floor(y)); j < H && Math.floor(y) + j < dst.h; j++) for (let i = Math.max(0, -Math.floor(x)); i < W && Math.floor(x) + i < dst.w; i++) {
    const u = (i + 0.5) / scale - 0.5;
    read(src, flip ? src.w - 1 - u : u, (j + 0.5) / scale - 0.5, c);
    if (c[3]! <= 0.002) continue;
    const o = ((Math.floor(y) + j) * dst.w + Math.floor(x) + i) * 4;
    for (let k = 0; k < 3; k++) dst.d[o + k] = dst.d[o + k]! * (1 - c[3]! * strength) + c[k]! * strength;
  }
}
