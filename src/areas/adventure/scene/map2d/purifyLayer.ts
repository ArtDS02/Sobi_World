// The veil and the fresh light of purifyLook.ts laid over a layered map, under its dark rim. Phaser only.
import * as Phaser from 'phaser';
import type { AreaMap } from '../../logic/config/content';
import { DEPTH } from '../../logic/map2d/layers';
import type { Pack } from '../../logic/map2d/pack';
import { firstLook, FRESH_COLOR, isPurified, purifyAlphas, revealStepTo, VEIL } from './purifyLook';

export class PurifyLayer {
  private readonly veil: Phaser.GameObjects.Rectangle;
  private readonly fresh: Phaser.GameObjects.Rectangle;
  private k: number | null = null;

  constructor(scene: Phaser.Scene, pack: Pack, private readonly map: AreaMap, private readonly stain: Phaser.GameObjects.Image) {
    const over = (color: number) => scene.add.rectangle(0, 0, pack.width, pack.height, color, 1).setOrigin(0).setDepth(DEPTH.light + 0.5).setAlpha(0);
    this.veil = over(VEIL.color);
    this.fresh = over(FRESH_COLOR).setBlendMode(Phaser.BlendModes.ADD);
  }

  /** `corruption`: the area's now; `waiting`: something covers the world, the change waits to be seen. */
  frame(corruption: number, dtMs: number, still: boolean, waiting: boolean) {
    const purified = isPurified(this.map.corruption, corruption);
    if (this.k === null) this.k = firstLook(this.map.id, purified, still);
    else {
      // Cleansed while on screen it plays here; this only keeps the memory of what was last seen right.
      firstLook(this.map.id, purified, true);
      if (!waiting) this.k = revealStepTo(this.k, purified, dtMs, still);
    }
    const a = purifyAlphas(this.k);
    this.veil.setAlpha(a.veil);
    this.stain.setAlpha(a.stain);
    this.fresh.setAlpha(a.fresh);
  }

  /** 0 corrupted .. 1 cleansed (a script's report). */
  get amount(): number {
    return this.k ?? 0;
  }

  setVisible(on: boolean) {
    this.veil.setVisible(on);
    this.fresh.setVisible(on);
  }

  dispose() {
    this.veil.destroy();
    this.fresh.destroy();
  }
}
