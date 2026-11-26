// Draws the plaza's pieces (plazaFxRules.ts) with pooled images, driven by the scene's frame delta (not tweens, whose clock is
// the wall time: a stepped frame loop then draws the same frames). Images are reused per texture and hidden when unused.
import * as Phaser from 'phaser';
import { FX_SPARK4 } from '../../../ui/world/fxTextures';
import { PLAZA_DOOR_SPARK, PLAZA_MOTE, pose, splashRing, type Piece } from './plazaFxRules';

/** Draws the plaza's rimmed speck once: a bright core and a grey ring (the tint turns it a darker tone of the same colour). */
export function ensurePlazaTextures(scene: Phaser.Scene) {
  if (!scene.textures.exists(PLAZA_DOOR_SPARK) && scene.textures.exists(FX_SPARK4)) {
    scene.textures.addCanvas(PLAZA_DOOR_SPARK, scene.textures.get(FX_SPARK4).getSourceImage() as HTMLCanvasElement);
  }
  if (scene.textures.exists(PLAZA_MOTE)) return;
  const tex = scene.textures.createCanvas(PLAZA_MOTE, 16, 16);
  if (!tex) return;
  const ctx = tex.getContext();
  const g = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.62, 'rgba(150,150,150,0.9)');
  g.addColorStop(0.82, 'rgba(120,120,120,0.35)');
  g.addColorStop(1, 'rgba(120,120,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 16);
  tex.refresh();
}

interface Live {
  p: Piece;
  img: Phaser.GameObjects.Image;
}

export class PlazaParticles {
  private readonly live: Live[] = [];
  private readonly pool = new Map<string, Phaser.GameObjects.Image[]>();
  private twinkle = true;

  constructor(private readonly scene: Phaser.Scene) {
    ensurePlazaTextures(scene);
  }

  get count(): number {
    return this.live.length;
  }

  setTwinkle(on: boolean) {
    this.twinkle = on;
  }

  add(p: Piece, depth: number) {
    const img = this.take(p.tex).setDepth(depth).setTint(p.tint).setBlendMode(p.add ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL);
    this.live.push({ p, img });
    this.draw(this.live[this.live.length - 1]!);
  }

  update(dtMs: number) {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const l = this.live[i]!;
      l.p.ageMs += dtMs;
      if (l.p.ageMs >= l.p.lifeMs) {
        this.live.splice(i, 1);
        this.give(l.img);
        if (l.p.ringOnEnd) {
          const s = l.p.lifeMs / 1000;
          const at = { x: l.p.x + l.p.vx * s, y: l.p.y + l.p.vy * s + 0.5 * l.p.gravity * s * s };
          this.add(splashRing(at), l.img.depth);
          this.add(splashRing(at, true), l.img.depth);
        }
        continue;
      }
      this.draw(l);
    }
  }

  clear() {
    while (this.live.length) this.give(this.live.pop()!.img);
  }

  destroy() {
    this.clear();
    for (const list of this.pool.values()) for (const img of list) img.destroy();
    this.pool.clear();
  }

  private draw(l: Live) {
    const q = pose(l.p, l.p.ageMs, this.twinkle);
    if (!q) {
      l.img.setVisible(false);
      return;
    }
    const f = l.img.frame;
    l.img
      .setVisible(true)
      .setPosition(q.x, q.y)
      .setAngle(q.angle)
      .setAlpha(q.alpha)
      .setScale(q.width / Math.max(f.width, f.height), q.height / Math.max(f.width, f.height));
  }

  private take(key: string): Phaser.GameObjects.Image {
    const img = this.pool.get(key)?.pop();
    return img ?? this.scene.add.image(0, 0, key);
  }

  private give(img: Phaser.GameObjects.Image) {
    img.setVisible(false);
    const list = this.pool.get(img.texture.key) ?? [];
    list.push(img);
    this.pool.set(img.texture.key, list);
  }
}
