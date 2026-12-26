// The farm's sky of the hour (DN), under the backdrop: a gradient (or painted sky art) and the strength of the soft shadows. The light
// over the land, the lamps, the stars and the moon belong to the environment kit (ui/world/env, FarmEnv.ts). Draws only; the phase comes from
// DayNightDirector. No per-frame work: a look is applied once, or per frame only while it tweens.
import * as Phaser from 'phaser';
import { DAY_NIGHT_VIEW, SKY_ART, type PhaseLook } from '../../../../core/config/dayNight';
import type { DayBlend } from '../../../../core/engine/dayNight';
import { mixLook, sameLook } from '../../../../core/engine/dayNight';
import { SKY_BOTTOM_Y } from '../view/backdropPaint';
import type { WorldRect } from '../view/farmCamera';
import { paintSkyGradient } from '../view/skyPaint';
import { textureKey } from '../view/textureKeys';

const SKY_KEY = 'dn_sky';
/** Registry key read by FeetShadow (pig shadows follow the light too). */
export const SHADOW_LIGHT_KEY = 'dn_shadow';

interface Shadow {
  setAlpha(alpha: number): unknown;
}

export class DayNightLayer {
  private sky: Phaser.GameObjects.Image | null = null;
  private readonly art: Phaser.GameObjects.Image[] = [];
  private readonly shadows: Shadow[] = [];
  private rect: WorldRect | null = null;
  private look: PhaseLook | null = null;
  /** The look being shown or tweened to. */
  private target: PhaseLook | null = null;
  private tween: Phaser.Tweens.Tween | null = null;

  constructor(private readonly scene: Phaser.Scene) {}

  /** The painted view rect changed (resize): resize the sky. */
  setView(rect: WorldRect) {
    this.rect = rect;
    for (const img of this.art)
      img.setPosition(rect.x, rect.y).setDisplaySize(rect.width, SKY_BOTTOM_Y - rect.y);
    this.sky?.destroy();
    this.sky = null;
    if (this.scene.textures.exists(SKY_KEY)) this.scene.textures.remove(SKY_KEY);
    if (this.look) this.paint(this.look);
  }

  /** A static soft shadow whose strength follows the light. */
  addShadow(shadow: Shadow) {
    this.shadows.push(shadow);
    if (this.look) shadow.setAlpha(Math.min(1, this.look.shadow));
  }

  /** Painted sky art for the blended phases, when the manifest has it (SKY_ART, empty today). */
  setSkyArt(blend: DayBlend) {
    for (const img of this.art) img.destroy();
    this.art.length = 0;
    const rect = this.rect;
    if (!rect) return;
    const add = (id: string | undefined, alpha: number) => {
      if (!id || alpha <= 0 || !this.scene.textures.exists(textureKey(id))) return;
      const img = this.scene.add
        .image(rect.x, rect.y, textureKey(id))
        .setOrigin(0)
        .setDisplaySize(rect.width, SKY_BOTTOM_Y - rect.y)
        .setDepth(DAY_NIGHT_VIEW.skyDepth + 1)
        .setAlpha(alpha);
      this.art.push(img);
    };
    add(SKY_ART[blend.from], 1 - blend.t);
    add(SKY_ART[blend.to], blend.t);
  }

  /** Shows `look`, tweened over `ms` from the one on screen (instant when ms = 0 or first). */
  show(look: PhaseLook, ms: number) {
    if (this.target && sameLook(this.target, look)) return;
    this.target = look;
    const from = this.look;
    this.tween?.remove();
    this.tween = null;
    if (!from || ms <= 0) {
      this.paint(look);
      return;
    }
    const counter = { t: 0 };
    this.tween = this.scene.tweens.add({
      targets: counter,
      t: 1,
      duration: ms,
      ease: 'Sine.easeInOut',
      onUpdate: () => this.paint(mixLook(from, look, counter.t)),
      onComplete: () => {
        this.tween = null;
        this.paint(look);
      },
    });
  }

  private paint(look: PhaseLook) {
    this.look = look;
    this.paintSky(look);
    const shadow = Math.min(1, look.shadow);
    for (const s of this.shadows) s.setAlpha(shadow);
    this.scene.registry.set(SHADOW_LIGHT_KEY, shadow);
  }

  /** The gradient lives in a 1 px wide texture stretched over the sky band (cheap to repaint). */
  private paintSky(look: PhaseLook) {
    const rect = this.rect;
    if (!rect) return;
    const height = Math.max(1, Math.ceil(SKY_BOTTOM_Y - rect.y));
    let tex = this.scene.textures.exists(SKY_KEY)
      ? (this.scene.textures.get(SKY_KEY) as Phaser.Textures.CanvasTexture)
      : null;
    if (!tex) {
      tex = this.scene.textures.createCanvas(SKY_KEY, 1, height);
      if (!tex) return;
      this.sky = this.scene.add
        .image(rect.x, rect.y, SKY_KEY)
        .setOrigin(0)
        .setDisplaySize(rect.width, height)
        .setDepth(DAY_NIGHT_VIEW.skyDepth);
    }
    const ctx = tex.getContext();
    ctx.setTransform(1, 0, 0, 1, 0, -rect.y);
    paintSkyGradient(ctx, 0, rect.y, 1, look);
    tex.refresh();
  }

  destroy() {
    this.tween?.remove();
    if (this.scene.textures.exists(SKY_KEY)) this.scene.textures.remove(SKY_KEY);
  }
}
