// The Phaser side of the water shaders: a picture that covers the backdrop's rect, drawn by a pipeline that copies the picture's own
// numbers into the shader. One bag of numbers is shared by the three layers. WebGL only.
import * as Phaser from 'phaser';
import { WATER_BACK_FRAG } from './waterBackGlsl';
import { WATER_FRONT_FRAG, WATER_LIGHT_FRAG } from './waterFrontGlsl';

export type WaterNumbers = Record<string, number | number[] | Float32Array>;
export type WaterLayer = 'back' | 'front' | 'light';
export type WaterQuad = Phaser.GameObjects.Image & { water?: WaterNumbers };

const NAMES: Record<WaterLayer, string> = { back: 'AqWaterBack', front: 'AqWaterFront', light: 'AqWaterLight' };
const FRAGS: Record<WaterLayer, string> = { back: WATER_BACK_FRAG, front: WATER_FRONT_FRAG, light: WATER_LIGHT_FRAG };

class WaterPipeline extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  constructor(game: Phaser.Game, fragShader: string) {
    super({ game, fragShader } as unknown as Phaser.Types.Renderer.WebGL.WebGLPipelineConfig);
  }

  override onBind(gameObject?: Phaser.GameObjects.GameObject) {
    super.onBind(gameObject);
    const numbers = (gameObject as WaterQuad | undefined)?.water;
    if (!numbers) return;
    this.flush();
    for (const [name, v] of Object.entries(numbers)) {
      if (typeof v === 'number') this.set1f(name, v);
      else if (v.length === 3) this.set3f(name, v[0]!, v[1]!, v[2]!);
      else if (v.length === 4) this.set4f(name, v[0]!, v[1]!, v[2]!, v[3]!);
      else this.set4fv(name, v as number[]);
    }
  }
}

/** Gives an image to a water layer; false without WebGL (the picture then shows as painted). */
export function wearWater(scene: Phaser.Scene, img: Phaser.GameObjects.Image, layer: WaterLayer, numbers: WaterNumbers): boolean {
  const renderer = scene.game.renderer;
  if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return false;
  const name = NAMES[layer];
  if (!renderer.pipelines.has(name)) renderer.pipelines.add(name, new WaterPipeline(scene.game, FRAGS[layer]));
  img.setPipeline(name);
  (img as WaterQuad).water = numbers;
  if (layer === 'light') img.setBlendMode(lightBlend(renderer));
  return true;
}

let light: { renderer: Phaser.Renderer.WebGL.WebGLRenderer; mode: number } | null = null;

/** What is behind, times (1 + this layer): light falling on things, never a sheet over them. */
function lightBlend(renderer: Phaser.Renderer.WebGL.WebGLRenderer): number {
  const { gl } = renderer;
  if (light?.renderer !== renderer) light = { renderer, mode: renderer.addBlendMode([gl.DST_COLOR, gl.ONE], gl.FUNC_ADD) };
  return light.mode;
}
