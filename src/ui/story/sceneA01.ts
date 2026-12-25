// A01 · The first ray of light: six paintings, from the empty sky to a pig waking on the farm. Times are seconds of the film.
import { createIntroKit } from './introKit';
import { abs, cap, cos, ease, env, exp, FILM_H as H, FILM_W as W, floor, min, PI, sin, surface, type MakePainter } from './painter';

const SHOT = 8;
const FADE = 0.82;
const END = 48;
const gold = '#ffdc78';
/** The light each crossfade blooms with: x, y, radius, colour, strength; by the picture coming in. */
const BLOOM: Record<number, [number, number, number, string, number]> = {
  1: [1002, 451, 1400, '#ffcb71', 0.71],
  2: [827, 524, 1111, '#ffe596', 0.58],
  3: [1081, 396, 1414, '#adfafa', 0.71],
  4: [350, 120, 1599, '#fffcda', 0.84],
  5: [264, 172, 1254, '#ffedaf', 0.56],
};

export const paintA01: MakePainter = ({ ctx, art }) => {
  const kit = createIntroKit(ctx);
  const { layer, cover, picture, shine, shadow, camera, mote, air } = kit;
  const A = (name: string) => art[name]!;
  const next = surface();
  const vignette = kit.vignette(337, '#110d2800', '#16113557');

  function star(x: number, y: number, r: number, a = 1) {
    if (a <= 0) return;
    shine(x, y, r * 5.5, gold, a * 0.61);
    shine(x, y, r * 1.45, '#fff6b2', a);
    layer(a, () => {
      const c = kit.ctx;
      c.translate(x, y);
      c.fillStyle = '#fffde0';
      c.beginPath();
      c.moveTo(0, -r * 1.7);
      c.quadraticCurveTo(r * 0.07, -r * 0.11, r * 1.19, 0);
      c.quadraticCurveTo(r * 0.07, r * 0.11, 0, r * 1.7);
      c.quadraticCurveTo(-r * 0.07, r * 0.11, -r * 1.19, 0);
      c.quadraticCurveTo(-r * 0.07, -r * 0.11, 0, -r * 1.7);
      c.fill();
    });
  }
  function comet(x: number, y: number, dx: number, dy: number, a: number, r: number) {
    layer(a, () => {
      const c = kit.ctx;
      const g = c.createLinearGradient(x, y, x - dx, y - dy);
      g.addColorStop(0, '#ffffdd');
      g.addColorStop(0.2, '#ffdb79db');
      g.addColorStop(1, '#f8a76700');
      c.lineCap = 'round';
      c.globalCompositeOperation = 'screen';
      for (const [w, f] of [[2.1, 0.18], [0.65, 0.55], [0.17, 1]] as const) {
        c.save();
        c.globalAlpha *= f;
        c.strokeStyle = g;
        c.lineWidth = r * w;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - dx, y - dy);
        c.stroke();
        c.restore();
      }
    });
    star(x, y, r, a);
  }

  function space(t: number, s: number) {
    const { still } = kit;
    const u = still ? 0.3 : ease(t, 0.1, 8.7);
    camera(1.018 + 0.174 * u, 795 + 122 * u, 450 + 42 * u, () => {
      picture(A('sky'), 0, 0, W, H);
      if (!still)
        for (let i = 0; i < 51; i++) {
          const x = (i * 223 + 107 + s * 3 + 121 * sin(12 + i * 1.821)) % 1600;
          const y = (i * 127 + 241 + 192 * cos(i * 1.842)) % 900;
          if (Math.hypot(x - 1120, y - 579) > 265) star(x, y, 2 + (i % 4), 0.45 + 0.41 * sin(i * 7 + s * 2.2));
        }
      const a = still ? 1 : ease(t, 0.75, 2.6);
      star(472, 251, 42 + 11 * sin(s * 1.45), a);
      shine(472, 251, 330, '#ffbc62', 0.38 * a);
      if (still) return;
      const q = cap((t - 4.46) / 4.22) ** 1.46;
      const x = 472 + 491 * q;
      const y = 251 + 267 * q;
      comet(x, y, min(286, x - 472), min(155, y - 251), ease(t, 4.35, 4.93), 15 + q * 9);
      for (let j = 1; j < 43; j++) {
        const v = q - j / 123;
        if (v <= 0) break;
        mote(472 + 491 * v + sin(j * 451) * j * 0.71, 251 + 267 * v + cos(j * 124) * j * 0.5, 2.55 - j * 0.047, 0.83 - j * 0.018, '#fff1a3');
      }
    });
  }

  function valley(t: number, s: number) {
    const { still } = kit;
    const u = still ? 0.45 : ease(t, 7.6, 16.82);
    const hit = 10.86; // the ray touches the lake: the music's low note
    camera(1.034 + 0.158 * u, 800, 436 + 65 * u, () => {
      picture(A('lake'), 0, 0, W, H);
      layer(0.53, () => picture(A('cloud'), -138 + 11 * s, 29, 444));
      layer(0.36, () => picture(A('cloud'), 1158 + 9 * s, -26, 524));
      if (!still) {
        const v = cap((t - 7.81) / 3.05) ** 1.32;
        comet(610 + 190 * v, -64 + 587 * v, 118, 365, 1 - ease(t, hit, 11.34), 19 + v * 12);
      }
      star(800, 522, 33, still ? 1 : env(t, 10.74, 16.92, 0.55));
      if (!still && t >= hit) {
        const q = t - hit;
        for (let j = 0; j < 3; j++) {
          const p = cap((q - 0.64 * j) / 3.95);
          if (!p || p === 1) continue;
          layer(sin(PI * p) ** 0.85, () => {
            const c = kit.ctx;
            c.translate(800, 524);
            c.scale(1, 0.23);
            c.globalCompositeOperation = 'screen';
            const k = p * 1090 + 14;
            const g = c.createRadialGradient(0, 0, k * 0.71, 0, 0, k);
            g.addColorStop(0, '#ffc35c00');
            g.addColorStop(0.75, '#ffd56944');
            g.addColorStop(0.96, '#fffbc0b5');
            g.addColorStop(1, '#ffe29500');
            c.fillStyle = g;
            c.fillRect(-k, -k, k * 2, k * 2);
          });
        }
        for (let i = 0; i < 92; i++) {
          const p = cap((q - (i % 11) * 0.15) / (2.5 + (i % 5) * 0.5));
          const a = i * 2.4;
          const r = p * (230 + (i % 13) * 48);
          if (p > 0 && p < 1) mote(800 + cos(a) * r, 522 + sin(a) * r * 0.21 - p * p * 167, 2 + (i % 4), sin(PI * p), '#fff3a8');
        }
      }
      shine(800, 524, 638, '#ffb446', still ? 0.32 : ease(t, 10.7, 13.5) * 0.5);
    });
    if (!still) shine(800, 516, 1000, '#ffdc8f', exp(-(((t - 11.16) / 0.55) ** 2)) * 0.84);
  }

  function seed(t: number, s: number) {
    const { still } = kit;
    const p = still ? 0.42 : ease(t, 15.3, 24.83);
    const k = ease(t, 17.96, 19.86);
    camera(1.05 + 0.143 * p, 794 + 117 * p, 471 - 63 * p, () => {
      picture(A('shoot'), 0, 0, W, H);
      layer(k, () => picture(A('sprout'), 0, 0, W, H));
      shine(778, 644, 315, '#ffbc42', 0.37 + 0.14 * cos(s * 2.2));
      shine(290, 116, 404, '#fff593', 0.35);
      if (still) return;
      shine(790, 600 - 244 * k, 666, '#ffe780', 0.8 * env(t, 17.6, 20.4, 1.33));
      for (let j = 0; j < 33; j++) {
        const b = cap((t - 17.73 - (j % 9) * 0.12) / 2.45);
        if (b > 0 && b < 1) mote(779 + sin(j * 55) * b * 368, 635 - b * (200 + (j % 9) * 51), 2 + (j % 4), sin(PI * b), '#ffffc5');
      }
      star(1117, 387, 20, env(t, 20.6, 22.8, 0.9));
      shine(1106, 369, 86 + ease(t, 22.5, 24.85) * 830, '#c5fbff', ease(t, 22.45, 24.6) * 0.9);
    });
    air(s, false);
  }

  function school(t: number, s: number) {
    const { still } = kit;
    const p = still ? 0.5 : ease(t, 23.1, 32.9);
    camera(1.135 - 0.06 * p, 740 + 104 * p, 480 - 56 * p, () => {
      picture(A('reef'), 0, 0, W, H);
      shine(332, 89, 553, '#ffffa8', 0.25 + 0.14 * sin(s * 1.8));
    });
    const swim = (name: string, x: number, y: number, w: number, speed: number, phase: number, a = 1) => {
      const f = still ? 0 : t - 28;
      layer(a, () => {
        kit.ctx.translate(x + speed * f + 11 * sin(phase + f * 2.1), y + 17 * sin(f * 1.31 + phase) - f * 7);
        kit.ctx.rotate(0.072 * cos(phase + f * 1.31));
        picture(A(name), -w / 2, -w * 0.32, w);
      });
    };
    for (let j = 0; j < 9; j++) swim('fish', 1120 - 87 * j, 335 + sin(j * 7.4) * 43, 76 - 3 * j, 88, 1.3 * j, 0.62);
    swim('turtle', 1004, 192, 187, 66, 2.23);
    swim('fish', 565, 457, 173, 93, 1.95);
    swim('fish', 392, 545, 146, 86, 2.6);
    swim('parrot', 918, 563, 209, 114, 4.56);
    if (still) return;
    for (let i = 0; i < 44; i++) {
      const x = 100 + ((i * 231) % 1480) + 12 * sin(s * 2 + i);
      const y = 974 - ((s * (55 + (i % 8) * 11) + i * 73) % 1080);
      const r = 2 + (i % 9) ** 1.13;
      layer(0.44, () => {
        kit.ctx.strokeStyle = '#bcffff';
        kit.ctx.lineWidth = 1.4;
        kit.ctx.beginPath();
        kit.ctx.arc(x, y, r, 0, 2 * PI);
        kit.ctx.stroke();
      });
      mote(x - r * 0.46, y - r * 0.49, r * 0.18, 0.72, '#ffffff');
    }
    air(s, true);
  }

  function village(t: number, s: number) {
    const { still } = kit;
    const p = still ? 0.5 : ease(t, 31.24, 40.68);
    camera(1.13 - 0.035 * p, 723 + 138 * p, 438 + 32 * p, () => {
      picture(A('village'), 0, 0, W, H);
      shine(216, 112, 343, '#ffd782', 0.41 + 0.082 * cos(s * 1.6));
      if (!still) for (let i = 0; i < 17; i++) star(671 + 168 * sin(321 * i), 225 + (i % 5) * 8, 4 + (i % 4), 0.5 + 0.45 * sin(2.9 * s + i));
    });
    layer(0.75, () => picture(A('cloud'), 763 + 20 * s, -36, 280));
    layer(1, () => {
      kit.ctx.translate(-22 - 149 * p, -96 + 29 * p);
      kit.ctx.rotate(0.012 * sin(s * 1.2));
      picture(A('branch'), 0, 0, 722);
    });
    if (!still)
      for (let i = 0; i < 7; i++) {
        const x = ((i * 353 + 67 * s) % 1960) - 170 + sin(s * 1.3 + i) * 62;
        const y = ((i * 297 + s * 87) % 1280) - 187 + 48 * sin(s * 1.85 + i);
        const w = 50 + i * 6;
        layer(0.79, () => {
          kit.ctx.translate(x, y);
          kit.ctx.rotate(s + i * 12);
          kit.ctx.scale(1, 0.34 + 0.66 * abs(cos(s * 2 + i)));
          picture(A('leaf'), -w / 2, -w / 3, w);
        });
      }
    air(s, false);
  }

  function farm(t: number, s: number) {
    const { still } = kit;
    const p = still ? 0.5 : ease(t, 39.3, 47.9);
    const blink = (len: number) => abs(t - 43.55) < len || abs(t - 46.56) < len;
    camera(1.035 + 0.12 * p, 813 + 62 * p, 445 + 6 * p, () => {
      picture(A('farm'), 0, 0, W, H);
      layer(0.68, () => picture(A('cloud'), 847 + 29 * s, 65, 372));
      shine(108, 95, 510, '#ffe48c', 0.34 + 0.074 * cos(s * 1.17));
      shadow(873, 668, 224, 0.54);
      const closed = !still && (t < 41.07 || blink(0.068));
      const half = !still && (t < 41.36 || blink(0.135));
      const h = 500 + 16 * p;
      const breath = still ? 0 : sin(s * 3.85) * 2;
      picture(A(closed ? 'sleep' : half ? 'wake' : 'pig'), 873 - h / 2, 668 - h * 0.818 + breath, h);
      const q = still ? 0.64 : ease(t, 39.5, 43.7);
      const drift = still ? 0 : ease(t, 44, 47.9);
      const x = 1542 - 455 * q + 253 * drift + (still ? 0 : 15 * cos(s * 3));
      const y = 196 + 203 * q - 165 * drift + (still ? 0 : 20 * sin(s * 3.5));
      layer(1, () => {
        kit.ctx.translate(x, y);
        kit.ctx.rotate(-0.22 + 0.24 * cos(s * 2));
        const w = still ? 64 : 30 + 36 * (0.5 + 0.5 * sin(s * 23));
        picture(A('butterfly'), -w / 2, -25, w, 50);
      });
    });
    layer(1, () => {
      kit.ctx.translate(1260 + 119 * p, 914);
      kit.ctx.scale(-1, 1);
      kit.ctx.rotate(0.038 * sin(s * 1.85));
      picture(A('flowers'), 0, -109, 116);
    });
    air(s, false);
  }

  const shots = [space, valley, seed, school, village, farm];
  const draw = (i: number, t: number) => shots[i]!(t, kit.still ? 3 : t - i * SHOT + 1);

  return (t, still) => {
    kit.still = still;
    const i = min(shots.length - 1, floor((t + FADE) / SHOT));
    const start = i * SHOT;
    if (i > 0 && t < start + FADE) {
      draw(i - 1, t);
      kit.ctx = next.ctx;
      draw(i, t);
      kit.ctx = ctx;
      layer(ease(t, start - FADE, start + FADE), () => picture(next.canvas, 0, 0, W, H));
      const [x, y, r, c, a] = BLOOM[i]!;
      if (!still) shine(x, y, r, c, a * env(t, start - 0.77, start + 0.77, 0.77));
    } else draw(i, t);
    cover(vignette);
    cover('#090a21', 1 - ease(t, 0, 1.2) + ease(t, END - 0.94, END));
  };
};
