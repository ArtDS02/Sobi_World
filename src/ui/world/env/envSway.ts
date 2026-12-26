// Plants bending in the wind: the quad of an ordinary Image is sheared from its foot (the top slides, the foot stays), and its leaves
// tremble a little inside the picture. Batched with everything else drawn by this pipeline, so a whole garden is one draw call.
import * as Phaser from 'phaser';
import { NOISE, PRECISION } from './glslNoise';

const PIPELINE = 'EnvSway';

/** An Image the kit bends: how far its top is pushed now, as a share of its height. */
export type Swaying = Phaser.GameObjects.Image & { envLean?: number };

const FRAG = `#define SHADER_NAME ENV_SWAY_FS
${PRECISION}
uniform sampler2D uMainSampler[%count%];
uniform float uTime;
uniform float uRustle;
varying vec2 outTexCoord;
varying float outTexId;
varying float outTintEffect;
varying vec4 outTint;
${NOISE}
void main() {
  // The crown trembles, the trunk does not (v = 1 is the foot).
  float free = clamp(1.0 - outTexCoord.y * 1.25, 0.0, 1.0);
  vec2 uv = outTexCoord + (vec2(noise(outTexCoord * 9.0 + vec2(uTime * 0.9, 0.0)), noise(outTexCoord * 9.0 + vec2(7.0, uTime * 1.1))) - 0.5) * uRustle * free;
  vec4 texture = vec4(0.0);
  {
    // Phaser writes the lookups for "outTexCoord": here that name is the trembling place.
    vec2 outTexCoord = clamp(uv, vec2(0.0), vec2(1.0));
    %forloop%
  }
  vec4 texel = vec4(outTint.bgr * outTint.a, outTint.a);
  vec4 color = texture * texel;
  if (outTintEffect == 1.0) color.rgb = mix(texture.rgb, outTint.bgr * outTint.a, texture.a);
  else if (outTintEffect == 2.0) color = texel;
  gl_FragColor = color;
}
`;

type BatchQuad = Phaser.Renderer.WebGL.Pipelines.MultiPipeline['batchQuad'];

class SwayPipeline extends Phaser.Renderer.WebGL.Pipelines.MultiPipeline {
  time = 0;
  wind = 0;

  constructor(game: Phaser.Game) {
    super({ game, fragShader: FRAG } as unknown as Phaser.Types.Renderer.WebGL.WebGLPipelineConfig);
  }

  override onBind(gameObject?: Phaser.GameObjects.GameObject) {
    super.onBind(gameObject);
    this.set1f('uTime', this.time);
    this.set1f('uRustle', 0.004 + 0.011 * this.wind);
  }

  // Corners come as top left, bottom left, bottom right, top right.
  override batchQuad(...a: Parameters<BatchQuad>): boolean {
    const lean = (a[0] as Swaying | null)?.envLean ?? 0;
    if (lean !== 0) {
      // Along the picture's own width would skew a tilted plant wrongly: the wind pushes across the screen.
      const push = lean * Math.hypot(a[1] - a[3], a[2] - a[4]);
      const drop = Math.abs(push) * 0.12;
      a[1] += push;
      a[7] += push;
      a[2] += drop;
      a[8] += drop;
    }
    return super.batchQuad(...a);
  }
}

/** Gives an Image to the pipeline; false without WebGL (it then stands still). */
export function makeSwaying(scene: Phaser.Scene, img: Phaser.GameObjects.Image): boolean {
  const renderer = scene.game.renderer;
  if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return false;
  if (!renderer.pipelines.has(PIPELINE)) renderer.pipelines.add(PIPELINE, new SwayPipeline(scene.game));
  img.setPipeline(PIPELINE);
  return true;
}

/** The clock and the wind of every swaying picture of the scene being drawn. */
export function setSway(scene: Phaser.Scene, time: number, wind: number) {
  const renderer = scene.game.renderer;
  if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer) || !renderer.pipelines.has(PIPELINE)) return;
  const p = renderer.pipelines.get(PIPELINE) as SwayPipeline;
  p.time = time;
  p.wind = wind;
}
