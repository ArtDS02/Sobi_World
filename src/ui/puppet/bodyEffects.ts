import * as Phaser from 'phaser';

interface BodyLook {
  bright?: number;
  gray?: number;
  glow?: number | null;
  glowAlpha?: number;
}

/** Lazily attaches WebGL effects to either creature renderer. */
export class BodyEffects {
  private matrix: Phaser.FX.ColorMatrix | null = null;
  private glowFx: Phaser.FX.Glow | null = null;

  constructor(private readonly container: Phaser.GameObjects.Container) {}

  get fx(): Phaser.GameObjects.Components.FX | null {
    if (this.container.scene.game.renderer.type !== Phaser.WEBGL) return null;
    return (this.container as unknown as { postFX?: Phaser.GameObjects.Components.FX }).postFX ?? null;
  }

  apply(look: BodyLook) {
    const fx = this.fx;
    if (!fx) return;
    const bright = look.bright ?? 1;
    const gray = look.gray ?? 0;
    const wantMatrix = bright > 1.01 || gray > 0.01;
    if (wantMatrix && !this.matrix) this.matrix = fx.addColorMatrix();
    if (!wantMatrix && this.matrix) {
      fx.remove(this.matrix as unknown as Phaser.FX.Controller);
      this.matrix = null;
    }
    if (this.matrix) {
      this.matrix.reset();
      if (gray > 0.01) this.matrix.grayscale(gray, true);
      if (bright > 1.01) this.matrix.brightness(bright, true);
    }
    const wantGlow = look.glow !== null && look.glow !== undefined && (look.glowAlpha ?? 0.6) > 0.01;
    if (wantGlow && !this.glowFx) this.glowFx = fx.addGlow(0xffffff, 0, 0, false, 0.1, 10);
    if (!wantGlow && this.glowFx) {
      fx.remove(this.glowFx as unknown as Phaser.FX.Controller);
      this.glowFx = null;
    }
    if (this.glowFx) {
      this.glowFx.color = look.glow!;
      this.glowFx.outerStrength = 4 * (look.glowAlpha ?? 0.6);
    }
  }
}
