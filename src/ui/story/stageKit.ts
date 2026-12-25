// The common stage of the short films (B01 to I08): one full painting under a slow camera, cut-out characters standing on
// it, dust, crossfades and dark corners. A film gives its pictures and a `draw` for each shot; every measure is in film pixels and in
// seconds since the start of the shot.
import { abs, cap, ease, FILM_H as H, FILM_W as W, floor, lerp, max, min, PI, sin, surface, TAU, type Ctx, type Paint, type PainterInput } from './painter';

const HAZE = 256;
const PROBE = 128;

export interface StageFilm {
  /** Running number of the film: shifts the dust so no two films move alike. */
  seq: number;
  /** Start of each shot. */
  starts: readonly number[];
  /** Colour of the motes in the air, or `bubbles` under water; one for each picture when they differ. */
  dust: string | readonly string[];
  bloom: string;
  draw: (shot: number) => void;
}

/** Where the painted part of a cut-out is: centre x, feet y, width and height, all as shares of the picture. */
function paintedBox(img: HTMLImageElement): [number, number, number, number] {
  const { ctx } = surface(PROBE, PROBE);
  ctx.drawImage(img, 0, 0, PROBE, PROBE);
  const a = ctx.getImageData(0, 0, PROBE, PROBE).data;
  let [l, r, top, bottom] = [PROBE, 0, PROBE, 0];
  for (let v = 0; v < PROBE * PROBE; v++) {
    if (a[4 * v + 3]! <= 52) continue;
    const x = v % PROBE;
    const y = floor(v / PROBE);
    l = min(l, x);
    r = max(r, x);
    top = min(top, y);
    bottom = max(bottom, y);
  }
  return [(l + r + 1) / (2 * PROBE), (bottom + 1) / PROBE, (r - l + 1) / PROBE, (bottom - top + 1) / PROBE];
}

export type Stage = ReturnType<typeof createStage>;

