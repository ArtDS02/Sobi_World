// The brushes shared by the two opening films (A01, C01): camera, light, shadow, dust. `kit.ctx` is swapped while a second picture is
// drawn for a crossfade; `kit.still` follows the player's "less motion".
import { cap, cos, FILM_H, FILM_W, PI, sin, type Ctx } from './painter';

type Img = HTMLImageElement | HTMLCanvasElement;

export function createIntroKit(ctx: Ctx) {
  const kit = {
    ctx,
    still: false,
    layer(a: number, fn: () => void) {
      if (a <= 0) return;
      kit.ctx.save();
      kit.ctx.globalAlpha *= cap(a);
      fn();
      kit.ctx.restore();
    },
    cover(fill: string | CanvasGradient, a = 1) {
      kit.layer(a, () => {
        kit.ctx.fillStyle = fill;
        kit.ctx.fillRect(0, 0, FILM_W, FILM_H);
      });
    },
    picture(img: Img, x: number, y: number, w: number, h = (w * img.height) / img.width) {
      kit.ctx.drawImage(img, x, y, w, h);
    },
    shine(x: number, y: number, r: number, c: string, a: number) {
      kit.layer(a, () => {
        kit.ctx.globalCompositeOperation = 'screen';
        const g = kit.ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, c);
        g.addColorStop(1, `${c}00`);
        kit.ctx.fillStyle = g;
        kit.ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      });
    },
    shadow(x: number, y: number, r: number, a: number) {
      kit.layer(a, () => {
        kit.ctx.translate(x, y);
        kit.ctx.scale(1, 0.18);
        const g = kit.ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, '#2b1233');
        g.addColorStop(0.58, '#301435a0');
        g.addColorStop(1, '#35193e00');
        kit.ctx.fillStyle = g;
        kit.ctx.fillRect(-r, -r, 2 * r, 2 * r);
      });
    },
    camera(z: number, x: number, y: number, fn: () => void) {
      kit.layer(1, () => {
        kit.ctx.translate(800, 450);
        kit.ctx.scale(z, z);
        kit.ctx.translate(-x, -y);
        fn();
      });
    },
    mote(x: number, y: number, r: number, a: number, c: string) {
      kit.layer(a, () => {
        kit.ctx.fillStyle = c;
        kit.ctx.beginPath();
        kit.ctx.arc(x, y, r, 0, 2 * PI);
        kit.ctx.fill();
      });
      kit.shine(x, y, r * 5, c, a * 0.52);
    },
    /** Dust in the air over the whole picture. */
    air(s: number, cold: boolean, wind = 0) {
      if (kit.still) return;
      for (let i = 0; i < 53; i++) {
        const d = ((i * 43) % 31) / 31;
        const x = ((i * 377 + 1900 + s * (11 + 21 * d) + wind * 780) % 1900) - 150 + 23 * sin(s * 0.71 + i);
        const y = ((i * 149 + 5300 - s * (14 + 19 * d)) % 1030) - 65 + 21 * cos(i + s * 0.7);
        kit.mote(x, y, 1 + 2.9 * d, (0.5 + 0.49 * sin(i * 4 + 1.7 * s)) * (0.49 + 0.5 * d), cold ? '#c9e5ff' : '#fff9b4');
      }
    },
    /** Darker corners; made once a film. */
    vignette(inner: number, from: string, to: string): CanvasGradient {
      const g = ctx.createRadialGradient(800, 410, inner, 800, 410, 943);
      g.addColorStop(0, from);
      g.addColorStop(1, to);
      return g;
    },
  };
  return kit;
}

export type IntroKit = ReturnType<typeof createIntroKit>;
