// Snow lying on the upper edges of a standing thing (a building, a bed's frame): a pixel with nothing painted a little above it is a top
// edge, and it turns white. One pipeline, any picture; an Image goes back to the ordinary pipeline when there is no snow.
import * as Phaser from 'phaser';
import { NOISE, PRECISION } from './env/glslNoise';

const PIPELINE = 'SnowCap';

const FRAG = `#define SHADER_NAME SNOW_CAP_FS
${PRECISION}
uniform sampler2D uMainSampler;
uniform vec2 uSize;
uniform float uSnow;
varying vec2 outTexCoord;
varying vec4 outTint;
${NOISE}
float solid(vec2 px) { return px.y < 0.0 ? 0.0 : texture2D(uMainSampler, px / uSize).a; }
void main() {
  vec4 c = texture2D(uMainSampler, outTexCoord);
  vec2 px = outTexCoord * uSize;
  float thick = uSnow * (3.5 + 4.5 * noise(vec2(px.x / 9.0, 2.0)));
  float open = 1.0 - (solid(px - vec2(0.0, thick)) * 0.6 + solid(px - vec2(0.0, thick * 0.6)) * 0.4);
  float lum = c.a > 0.01 ? dot(c.rgb / c.a, vec3(0.299, 0.587, 0.114)) : 0.0;
  // A little also settles on bright, upward faces.
  float dust = smoothstep(0.55, 0.9, lum) * smoothstep(0.5, 0.75, noise(px / 8.0)) * 0.35 * uSnow;
  float s = clamp(smoothstep(0.35, 0.75, open) + dust, 0.0, 1.0) * step(0.01, uSnow);
  vec3 snow = mix(vec3(0.82, 0.89, 0.98), vec3(1.0), smoothstep(0.4, 0.95, open));
  vec3 rgb = c.rgb * outTint.bgr;
  gl_FragColor = vec4(mix(rgb, snow * c.a, s), c.a) * outTint.a;
}
`;

type Capped = Phaser.GameObjects.Image & { snowCap?: number };

class SnowCapPipeline extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  constructor(game: Phaser.Game) {
    super({ game, fragShader: FRAG } as unknown as Phaser.Types.Renderer.WebGL.WebGLPipelineConfig);
  }

  override onBind(gameObject?: Phaser.GameObjects.GameObject) {
    super.onBind(gameObject);
    const img = gameObject as Capped | undefined;
    if (!img?.frame) return;
    this.flush();
    this.set2f('uSize', img.frame.source.width, img.frame.source.height);
    this.set1f('uSnow', img.snowCap ?? 0);
  }
}

/** `amount` 0..1 of snow on the picture's top edges (0 = the plain picture again). */
export function setSnowCap(img: Phaser.GameObjects.Image, amount: number) {
  const renderer = img.scene?.game.renderer;
  if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return;
  const capped = img as Capped;
  const on = amount > 0.01;
  if (on && !renderer.pipelines.has(PIPELINE)) renderer.pipelines.add(PIPELINE, new SnowCapPipeline(img.scene.game));
  if (on !== (capped.snowCap ?? 0) > 0) {
    if (on) img.setPipeline(PIPELINE);
    else img.resetPipeline();
  }
  capped.snowCap = on ? amount : 0;
}
