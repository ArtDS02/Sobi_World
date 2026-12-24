// The pipeline of fxGlsl.ts. Each quad is an ordinary image carrying its own numbers (`fx`); they are set as uniforms just
// before it is batched (a map has a handful of these, so one draw call each costs nothing).
import * as Phaser from 'phaser';
import type { Rgb } from '../../logic/map2d/fxPresets';
import type { Spot4 } from '../../logic/map2d/fxSpots';
import { FX_FRAG } from './fxGlsl';

export const FX_PIPELINE = 'M2dFx';
export const FX_MODE = { portalOn: 0, portalOff: 1, curtain: 2, veil: 3, pool: 4, emblem: 5, ring: 6, shrine: 7 } as const;

export interface FxData {
  mode: number;
  spot: Spot4;
  fall?: Spot4;
  colorA: Rgb;
  colorB: Rgb;
  element: number;
  /** The quad reaches this share of the picture past each side (0: exactly the picture). */
  pad?: number;
  /** Where the object meets the ground, a share of the picture's height. */
  foot?: number;
  strength?: number;
  /** 1 (or absent): all of it; 0: nothing. */
  shown?: number;
  /** Seconds. */
  time: number;
}

export type FxImage = Phaser.GameObjects.Image & { fx: FxData };

class FxPipeline extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  constructor(game: Phaser.Game) {
    super({ game, fragShader: FX_FRAG } as unknown as Phaser.Types.Renderer.WebGL.WebGLPipelineConfig);
  }

  override onBind(gameObject?: Phaser.GameObjects.GameObject) {
    super.onBind(gameObject);
    const fx = (gameObject as FxImage | undefined)?.fx;
    if (!fx) return;
    this.flush();
    const image = gameObject as FxImage;
    const wide = 1 + 2 * (fx.pad ?? 0);
    this.set2f('uSize', image.displayWidth / wide, image.displayHeight / wide);
    this.set1f('uPad', fx.pad ?? 0);
    this.set1f('uFoot', fx.foot ?? 1);
    this.set1f('uStrength', fx.strength ?? 1);
    this.set1f('uShown', fx.shown ?? 1);
    this.set4f('uSpot', fx.spot.cx, fx.spot.cy, fx.spot.rx, fx.spot.ry);
    const fall = fx.fall ?? fx.spot;
    this.set4f('uFall', fall.cx, fall.cy, fall.rx, fall.ry);
    this.set3f('uColorA', fx.colorA[0] / 255, fx.colorA[1] / 255, fx.colorA[2] / 255);
    this.set3f('uColorB', fx.colorB[0] / 255, fx.colorB[1] / 255, fx.colorB[2] / 255);
    this.set1f('uMode', fx.mode);
    this.set1f('uElement', fx.element);
    this.set1f('uTime', fx.time);
  }
}

/** An effect quad over the picture `key`, or null when the game does not draw with WebGL. */
export function fxImage(scene: Phaser.Scene, key: string, fx: FxData): FxImage | null {
  const renderer = scene.game.renderer;
  if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return null;
  if (!renderer.pipelines.get(FX_PIPELINE)) renderer.pipelines.add(FX_PIPELINE, new FxPipeline(scene.game));
  const image = scene.add.image(0, 0, key).setOrigin(0).setPipeline(FX_PIPELINE) as FxImage;
  image.fx = fx;
  return image;
}
