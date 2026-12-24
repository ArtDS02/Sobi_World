// The little pictures the effects are made of, painted on canvases when the map is built (all `m2d:` keys, so the pack's
// clean-up removes them). White shapes, tinted where they are used.
import * as Phaser from 'phaser';
import { rand } from '../../logic/map2d/fxMotion';
import { textureKey } from '../../logic/map2d/pack';

export const FX_KEYS = {
  dot: textureKey('fx-dot'),
  soft: textureKey('fx-soft'),
  leaf: textureKey('fx-leaf2'),
  grain: textureKey('fx-grain'),
  ash: textureKey('fx-ash'),
  gust: textureKey('fx-gust'),
  firefly: textureKey('fx-firefly'),
  bubble: textureKey('fx-bubble'),
  ring: textureKey('fx-ring'),
} as const;

function canvas(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, w, h);
  if (!texture) return;
  draw(texture.getContext());
  texture.refresh();
}

function radial(c: CanvasRenderingContext2D, x: number, y: number, r: number, stops: readonly (readonly [number, number])[]) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, alpha] of stops) g.addColorStop(at, `rgba(255,255,255,${alpha})`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

/** A blade-shaped leaf with a lit half, a shaded half and a stalk. */
function leaf(c: CanvasRenderingContext2D) {
  const half = (bulge: number, shade: number) => {
    c.fillStyle = `rgb(${shade},${shade},${shade})`;
    c.beginPath();
    c.moveTo(5, 14);
    c.bezierCurveTo(12, 14 + bulge, 26, 14 + bulge * 1.1, 38, 11);
    c.quadraticCurveTo(22, 12, 5, 14);
    c.fill();
  };
  half(-15, 255);
  half(13, 176);
  c.strokeStyle = 'rgb(120,120,120)';
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(0, 16);
  c.quadraticCurveTo(18, 12, 37, 11);
  c.stroke();
}

/**
 * The carved ring of a shrine seen from straight above (its quad lies it flat): eight broad marks between two circles, cut with
 * a round brush. Red holds the carving, green the same blurred (its light on the ground); the picture is opaque.
 */
function ring(c: CanvasRenderingContext2D, size: number) {
  const m = size / 2;
  const carve = document.createElement('canvas');
  carve.width = carve.height = size;
  const k = carve.getContext('2d');
  if (!k) return;
  k.strokeStyle = k.fillStyle = '#ffffff';
  k.lineCap = k.lineJoin = 'round';
  const circle = (radius: number, salt: number, width: number) => {
    const parts = 90;
    for (let i = 0; i < parts; i += 1) {
      const wide = 0.72 + 0.28 * Math.sin(i * 0.42 + salt) + 0.22 * rand(i, salt);
      k.lineWidth = width * wide;
      k.beginPath();
      k.arc(m, m, radius + Math.sin(i * 0.21 + salt) * 1.6, (i / parts) * Math.PI * 2, ((i + 1.2) / parts) * Math.PI * 2);
      k.stroke();
    }
  };
  circle(m * 0.93, 50, 7);
  circle(m * 0.6, 60, 6);
  // Leaf, sprout, drop, wave, seed, twin, bow, flame: plain shapes of our own, none of any script. One unit = the mark's half height.
  const shapes: readonly ((p: CanvasRenderingContext2D) => void)[] = [
    (p) => { p.moveTo(0, -1); p.quadraticCurveTo(0.9, 0, 0, 1); p.quadraticCurveTo(-0.9, 0, 0, -1); },
    (p) => { p.moveTo(0, 1); p.lineTo(0, -0.1); p.quadraticCurveTo(-0.1, -0.9, -0.8, -0.9); p.moveTo(0, -0.1); p.quadraticCurveTo(0.1, -0.9, 0.8, -0.9); },
    (p) => { p.moveTo(0, -1); p.lineTo(0, 0.1); p.moveTo(0.45, 0.55); p.arc(0, 0.55, 0.45, 0, Math.PI * 2); },
    (p) => { p.moveTo(-0.8, -0.5); p.quadraticCurveTo(-0.3, -1.1, 0.1, -0.5); p.quadraticCurveTo(0.5, 0, 0.8, -0.5); p.moveTo(-0.8, 0.5); p.quadraticCurveTo(-0.3, -0.1, 0.1, 0.5); p.quadraticCurveTo(0.5, 1, 0.8, 0.5); },
    (p) => { p.moveTo(0.75, 0); p.arc(0, 0, 0.75, 0, Math.PI * 2); p.moveTo(0.06, 0); p.arc(0, 0, 0.06, 0, Math.PI * 2); },
    (p) => { p.moveTo(-0.55, -0.9); p.quadraticCurveTo(-0.15, 0, -0.55, 0.9); p.moveTo(0.55, -0.9); p.quadraticCurveTo(0.15, 0, 0.55, 0.9); },
    (p) => { p.moveTo(-0.8, 0.6); p.quadraticCurveTo(0, -1.4, 0.8, 0.6); p.moveTo(0, -0.1); p.lineTo(0, 0.95); },
    (p) => { p.moveTo(-0.5, 0.9); p.quadraticCurveTo(-0.9, -0.1, 0.1, -1); p.quadraticCurveTo(0, -0.2, 0.55, 0); p.quadraticCurveTo(0.7, 0.6, 0.4, 0.9); },
  ];
  shapes.forEach((shape, i) => {
    k.save();
    k.translate(m, m);
    k.rotate(((i + 0.5) / shapes.length) * Math.PI * 2);
    k.translate(0, -m * 0.775);
    k.scale(m * 0.115, m * 0.1);
    k.lineWidth = 0.4;
    k.beginPath();
    shape(k);
    k.stroke();
    k.restore();
  });
  c.fillStyle = '#000000';
  c.fillRect(0, 0, size, size);
  c.globalCompositeOperation = 'lighter';
  const layer = (color: string, blur: number, times: number) => {
    const tinted = document.createElement('canvas');
    tinted.width = tinted.height = size;
    const p = tinted.getContext('2d');
    if (!p) return;
    p.drawImage(carve, 0, 0);
    p.globalCompositeOperation = 'source-in';
    p.fillStyle = color;
    p.fillRect(0, 0, size, size);
    c.filter = `blur(${blur}px)`;
    for (let n = 0; n < times; n += 1) c.drawImage(tinted, 0, 0);
    c.filter = 'none';
  };
  layer('#ff0000', 0.8, 1);
  layer('#00ff00', 9, 2);
  c.globalCompositeOperation = 'source-over';
}

/** Sand on the wind: fine grains strung along a few bending threads, thick in the middle of each and gone at its ends. */
function gust(c: CanvasRenderingContext2D, w: number, h: number) {
  c.fillStyle = '#ffffff';
  for (let line = 0; line < 5; line += 1) {
    const from = rand(line, 20) * w * 0.35;
    const long = w * (0.4 + 0.25 * rand(line, 21));
    const y0 = h * (0.2 + 0.15 * line);
    const bend = 3 + 6 * rand(line, 22);
    for (let i = 0; i < 46; i += 1) {
      const u = rand(i + line * 100, 23);
      const y = y0 + Math.sin(u * 4 + line * 2) * bend + (rand(i + line * 100, 24) - 0.5) * 3.4;
      const size = 1.5 + 5.5 * rand(i + line * 100, 25) ** 3;
      c.globalAlpha = (0.4 + 0.6 * rand(i + line * 100, 26)) * Math.sin(Math.PI * u) ** 0.7;
      c.beginPath();
      c.ellipse(Math.min(w - 5, from + u * long), y, size / 2, 0.65 + 0.4 * rand(i + line * 100, 27), Math.cos(u * 4 + line * 2) * bend * 0.02, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.globalAlpha = 1;
}

export function ensureFxTextures(scene: Phaser.Scene) {
  canvas(scene, FX_KEYS.dot, 32, 32, (c) => radial(c, 16, 16, 16, [[0, 1], [0.22, 0.95], [0.42, 0.35], [1, 0]]));
  canvas(scene, FX_KEYS.soft, 64, 64, (c) => radial(c, 32, 32, 32, [[0, 1], [0.35, 0.72], [0.7, 0.24], [1, 0]]));
  // A tiny bright body in a wide faint halo.
  canvas(scene, FX_KEYS.firefly, 48, 48, (c) => radial(c, 24, 24, 24, [[0, 1], [0.1, 1], [0.17, 0.42], [0.4, 0.14], [1, 0]]));
  canvas(scene, FX_KEYS.leaf, 40, 28, leaf);
  canvas(scene, FX_KEYS.grain, 16, 16, (c) => radial(c, 8, 8, 8, [[0, 1], [0.55, 0.9], [1, 0]]));
  // A torn flake.
  canvas(scene, FX_KEYS.ash, 18, 14, (c) => {
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(2, 7);
    c.lineTo(7, 2);
    c.lineTo(11, 4);
    c.lineTo(16, 5);
    c.lineTo(13, 9);
    c.lineTo(8, 12);
    c.lineTo(6, 9);
    c.closePath();
    c.fill();
  });
  canvas(scene, FX_KEYS.gust, 220, 60, (c) => gust(c, 220, 60));
  canvas(scene, FX_KEYS.bubble, 20, 20, (c) => {
    radial(c, 10, 10, 10, [[0, 0.08], [0.6, 0.18], [0.8, 0.85], [1, 0]]);
    radial(c, 7, 7, 3, [[0, 1], [1, 0]]);
  });
  canvas(scene, FX_KEYS.ring, 256, 256, (c) => ring(c, 256));
}
