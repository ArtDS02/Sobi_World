// The plaza's sky and shore: clouds drifting over the top in three depth bands (far ones small, pale and slow, near ones big and
// at least twice as fast), soft foam puffs lapping the sea's edge in two rows, and a few glints on the water. Everything moves
// in `update` from the frame delta (no tweens), so a stepped frame loop draws the same frames.
import * as Phaser from 'phaser';
import type { GroundShape, PlazaLayout } from '../../../../content/schemas/plaza/layout';
import { FX_PUFF, FX_SPARK4, ensureFxTextures } from '../../../ui/world/fxTextures';
import { textureKey } from '../../../ui/world/keys';
import { PLAZA_AMBIENT } from './ambientConfig';
import { breath, cloudLook } from './plazaFxRules';

type Ellipse = Extract<GroundShape, { kind: 'ellipse' }>;

export class Clouds {
  private readonly items: { img: Phaser.GameObjects.Image; speed: number }[] = [];

  constructor(scene: Phaser.Scene, layout: PlazaLayout) {
    const c = PLAZA_AMBIENT.clouds;
    const { width, height } = layout.designSize;
    c.ids.forEach((id, i) => {
      const key = textureKey(id);
      if (!scene.textures.exists(key)) return;
      const look = cloudLook(i);
      // Near clouds draw over far ones.
      const img = scene.add.image(0, 0, key).setOrigin(0.5, 0.5).setAlpha(look.alpha).setDepth(c.depth + look.layer * 0.1);
      img.setScale(look.width / img.width);
      const jitter = ((i * 0.37) % 1) * 0.2 - 0.1;
      const y = (c.band.from + Phaser.Math.Clamp(look.at + jitter, 0, 1) * (c.band.to - c.band.from)) * height;
      // Spread them over the whole width at the start, so the sky is never empty.
      img.setPosition(((i + 0.5) / c.ids.length) * width, y);
      this.items.push({ img, speed: look.speed });
    });
  }

  /** They wrap round at the edges of what the window shows. */
  update(dtMs: number, view: { x: number; width: number }) {
    const right = view.x + view.width;
    for (const { img, speed } of this.items) {
      img.x += (speed * dtMs) / 1000;
      const half = img.displayWidth / 2;
      if (view.width > 0 && img.x - half > right) img.x = view.x - half;
    }
  }

  destroy() {
    for (const { img } of this.items) img.destroy();
    this.items.length = 0;
  }
}

interface Foam {
  img: Phaser.GameObjects.Image;
  /** Rim point and outward normal. */
  x: number;
  y: number;
  nx: number;
  ny: number;
  periodMs: number;
  offsetMs: number;
  alpha: number;
}

interface Glint {
  img: Phaser.GameObjects.Image;
  periodMs: number;
  offsetMs: number;
}

/** Foam puffs creeping up to the shore and fading (a far, fainter row and a near one), and a few glints; only over the sea in view. */
export class Shore {
  private readonly foam: Foam[] = [];
  private readonly glints: Glint[] = [];
  private time = 0;

  /** `foam` false: the painted backdrop already has its foam; only the glints are added. */
  constructor(scene: Phaser.Scene, layout: PlazaLayout, foam = true) {
    const water = layout.ground.find((g): g is Ellipse => g.kind === 'ellipse' && g.fill === 'water');
    if (!water) return;
    ensureFxTextures(scene);
    const { width, height } = layout.designSize;
    const cx = water.x * width;
    const cy = water.y * height;
    const rx = (water.width * width) / 2;
    const ry = (water.height * height) / 2;
    const w = PLAZA_AMBIENT.water;
    const inView = (x: number, y: number) => x >= 0 && x <= width && y >= 0 && y <= height;
    if (foam) w.rows.forEach((row, r) => {
      for (let i = 0; i < w.waves; i++) {
        // Angles of the rim that are inside the frame, spread evenly; the far row sits between the near one's puffs.
        const angle = -Math.PI / 2 + ((i + 0.5 + r * 0.5) / w.waves) * (Math.PI / 2);
        const nx = Math.cos(angle);
        const ny = Math.sin(angle);
        const x = cx + nx * (rx - row.inset);
        const y = cy + ny * (ry - row.inset);
        if (!inView(x, y)) continue;
        const img = scene.add.image(x, y, FX_PUFF).setTint(w.color).setDepth(w.depth + r * 0.1).setAlpha(0);
        img.setScale(row.width / img.width, (row.width * 0.45) / img.height).setAngle((angle * 180) / Math.PI + 90);
        const periodMs = w.periodMs * row.stretch * (0.9 + ((i * 0.29) % 0.2));
        this.foam.push({ img, x, y, nx, ny, periodMs, offsetMs: (i / w.waves) * periodMs + r * 700, alpha: row.alpha });
      }
    });
    for (let i = 0; i < w.sparkles; i++) {
      const angle = -Math.PI / 2 + ((i * 0.618) % 1) * (Math.PI / 2);
      const k = w.glintFrom + ((i * 0.37) % 1) * (w.glintTo - w.glintFrom);
      const x = cx + Math.cos(angle) * rx * k;
      const y = cy + Math.sin(angle) * ry * k;
      if (!inView(x, y)) continue;
      const img = scene.add.image(x, y, FX_SPARK4).setTint(w.sparkleColor).setBlendMode(Phaser.BlendModes.ADD).setDepth(w.depth + 1).setAlpha(0);
      img.setScale(w.sparkleWidth / img.width);
      this.glints.push({ img, periodMs: 2600 + (i % 4) * 500, offsetMs: i * 610 });
    }
  }

  /** `twinkle`: glints come and go (full effects); otherwise they rest at a soft, steady glow. `count`: share of them shown (0..1). */
  update(dtMs: number, twinkle: boolean, count: number) {
    this.time += dtMs;
    const w = PLAZA_AMBIENT.water;
    for (const f of this.foam) {
      const t = ((this.time + f.offsetMs) % f.periodMs) / f.periodMs;
      // In from the sea, then it melts away on the sand.
      const reach = Math.sin(t * Math.PI * 0.5);
      f.img.setPosition(f.x + f.nx * (reach * (w.travel + 4) - w.travel), f.y + f.ny * (reach * (w.travel + 4) - w.travel));
      f.img.setAlpha(count > 0 ? f.alpha * Math.sin(t * Math.PI) : 0);
    }
    const shown = Math.round(this.glints.length * count);
    this.glints.forEach((g, i) => {
      if (i >= shown) return void g.img.setVisible(false);
      const a = twinkle ? Math.max(0, breath(this.time + g.offsetMs, g.periodMs) * 1.3 - 0.3) : 0.6;
      g.img.setVisible(true).setAlpha(a * 0.9);
    });
  }

  destroy() {
    for (const o of [...this.foam, ...this.glints]) o.img.destroy();
    this.foam.length = 0;
    this.glints.length = 0;
  }
}
