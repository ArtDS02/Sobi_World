// C01 · The call from the deep woods: Đậu waits, hums four notes, the forest turns violet and only a black stone is left.
import { createIntroKit } from './introKit';
import { abs, cos, ease, env, exp, FILM_H as H, FILM_W as W, PI, sin, surface, type MakePainter } from './painter';

const END = 41;
/** The four notes: when Đậu hums them, and when the sprouts answer from the woods (seconds, where the music has them). */
const HUM = [11.55, 12.09, 12.42, 12.99];
const ANSWER = [32.55, 33.155, 33.52, 34.16];
const SPROUTS = [[1190, 778], [978, 680], [1093, 606], [1048, 556]] as const;

const arc = (v: number) => sin(PI * v) ** 0.6;

function variant(img: HTMLImageElement | HTMLCanvasElement, filter: string, w = img.width, h = img.height): HTMLCanvasElement {
  const { canvas, ctx } = surface(w, h);
  ctx.filter = filter;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas;
}

export const paintC01: MakePainter = ({ ctx, art }) => {
  const kit = createIntroKit(ctx);
  const { layer, cover, picture, shine, shadow, camera, mote, air } = kit;
  const A = (name: string) => art[name]!;
  const nightBranch = variant(A('branch'), 'hue-rotate(168deg) saturate(.72) brightness(.63)');
  const leafArt = variant(A('leaf'), 'none', 360, 240);
  const lilac = variant(leafArt, 'hue-rotate(225deg) saturate(.72)');
  const blurred = variant(A('violet'), 'blur(10px)');
  const veil = surface();
  const vignette = kit.vignette(328, '#160b2700', '#17092764');

  function canopy(x: number, y: number, w: number, flip: boolean, cold: number, s: number) {
    layer(1, () => {
      ctx.translate(x, y);
      ctx.scale(flip ? -1 : 1, 1);
      ctx.rotate(0.016 * sin(s * 1.15));
      picture(A('branch'), 0, 0, w);
      layer(cold, () => picture(nightBranch, 0, 0, w));
    });
  }
  function leaf(x: number, y: number, w: number, a: number, cold: boolean, alpha: number) {
    layer(alpha, () => {
      ctx.translate(x, y);
      ctx.rotate(a * 0.65);
      ctx.scale(1, 0.26 + 0.74 * abs(sin(a)));
      picture(cold ? lilac : leafArt, -w / 2, -w / 3, w);
    });
  }
  function drift(s: number, wind: number, cold: boolean) {
    if (kit.still) return;
    for (let i = 0; i < 9; i++) {
      const d = 0.3 + ((i * 17) % 11) / 12;
      const x = ((i * 353 + 69 * s * d + wind * 1630 + 200) % 2110) - 230 + sin(s * 1.37 + i) * 87;
      const y = ((i * 317 + s * 82 * d) % 1240) - 170 + 38 * sin(s * 2 + i);
      leaf(x, y, (38 + i * 5) * d, i + s * 1.7, cold, 0.9);
    }
  }

  function dawn(t: number, s: number) {
    const p = kit.still ? 0.55 : ease(t, -1, 8.5);
    camera(1.15 - 0.085 * p, 702 + 135 * p, 440 + 24 * p, () => {
      picture(A('farm'), 0, 0, W, H);
      shine(248, 185, 377, '#ffe697', 0.26 + 0.07 * sin(s * 1.5));
    });
    canopy(1730 - 112 * p, -118 + 46 * p, 890, true, 0, s);
    air(s, false);
    drift(s, 0, false);
  }

  function clearing(t: number, s: number) {
    const { still } = kit;
    const shift = ease(t, 14.35, 16.65); // green to violet
    const wind = still ? 0 : ease(t, 14.28, 16.95);
    const look = still ? 0.42 : ease(t, 6.55, 14.7);
    const pull = still ? 0 : ease(t, 15.15, 20.2);
    const reach = still ? 0 : ease(t, 19.9, 24.05);
    camera(1.064 + 0.135 * look - 0.152 * pull + 0.145 * reach, 778 - 47 * look + 59 * pull - 71 * reach, 438 - 31 * look + 44 * pull + 39 * reach, () => {
      picture(A('stump'), 0, 0, W, H);
      if (shift > 0 && shift < 1 && !still) {
        const q = veil.ctx;
        const x = 2220 * shift - 330;
        q.globalCompositeOperation = 'source-over';
        q.drawImage(A('violet'), 0, 0, W, H);
        q.globalCompositeOperation = 'destination-in';
        const g = q.createLinearGradient(x - 290, 0, x + 290, 0);
        g.addColorStop(0, 'white');
        g.addColorStop(1, '#ffffff00');
        q.fillStyle = g;
        q.fillRect(0, 0, W, H);
        picture(veil.canvas, 0, 0, W, H);
      } else layer(shift, () => picture(A('violet'), 0, 0, W, H));
      const vanish = ease(t, 15.08, 15.71);
      layer(1 - vanish, () => {
        shadow(699, 562, 175, 0.52);
        const nod = still ? 0 : HUM.reduce((v, a) => v + exp(-((t - a - 0.12) ** 2) / 0.015), 0);
        ctx.translate(690, 569 - (still ? 0 : 1.9 * sin(s * 3) + nod * 6));
        ctx.rotate(still ? 0 : 0.012 * sin(2.42 * s) - 0.022 * nod);
        picture(A('friend'), -240, -439, 480);
      });
      layer(vanish, () => {
        shadow(695, 557, 55, 0.73);
        picture(A('rock'), 642, 480, 101, 88);
        shine(692, 529, 65, '#cc69ff', 0.25 + 0.14 * cos(4 * s));
      });
      shine(159, 102, 480, '#ffdb81', (1 - shift) * 0.25);
      if (!still)
        for (const at of HUM) {
          const u = (t - at) / 1.55;
          if (u > 0 && u < 1) mote(813 + u * 187, 365 - 174 * u - 20 * sin(PI * u), 5, arc(u), '#fff5a1');
        }
    });
    const front = look - pull + reach;
    canopy(-55 - front * 75, -60 - front * 54, 840, false, shift, s);
    air(s, shift > 0.45, wind);
    drift(s, wind, shift > 0.45);
    if (still || t < 14 || t >= 17.3) return;
    shine(740, 391, 730, '#e8daff', 0.44 * env(t, 14.25, 16.88, 0.95));
    for (let i = 0; i < 29; i++) {
      const a = (t - 14.3 - (i % 8) * 0.106) / (1.04 + (i % 4) * 0.17);
      if (a > 0 && a < 1) leaf(a * 2450 - 375, 38 + ((i * 143) % 808) + 88 * sin(a * 6 + i), 84 + (i % 6) * 38, s * 4 + i, i % 3 !== 0, arc(a));
    }
  }

  function stone(t: number, s: number) {
    const { still } = kit;
    const v = still ? 1 : ease(t, 22.45, 25.3);
    const p = still ? 0.5 : ease(t, 23.6, 29.9);
    const drop = still ? 0 : ease(t, 29, 30.7);
    camera(1.185 - 0.096 * p, 742 + 66 * p, 492 - 65 * p, () => picture(blurred, 0, 0, W, H));
    cover('#160e3c', 0.26);
    air(s, true);
    const w = 856 + 106 * p;
    layer(1, () => {
      ctx.translate(827 + 65 * (1 - v) - 24 * p, 474 + 657 * (1 - v) + 490 * drop + (still ? 0 : 6 * sin(s * 1.9)));
      ctx.rotate(still ? 0 : 0.14 * (1 - v) - 0.038 * p);
      picture(A('hand'), -0.44 * w, -0.46 * w, w);
      const pulse = still ? 0.3 : exp(-((t - 25.54) ** 2) / 0.126) + exp(-((t - 27.8) ** 2) / 0.29);
      shine(0, 3, 182, '#a23bff', 0.12 + 0.58 * pulse);
      shine(0, 3, 53, '#ffcbff', 0.59 * pulse);
    });
    if (still) return;
    for (let i = 0; i < 14; i++) {
      const u = (s * 0.43 + i * 0.162) % 1;
      mote(813 + sin(i * 47 + u) * 134, 492 - 278 * u, 2.8, arc(u) * env(t, 25.2, 29.65, 0.8), '#e3b7ff');
    }
  }

  function path(t: number, s: number) {
    const { still } = kit;
    const p = still ? 0.5 : ease(t, 29.7, 41);
    camera(1.02 + 0.18 * p, 811 + 106 * p, 449 + 14 * p, () => {
      picture(A('woods'), 0, 0, W, H);
      shine(1100, 429, 300, '#9eefff', 0.14 + 0.053 * sin(s * 1.9));
      SPROUTS.forEach(([x, y], i) => {
        const a = still ? 0.6 : exp(-((t - ANSWER[i]! - 0.16) ** 2) / 0.095);
        shine(x, y, 79, '#ffea68', a * 0.88);
        mote(x, y - 24, 4, a, '#fff799');
      });
    });
    canopy(-75 - p * 155, -85 - 110 * p, 860, false, 1, s);
    canopy(1710 + p * 178, -154 - 84 * p, 931, true, 1, -s);
    air(s, true);
    drift(s, 0, true);
  }

  return (t, still) => {
    kit.still = still;
    const s = still ? 0 : t;
    if (t < 7.77) dawn(t, s);
    if (t > 6.56 && t < 23.66) layer(ease(t, 6.56, 7.76), () => clearing(t, s));
    if (t > 22.45 && t < 30.68) layer(ease(t, 22.45, 23.65), () => stone(t, s));
    if (t > 29.45) layer(ease(t, 29.45, 30.65), () => path(t, s));
    if (!still) shine(355, 201, 1310, '#ffefb2', 0.33 * env(t, 6.33, 7.98, 0.82));
    cover(vignette);
    // The film's name stands on a darker picture.
    cover('#130e2e', ease(t, 37.35, 38.62) * 0.51);
    cover('#0c091c', 1 - ease(t, 0, 1.1) + ease(t, END - 1.05, END));
  };
};
