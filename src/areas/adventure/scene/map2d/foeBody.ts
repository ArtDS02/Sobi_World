// A creature's shadow and breath on the layered 2D map (logic/map2d/fxMotion.ts). The shadow is drawn with multiply: a baked
// one is the pack's picture, any other creature gets a soft oval in the zone's shadow colour. Feet stay where they are.
import * as Phaser from 'phaser';
import type { Pack } from '../../logic/map2d/pack';
import { FX_KEYS } from './fxTextures';
import { packImage } from './packImage';
import { tintOf } from './sprites';

const SHADOW_TINT = [112, 98, 132] as const;

export interface FoeShadow {
  img: Phaser.GameObjects.Image;
  /** Where its middle lies from the group's feet, and its size at rest. */
  dx: number;
  dy: number;
  w: number;
  h: number;
}

/** The pack's own shadow of a baked creature: (sx, sy) its corner, (px, py) the creature's feet in the pack. */
export function bakedShadow(scene: Phaser.Scene, key: string, sx: number, sy: number, px: number, py: number): FoeShadow {
  const img = packImage(scene, sx, sy, key).setBlendMode(Phaser.BlendModes.MULTIPLY);
  const [w, h] = [img.width, img.height];
  img.setOrigin(0.5);
  return { img, dx: sx + w / 2 - px, dy: sy + 6 + h / 2 - py, w, h };
}

/** `wide`: the creature's drawn width, px. */
export function softShadow(scene: Phaser.Scene, pack: Pack, wide: number, corrupt: boolean): FoeShadow {
  const img = scene.add.image(0, 0, FX_KEYS.soft).setBlendMode(Phaser.BlendModes.MULTIPLY)
    .setTint(tintOf(corrupt ? [120, 60, 150] : (pack.shadowTint ?? SHADOW_TINT))).setAlpha(0.95);
  return { img, dx: 0, dy: 3, w: wide * 1.08, h: wide * 0.34 };
}

export function placeShadow(s: FoeShadow, x: number, y: number, k: number) {
  s.img.setPosition(x + s.dx, y + s.dy).setDisplaySize(s.w * k, s.h * k);
}
