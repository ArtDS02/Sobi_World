// Bubbles rising from the bottom in strings (one string per vent of the place): they leave the sand small, grow and wobble on the way
// up, come in breaths rather than evenly, and are gone at the surface. Pooled pictures on paths that depend only on time, so a string
// never jumps and costs nothing to keep. Counts follow the effects level; none with reduced motion.
import type * as Phaser from 'phaser';
import type { EffectsScale } from '../../../systems/animation/rankAtmosphere';
import { fxCount } from '../../../ui/world/fxLevel';
import { textureKey } from '../../../ui/world/keys';
import { AQ_FX, ensureAquariumFxTextures } from './aquariumFxTextures';
import { AQUARIUM_VIEW, type Spot } from './aquariumView';

const PER_VENT = 13;
/** Rise speed (design px / s), and the seconds between two breaths of a vent. */
const RISE = 62;
const BREATH_S = 5.2;

/** Where bubble `i` of a string is at `t` seconds (pure): `up` 0 at the vent .. 1 at the top, its sideways swing, and its size 0..1. */
export function bubbleAt(i: number, n: number, t: number, heightPx: number, vent: number): { up: number; swing: number; size: number; show: number } {
  const life = heightPx / RISE;
  const own = (Math.sin((i + 1) * 12.9898 + vent * 78.233) * 43758.5453) % 1;
  const r = Math.abs(own);
  // Bunched towards the start of every breath: three or four close together, then a pause.
  const at = (i % 4) * 0.32 + Math.floor(i / 4) * BREATH_S * 0.78 + r * 0.5 + vent * 1.7;
  const period = Math.max(life, (n / 4) * BREATH_S * 0.78);
  const age = (((t - at) % period) + period) % period;
  const up = age / life;
  if (up >= 1) return { up: 1, swing: 0, size: 0, show: 0 };
  const swing = Math.sin(age * (2.1 + r * 1.3) + i) * (5 + 9 * r) * Math.min(1, up * 4);
  return { up, swing, size: (0.35 + 0.65 * r) * (0.55 + 0.45 * up), show: Math.min(1, up * 14) * Math.min(1, (1 - up) * 16) };
}

export class AquariumBubbles {
  private strings: { x: number; y: number; imgs: Phaser.GameObjects.Image[] }[] = [];
  private time = 0;
  private key = '';

  constructor(private readonly scene: Phaser.Scene, private readonly level: () => EffectsScale) {
    ensureAquariumFxTextures(scene);
  }

  /** The vents of the place (world px). */
  set(vents: readonly Spot[]) {
    const n = fxCount(PER_VENT, this.level());
    const key = `${n}|${vents.map((v) => `${Math.round(v.x)},${Math.round(v.y)}`).join(' ')}`;
    if (key === this.key) return;
    this.key = key;
    for (const s of this.strings) for (const img of s.imgs) img.destroy();
    const v = AQUARIUM_VIEW;
    const art = textureKey(v.bubbleArt);
    const tex = this.scene.textures.exists(art) ? art : AQ_FX.bubble;
    this.strings = vents.map((at, vent) => ({
      ...at,
      imgs: Array.from({ length: n }, (_, i) => this.scene.add.image(at.x, at.y, tex).setDepth(i % 3 === 0 ? v.depth.fish + 6 : v.depth.pellet - 3).setVisible(false).setData('vent', vent)),
    }));
  }

  update(deltaMs: number, topY: number) {
    this.time += Math.min(deltaMs, 100) / 1000;
    this.strings.forEach((s, vent) => {
      const height = Math.max(60, s.y - topY);
      s.imgs.forEach((img, i) => {
        const b = bubbleAt(i, s.imgs.length, this.time, height, vent);
        img.setVisible(b.show > 0.02);
        if (b.show > 0.02) img.setPosition(s.x + b.swing, s.y - height * b.up).setScale((19 * b.size) / Math.max(1, img.width)).setAlpha(0.85 * b.show);
      });
    });
  }
}
