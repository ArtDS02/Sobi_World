// Stand-in pictures of the Aquarium's care effects (aquariumFx.ts), drawn once on canvases until the manifest has the painted
// ones (fx_fish_pellet, fx_water_pour). The ripple rings are drawn here for good: a bright crest over a darker trough, so a ring
// reads as a wave on the water and not as a white outline.
import type * as Phaser from 'phaser';

export const AQ_FX = {
  pellet: 'aq_fx_pellet',
  pour: 'aq_fx_pour',
  /** A flat ripple ring for wide rings (a splash, the pour). */
  ring: 'aq_fx_ripple',
  /** The same ring with heavier lines, for small rings (rain, a nibble) so they stay readable when the screen is small. */
  ringSmall: 'aq_fx_ripple_s',
  /** The marks over a fish: ill, hungry. */
  sick: 'aq_fx_mark_sick',
  hungry: 'aq_fx_mark_hungry',
  bubble: 'aq_fx_bubble',
} as const;

function canvas(scene: Phaser.Scene, key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  draw(tex.getContext());
  tex.refresh();
}

/** A flat ellipse ring: trough line under it (paint), a soft sheen, the crest, and a brighter arc where the light comes from. */
function ring(c: CanvasRenderingContext2D, w: number, h: number, line: number) {
  const cx = w / 2;
  const cy = h / 2;
  const rx = w / 2 - line * 1.6;
  const ry = h / 2 - line * 1.6;
  const stroke = (style: string, width: number, dy = 0, from = 0, to = Math.PI * 2) => {
    c.strokeStyle = style;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.beginPath();
    c.ellipse(cx, cy + dy, rx, ry, 0, from, to);
    c.stroke();
  };
  stroke('rgba(28,92,112,0.55)', line * 1.3, line * 0.9, 0.05 * Math.PI, 0.95 * Math.PI);
  // A soft deep-teal edge round the crest: the ring stays readable on light, sunny water.
  stroke('rgba(22,86,106,0.42)', line * 2.1);
  stroke('rgba(235,252,255,0.3)', line * 1.6, -line * 0.2);
  stroke('rgba(246,254,255,0.95)', line);
  stroke('rgba(255,255,255,1)', line * 1.25, -line * 0.15, 1.08 * Math.PI, 1.62 * Math.PI);
}

/** The round body of a mark: a soft shadow, a white rim, a glossy face. */
function disc(c: CanvasRenderingContext2D, light: string, deep: string) {
  const dot = (r: number, style: string | CanvasGradient, dy = 0) => {
    c.fillStyle = style;
    c.beginPath();
    c.arc(36, 35 + dy, r, 0, Math.PI * 2);
    c.fill();
  };
  dot(32, 'rgba(20,30,70,0.28)', 3);
  dot(31, '#ffffff');
  const g = c.createLinearGradient(0, 8, 0, 62);
  g.addColorStop(0, light);
  g.addColorStop(1, deep);
  dot(26, g);
}

/** The stand-in textures, drawn once. */
export function ensureAquariumFxTextures(scene: Phaser.Scene) {
  canvas(scene, AQ_FX.pellet, 32, 32, (c) => {
    const g = c.createRadialGradient(12, 11, 2, 16, 16, 14);
    g.addColorStop(0, '#ffd89a');
    g.addColorStop(0.55, '#d98a3d');
    g.addColorStop(1, '#9a5524');
    c.fillStyle = g;
    c.beginPath();
    c.arc(16, 16, 13, 0, Math.PI * 2);
    c.fill();
  });
  canvas(scene, AQ_FX.ring, 192, 64, (c) => ring(c, 192, 64, 6));
  canvas(scene, AQ_FX.ringSmall, 96, 34, (c) => ring(c, 96, 34, 5));
  canvas(scene, AQ_FX.pour, 64, 256, (c) => {
    const across = c.createLinearGradient(0, 0, 64, 0);
    across.addColorStop(0, 'rgba(210,240,255,0)');
    across.addColorStop(0.3, 'rgba(225,246,255,0.85)');
    across.addColorStop(0.5, 'rgba(255,255,255,0.95)');
    across.addColorStop(0.7, 'rgba(225,246,255,0.85)');
    across.addColorStop(1, 'rgba(210,240,255,0)');
    c.fillStyle = across;
    c.fillRect(0, 0, 64, 256);
    // Two darker cores running down the stream: it reads as moving water, not a flat bar of light.
    c.fillStyle = 'rgba(120,190,215,0.28)';
    c.fillRect(22, 0, 4, 256);
    c.fillRect(38, 0, 3, 256);
  });
  canvas(scene, AQ_FX.sick, 72, 72, (c) => {
    disc(c, '#ff8f9c', '#e2506a');
    // A white cross with soft ends.
    c.strokeStyle = '#ffffff';
    c.lineCap = 'round';
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(36, 23);
    c.lineTo(36, 47);
    c.moveTo(24, 35);
    c.lineTo(48, 35);
    c.stroke();
  });
  canvas(scene, AQ_FX.hungry, 72, 72, (c) => {
    disc(c, '#ffd27a', '#f0982f');
    // Three pellets of food.
    for (const [x, y, r] of [[27, 41, 8.5], [45, 41, 8.5], [36, 26, 8.5]] as const) {
      c.fillStyle = '#8a4b1c';
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,226,170,0.9)';
      c.beginPath();
      c.arc(x - 2.6, y - 2.8, 2.6, 0, Math.PI * 2);
      c.fill();
    }
  });
  canvas(scene, AQ_FX.bubble, 32, 32, (c) => {
    c.fillStyle = 'rgba(220,240,255,0.35)';
    c.strokeStyle = 'rgba(255,255,255,0.9)';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(16, 16, 13, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  });
}
