// The farm's use of the environment kit (ui/world/env): where its land begins, which windows are lit from dusk, which plants bend in
// the wind. The admin's season tuning (content/farm/season-fx.json) still scales how much is in the air.
import type * as Phaser from 'phaser';
import { DAY_NIGHT_VIEW } from '../../../../core/config/dayNight';
import { EnvKit } from '../../../../ui/world/env/envKit';
import type { EnvMotion, EnvState } from '../../../../ui/world/env/envState';
import { FARM_VIEW } from '../config/farmView';
import { SEASON_FX_TUNING } from '../config/seasonFx';

/** Lit openings of a building, as shares of its picture (u, v), the reach of their light (share of its width) and strength. */
const LIGHTS: Record<string, readonly { u: number; v: number; r: number; strength: number; kind: 'window' | 'lamp' }[]> = {
  prop_pig_house: [
    { u: 0.68, v: 0.66, r: 1.0, strength: 0.72, kind: 'lamp' },
    { u: 0.3, v: 0.62, r: 0.4, strength: 0.5, kind: 'window' },
  ],
  prop_hay_shed: [{ u: 0.5, v: 0.72, r: 0.95, strength: 0.6, kind: 'lamp' }],
  prop_shop_stall: [
    { u: 0.36, v: 0.52, r: 0.78, strength: 0.62, kind: 'lamp' },
    { u: 0.72, v: 0.52, r: 0.78, strength: 0.62, kind: 'lamp' },
  ],
  prop_order_board: [{ u: 0.5, v: 0.3, r: 1.15, strength: 0.5, kind: 'lamp' }],
};

/** How easily each plant bends. */
const SUPPLE: Record<string, number> = { prop_red_tree: 0.32, prop_bush: 1.1, prop_sunflower: 1, prop_veggie_patch: 0.5 };

export class FarmEnv {
  readonly kit: EnvKit;

  constructor(scene: Phaser.Scene, read: () => EnvState, motion: () => EnvMotion) {
    const { BACKDROP, OVERLAY_DEPTH } = FARM_VIEW;
    const amount = SEASON_FX_TUNING.enabled ? SEASON_FX_TUNING.density : 0;
    this.kit = new EnvKit(scene, {
      read,
      motion,
      ground: { top: BACKDROP.grass.top, bottom: 900 },
      groundDepth: DAY_NIGHT_VIEW.backdropDepth + 1,
      litterDepth: OVERLAY_DEPTH - 3,
      moon: { x: DAY_NIGHT_VIEW.moon.x, y: DAY_NIGHT_VIEW.moon.y + 14, r: DAY_NIGHT_VIEW.moon.r },
      ownSky: true,
      rainbow: { x: 640, y: 560, r: 520 },
      tunePieces: (p) => ({ ...p, litter: Math.min(1, p.litter * amount), fireflies: Math.min(1, p.fireflies * amount), shafts: p.shafts * Math.min(1, amount) }),
    });
  }

  /** A placement drawn on the farm (after it is sized): its lamps and its sway. */
  dress(id: string, img: Phaser.GameObjects.Image) {
    const left = img.x - img.displayWidth * img.originX;
    const top = img.y - img.displayHeight * img.originY;
    for (const l of LIGHTS[id] ?? []) {
      this.kit.lamp({ x: left + img.displayWidth * l.u, y: top + img.displayHeight * l.v, r: img.displayWidth * l.r, strength: l.strength, kind: l.kind, color: DAY_NIGHT_VIEW.glow.color });
    }
    const supple = SUPPLE[id];
    if (supple) this.kit.sway(img, supple);
  }

  update(deltaMs: number) {
    this.kit.update(deltaMs);
  }

  destroy() {
    this.kit.destroy();
  }
}