export function createStage({ ctx: stage, art, seconds }: PainterInput) {
  const other = surface();
  const boxes = new Map<string, [number, number, number, number]>();
  const hazes = new Map<string, HTMLCanvasElement>();
  const masked = new Map<string, HTMLCanvasElement>();
  let ctx = stage;
  let still = false;
  /** Of the shot being drawn: seconds since its start, its progress 0..1 (eased), its number. */
  let t = 0;
  let p = 0;
  let shot = 0;
  /** The film's own clock, for breathing and drifting; it rests when the player asked for less motion. */
  let s = 0;
  /** Length of the shot being drawn. */
  let d = 0;

  const get = (name: string): HTMLImageElement => art[name]!;
  const boxOf = (name: string) => boxes.get(name) ?? boxes.set(name, paintedBox(get(name))).get(name)!;
  const wave = (speed = 1, phase = 0) => sin(s * speed + phase);

  function layer(alpha: number, fn: () => void) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha *= cap(alpha);
    fn();
    ctx.restore();
  }
  const tint = (color: string, a: number) =>
    layer(a, () => {
      ctx.fillStyle = color;
      ctx.fillRect(-800, -450, 3200, 1800);
    });
  const back = (name: string, a = 1) => layer(a, () => ctx.drawImage(get(name), 0, 0, W, H));
  /** The camera of a shot, then its painting. Never shows the painting's edge. */
  function frame(name: string, z = 1.04, x = 800, y = 450, zoom = 0.083, pan = 0) {
    const v = still ? 0.48 : p;
    const zz = max(1, z + v * zoom);
    const mx = 800 * (zz - 1);
    const my = 450 * (zz - 1);
    ctx.translate(800 + min(mx, max(-mx, (800 - x) * zz + pan * (0.5 - v))), 450 + min(my, max(-my, (450 - y) * zz)));
    ctx.scale(zz, zz);
    ctx.translate(-800, -450);
    back(name);
  }
  const dot = (x: number, y: number, w: number, c: string, a = 1, h = w) =>
    layer(a, () => {
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, 0, 0, TAU);
      ctx.fillStyle = c;
      ctx.fill();
    });
  function haze(c: string): HTMLCanvasElement {
    const known = hazes.get(c);
    if (known) return known;
    const { canvas, ctx: q } = surface(HAZE, HAZE);
    const g = q.createRadialGradient(HAZE / 2, HAZE / 2, 0, HAZE / 2, HAZE / 2, HAZE / 2);
    g.addColorStop(0, c);
    g.addColorStop(0.34, `${c}86`);
    g.addColorStop(1, `${c}00`);
    q.fillStyle = g;
    q.fillRect(0, 0, HAZE, HAZE);
    hazes.set(c, canvas);
    return canvas;
  }
  const glow = (x: number, y: number, r: number, c: string, a = 0.6) =>
    layer(r > 0 ? a : 0, () => {
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(haze(c), x - r, y - r, r * 2, r * 2);
    });
  /** An ellipse outline; `squash` = height over width. */
  const ring = (x: number, y: number, r: number, c: string, a = 1, squash = 0.46, width = 3) =>
    layer(r > 0 ? a : 0, () => {
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * squash, 0, 0, TAU);
      ctx.strokeStyle = c;
      ctx.lineWidth = width;
      ctx.stroke();
    });
  function star(x: number, y: number, r: number, c: string, a = 1) {
    if (a <= 0) return;
    glow(x, y, r * 5, c, a);
    dot(x, y, r * 0.28, '#fffdea', a, r * 1.35);
    dot(x, y, r, '#fffff2', a, r * 0.19);
  }
  /** The picture washed over with one colour (`mask`), only where it is painted. */
  function washed(name: string, mask: string): HTMLCanvasElement {
    const key = name + mask;
    const known = masked.get(key);
    if (known) return known;
    const im = get(name);
    const { canvas, ctx: q } = surface(im.width, im.height);
    q.drawImage(im, 0, 0);
    q.globalCompositeOperation = 'source-atop';
    q.fillStyle = mask;
    q.fillRect(0, 0, canvas.width, canvas.height);
    masked.set(key, canvas);
    return canvas;
  }
  /** A cut-out `w` wide (its painted part), its feet at x, y; `shade` is the strength of the shadow under it. */
  function cutout(name: string, x: number, y: number, w: number, angle = 0, a = 1, flip = false, shade = 0, mask = '') {
    if (a <= 0 || w <= 0) return;
    const im = get(name);
    const [cx, base, bw] = boxOf(name);
    const width = w / bw;
    const h = (width * im.height) / im.width;
    layer(shade * a, () => ctx.drawImage(haze('#1d0c27'), x - w * 0.62, y - w * 0.115, w * 1.24, w * 0.23));
    layer(a, () => {
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(flip ? -1 : 1, 1);
      ctx.drawImage(mask ? washed(name, mask) : im, -cx * width, -base * h, width, h);
    });
  }
  const standing = (name: string, x: number, y: number, w: number, angle = 0, a = 1, flip = false, mask = '') => cutout(name, x, y, w, angle, a, flip, 0.74, mask);
  /** A creature: it breathes and sways a little. */
  const live = (name: string, x: number, y: number, w: number, angle = 0, a = 1, flip = false, mask = '') =>
    standing(name, x, y, w * (1 + 0.005 * wave(2.65, 0.7 * shot)), angle + 0.009 * wave(2.05, 1.3 * shot), a, flip, mask);
  const floating = (name: string, x: number, y: number, w: number, angle = 0, a = 1, flip = false) =>
    cutout(name, x, y + wave(1.32, 0.7 * shot) * 6, w, angle + 0.014 * wave(1.09, 0.9 * shot), a, flip);
  function run(name: string, x: number, y: number, w: number, from: number, to: number, travel: number, flip = false) {
    const v = ease(t, from, to);
    live(name, x + travel * v, y - (still ? 0 : abs(sin(v * PI * 6)) * w * 0.085), w, still ? 0 : 0.055 * sin(v * PI * 6), 1, flip);
  }
  function leaves(n: number) {
    if (still) return;
    for (let j = 0; j < n; j++) cutout('leaf', ((j * 349 + s * 69 + 45 * sin(s + j)) % 2010) - 220, ((j * 241 + s * 95) % 1160) - 80, 30 + 6 * j, j + s * 1.8, 0.84);
  }
  function dust(c: string, seq: number) {
    if (still) return;
    for (let j = 0; j < 37; j++) {
      const x = ((j * 419 + s * (12 + (j % 17)) + 97 * (seq + shot)) % 1740) - 70;
      const y = 965 - ((j * 47 + 32 * shot + s * (19 + (j % 19))) % 1050);
      const a = 0.38 + 0.31 * wave(2, j * 7);
      if (c === 'bubbles') {
        if (j % 2) continue;
        const r = 2 + (j % 8);
        ring(x, y, r, '#daffff', a * 0.34, 1, 1);
        dot(x - r * 0.38, y - r * 0.48, 1.2, '#ffffff', a * 0.76);
        continue;
      }
      dot(x, y, 1 + (j % 4), c, a);
      if (j % 3 === 0) glow(x, y, 20, c, a);
    }
  }

  function film(f: StageFilm): Paint {
    const vignette = stage.createRadialGradient(800, 394, 310, 800, 420, 948);
    vignette.addColorStop(0, '#180e3000');
    vignette.addColorStop(1, '#0d052f68');
    const scene = (n: number, time: number) => {
      const start = f.starts[n]!;
      const length = (f.starts[n + 1] ?? seconds) - start;
      shot = n;
      d = length;
      t = time - start;
      s = still ? 1.2 : time;
      p = still ? 0.5 : ease(t, -0.55, length + 0.55);
      ctx.save();
      f.draw(n);
      ctx.restore();
      dust(typeof f.dust === 'string' ? f.dust : f.dust[n]!, f.seq);
    };
    return (time, calm) => {
      still = calm;
      ctx = stage;
      const fade = still ? 0.58 : 0.51;
      const n = max(0, f.starts.filter((at) => time >= at - fade).length - 1);
      const start = f.starts[n]!;
      if (n > 0 && time < start + fade) {
        scene(n - 1, time);
        ctx = other.ctx;
        scene(n, time);
        ctx = stage;
        const a = ease(time, start - fade, start + fade);
        layer(a, () => ctx.drawImage(other.canvas, 0, 0));
        if (!still) glow(810, 370, 1180, f.bloom, 0.25 * sin(a * PI));
      } else scene(n, time);
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, W, H);
      tint('#0e0a20', 1 - ease(time, 0, 0.72) + ease(time, seconds - 0.82, seconds));
    };
  }

  return {
    film, layer, tint, back, frame, dot, ring, glow, star, cutout, standing, live, floating, run, leaves, wave,
    /** A layer drawn by hand, inside the shot's camera. */
    draw: (alpha: number, fn: (ctx: Ctx) => void) => layer(alpha, () => fn(ctx)),
    /** The clocks of the shot: seconds since its start, the film's own clock, its length, and "less motion". */
    clock: () => ({ t, s, d, still }),
    /** Eased 0..1 between two seconds of the shot. */
    e: (a: number, b: number) => ease(t, a, b),
    shift: (a: number, b: number, from: number, to: number) => lerp(from, to, ease(t, a, b)),
    pulse: (at: number, width = 0.34) => Math.exp(-(((t - at) / width) ** 2)),
    progress: () => p,
    /** Draws on the whole picture again, out of the shot's camera. */
    uncamera(fn: () => void) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      fn();
      ctx.restore();
    },
  };
}
