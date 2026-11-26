// The air of a battle (decision 063, fx-polish U7): a few slow things drift over the zone's painting behind the fighters, in the shapes
// of battleAmbientRecipes.ts (leaves and pollen in the forest, snow and wind in the mountains, sparks over dry leaves in the ruins, bubbles
// and spray on the coast) so the field is never a still picture. Two depth bands (far: smaller, slower, fainter), a pool of sprites reused
// as they leave the view, under every unit and effect (depth just above the backdrop). The count follows the effects level (off: none,
// light: about half); reduced motion shows nothing. Driven by the frame delta. Presentation only.
import * as Phaser from 'phaser';
import type { EffectsMode } from '../../../systems/animation/rankAtmosphere';
import { ensureFxTextures } from '../../../ui/world/fxTextures';
import { fxCount, fxRng, fxScale } from '../../../ui/world/fxLevel';
import { outlinedKey } from './battleAmbientTextures';
import { BANDS, RECIPES, type AmbientRecipe, type AmbientStyle } from './battleAmbientRecipes';

export { styleOfBackdrop, type AmbientStyle } from './battleAmbientRecipes';

interface Fleck {
  img: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  amp: number;
  rate: number;
  phase: number;
  spin: number;
  alpha: number;
  pulse: boolean;
}

/** The world rectangle the camera shows. */
export interface AmbientView {
  x: number;
  y: number;
  w: number;
  h: number;
}

const MARGIN = 60;

export class BattleAmbient {
  private flecks: Fleck[] = [];
  private built: string | null = null;
  private time = 0;
  private twinkle = true;
  // Its own seeded generator: the air is decoration and must not draw from anything that is replayed.
  private readonly rng = fxRng(12345);

  /** `effects` reads the player's effects level each frame (absent: full). */
  constructor(
    private readonly scene: Phaser.Scene,
    private readonly effects: () => EffectsMode = () => 'full',
  ) {
    ensureFxTextures(scene);
  }

  private between(r: readonly [number, number]): number {
    return r[0] + (r[1] - r[0]) * this.rng.next();
  }

  private clear() {
    for (const f of this.flecks) f.img.destroy();
    this.flecks = [];
  }

  private add(recipe: AmbientRecipe, band: (typeof BANDS)['far' | 'near'], view: AmbientView) {
    const img = this.scene.add.image(0, 0, recipe.rim ? outlinedKey(this.scene, recipe.tex) : recipe.tex).setDepth(band.depth).setData('fxBand', band === BANDS.far ? 'far' : 'near');
    if (recipe.add) img.setBlendMode(Phaser.BlendModes.ADD);
    img.setTint(recipe.tints[Math.floor(this.rng.next() * recipe.tints.length)]!);
    const alpha = this.between(recipe.alpha) * band.alpha;
    const px = this.between(recipe.size) * band.size;
    img.setScale(px / Math.max(1, img.frame.width, img.frame.height)).setAlpha(alpha);
    const vx = this.between(recipe.vx) * band.speed;
    const vy = this.between(recipe.vy) * band.speed;
    if (recipe.lean) img.setAngle((Math.atan2(vy, vx) * 180) / Math.PI);
    else img.setAngle(this.rng.next() * 360);
    this.flecks.push({
      img,
      x: view.x + this.rng.next() * view.w,
      y: view.y + view.h * (recipe.rows ? recipe.rows[0] + (recipe.rows[1] - recipe.rows[0]) * this.rng.next() : this.rng.next()),
      vx,
      vy,
      amp: this.between(recipe.sway) * band.size,
      rate: 0.6 + this.rng.next() * 1.2,
      phase: this.rng.next() * Math.PI * 2,
      spin: (this.rng.next() - 0.5) * 2 * recipe.spin,
      alpha,
      pulse: !!recipe.pulse,
    });
  }

  private build(style: AmbientStyle, mode: EffectsMode, view: AmbientView) {
    this.clear();
    this.built = `${style}:${mode}`;
    const scale = fxScale(mode, false);
    this.twinkle = scale.twinkle;
    for (const recipe of RECIPES[style]) {
      const n = fxCount(recipe.count, scale);
      const far = Math.round(n * BANDS.far.share);
      for (let i = 0; i < n; i += 1) this.add(recipe, i < far ? BANDS.far : BANDS.near, view);
    }
  }

  /** Drifts the air for `delta` ms over `view`; a null `style`, or reduced motion, shows nothing. */
  update(style: AmbientStyle | null, delta: number, reduce: boolean, view: AmbientView) {
    if (!style || reduce) {
      if (this.flecks.length > 0) this.clear();
      this.built = null;
      return;
    }
    const mode = this.effects();
    if (`${style}:${mode}` !== this.built) this.build(style, mode, view);
    const dt = Math.min(delta, 100) / 1000;
    this.time += dt;
    for (const f of this.flecks) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x > view.x + view.w + MARGIN) f.x = view.x - MARGIN;
      else if (f.x < view.x - MARGIN) f.x = view.x + view.w + MARGIN;
      if (f.y > view.y + view.h + MARGIN) {
        f.y = view.y - MARGIN;
        f.x = view.x + this.rng.next() * view.w;
      } else if (f.y < view.y - MARGIN) {
        f.y = view.y + view.h + MARGIN;
        f.x = view.x + this.rng.next() * view.w;
      }
      f.img.setPosition(f.x + Math.sin(this.time * f.rate + f.phase) * f.amp * 0.5, f.y + Math.cos(this.time * f.rate * 0.7 + f.phase) * f.amp * 0.15);
      if (f.spin !== 0) f.img.angle += f.spin * dt;
      // A slow breath (periods of seconds, never a flash): the fleck moves between 85 % and all of its own alpha.
      if (f.pulse) {
        // A glint on the water: a soft rise and fall about once every 1.5-4 s, each on its own phase (well under 3 a second).
        f.img.setAlpha(this.twinkle ? f.alpha * Math.max(0, Math.sin(this.time * f.rate * 2.2 + f.phase)) ** 3 : f.alpha * 0.4);
      } else f.img.setAlpha(f.alpha * (0.85 + 0.15 * Math.sin(this.time * f.rate * 1.3 + f.phase)));
    }
  }

  destroy() {
    this.clear();
  }
}
