// The Phaser side of the air pass (airGlsl.ts): a post pipeline on the scene's camera. It only copies numbers into the shader; what
// they are comes from the kit (envKit.ts). WebGL only: on the canvas renderer the scene is drawn as painted.
import * as Phaser from 'phaser';
import { AIR_FRAG, MAX_LAMPS, MAX_PLATES } from './airGlsl';
import type { Rgb } from './envRules';

export const ENV_POST = 'EnvAir';

type Four = [number, number, number, number];

/** Everything the pass reads, in world px and 0..1 amounts. */
export interface AirNumbers {
  view: Four;
  ground: [number, number, number];
  time: number;
  drift: number;
  wind: number;
  sky: Rgb;
  land: Rgb;
  shade: Rgb;
  /** saturation, contrast, lamps, stars */
  tone: Four;
  /** rain, snow, fog, shafts */
  fall: Four;
  /** cloud shade, fireflies, moon, lightning */
  more: Four;
  moon: [number, number, number];
  lamps: Float32Array;
  lampTints: Float32Array;
  lampCount: number;
  /** Counters and name tags the light leaves alone: centre and half size. */
  plates: Float32Array;
  plateCount: number;
  /** 0..1: the scene paints its own night sky. */
  ownSky: number;
  /** World y the fireflies stay above. */
  flyFloor: number;
}

export const airNumbers = (): AirNumbers => ({
  view: [0, 0, 1, 1], ground: [0, 1, 1e6], time: 0, drift: 0, wind: 0,
  sky: [1, 1, 1], land: [1, 1, 1], shade: [0, 0, 0],
  tone: [1, 0, 0, 0], fall: [0, 0, 0, 0], more: [0, 0, 0, 0], moon: [0, 0, 0],
  lamps: new Float32Array(MAX_LAMPS * 4), lampTints: new Float32Array(MAX_LAMPS * 4), lampCount: 0, plates: new Float32Array(MAX_PLATES * 4), plateCount: 0, ownSky: 0, flyFloor: 1e6,
});

export class EnvPost extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline {
  numbers: AirNumbers = airNumbers();

  constructor(game: Phaser.Game) {
    super({ game, name: ENV_POST, renderTarget: true, fragShader: AIR_FRAG } as unknown as Phaser.Types.Renderer.WebGL.WebGLPipelineConfig);
  }

  override onPreRender() {
    const n = this.numbers;
    this.set4f('uView', ...n.view);
    this.set3f('uGround', ...n.ground);
    this.set1f('uTime', n.time);
    this.set1f('uDrift', n.drift);
    this.set1f('uWind', n.wind);
    this.set3f('uSkyTint', ...n.sky);
    this.set3f('uGroundTint', ...n.land);
    this.set3f('uShade', ...n.shade);
    this.set4f('uTone', ...n.tone);
    this.set4f('uFall', ...n.fall);
    this.set4f('uMore', ...n.more);
    this.set3f('uMoon', ...n.moon);
    this.set1f('uLampCount', n.lampCount);
    this.set1f('uFlyFloor', n.flyFloor);
    this.set1f('uOwnSky', n.ownSky);
    this.set1f('uPlateCount', n.plateCount);
    this.set4fv('uPlates', n.plates as unknown as number[]);
    this.set4fv('uLamps', n.lamps as unknown as number[]);
    this.set4fv('uLampTints', n.lampTints as unknown as number[]);
  }

  /** The pass of this scene's camera, or null without WebGL. */
  static on(scene: Phaser.Scene): EnvPost | null {
    const renderer = scene.game.renderer;
    if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return null;
    if (!renderer.pipelines.postPipelineClasses.has(ENV_POST)) renderer.pipelines.addPostPipeline(ENV_POST, EnvPost);
    const camera = scene.cameras.main;
    camera.setPostPipeline(ENV_POST);
    const found = camera.getPostPipeline(ENV_POST);
    return (Array.isArray(found) ? found[found.length - 1] : found) as EnvPost;
  }
}
