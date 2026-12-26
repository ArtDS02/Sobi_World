// The painted sea comes alive (update 1.1): the backdrop's own water is drawn once more with a slow swell in it, moving light and
// foam that breathes along the sand. Boat, jetty, coral and beach stay still: only pixels that are sea, seen from sea, move.
import * as Phaser from 'phaser';
import { NOISE, PRECISION } from '../../../ui/world/env/glslNoise';

const PIPELINE = 'PlazaSea';
/** The part of the sheet that holds the sea (design px). */
const AREA = { x: -140, y: 540, width: 1040, height: 420 };

const FRAG = `#define SHADER_NAME PLAZA_SEA_FS
${PRECISION}
uniform sampler2D uMainSampler;
uniform vec4 uArt;      // the sheet's rect in world px
uniform float uTime;
uniform float uGlint;
varying vec2 outTexCoord;
${NOISE}
float sea(vec3 c) { return smoothstep(0.26, 0.4, c.b - c.r) * smoothstep(-0.06, 0.06, c.g - c.r - 0.12); }
vec3 at(vec2 w) { return texture2D(uMainSampler, (w - uArt.xy) / uArt.zw).rgb; }
void main() {
  vec2 w = uArt.xy + outTexCoord * uArt.zw;
  vec3 still = at(w);
  float here = sea(still);
  // Foam lies between water and sand: it counts as sea when water is close by on its open side.
  float near = max(sea(at(w + vec2(-13.0, 9.0))), sea(at(w + vec2(-7.0, 15.0))));
  float wet = max(here, near * smoothstep(0.8, 0.92, min(still.r, min(still.g, still.b))));
  if (wet < 0.02) discard;
  float t = uTime;
  vec2 swell = vec2(sin(w.y * 0.055 + t * 0.9 + noise(w / 90.0) * 5.0), sin(w.x * 0.04 - t * 0.75 + noise(w / 70.0 + 4.0) * 5.0) * 0.7);
  vec2 lap = normalize(vec2(1.0, -0.75)) * sin(t * 0.8 + noise(w / 160.0) * 4.0) * 3.0 * near;
  vec2 from = w + swell * 2.6 - lap;
  vec3 c = at(from);
  // A pixel that would come from the boat or the beach keeps its own colour.
  float ok = max(sea(c), near * smoothstep(0.8, 0.92, min(c.r, min(c.g, c.b))));
  c = mix(still, c, ok);
  // Light webs of the shallow water and a few sparkles on the swell.
  vec2 q = vec2(w.x, w.y * 1.7) / 46.0;
  float a = noise(q + vec2(t * 0.16, t * 0.09));
  float b = noise(q * 1.35 - vec2(t * 0.13, -t * 0.11) + 7.0);
  float web = smoothstep(0.1, 0.0, abs(a - b)) * smoothstep(0.25, 0.6, noise(q * 0.4 + 3.0));
  c += vec3(0.5, 0.72, 0.7) * web * 0.2 * here;
  vec2 id = floor(w / 26.0);
  vec2 r = hash2(id + 5.0);
  vec2 v = fract(w / 26.0) - 0.5 - (r - 0.5) * 0.5;
  float beat = pow(max(0.0, sin(t * (0.6 + r.x * 0.7) + r.y * 40.0)), 14.0) * step(r.x, 0.42);
  float star = smoothstep(0.17, 0.0, abs(v.x)) * smoothstep(0.035, 0.0, abs(v.y)) + smoothstep(0.035, 0.0, abs(v.x)) * smoothstep(0.17, 0.0, abs(v.y));
  c += vec3(1.0) * star * beat * uGlint * here * 0.8;
  gl_FragColor = vec4(c, 1.0) * wet;
}
`;

type Quad = Phaser.GameObjects.Image & { plazaSea?: { art: [number, number, number, number]; time: number; glint: number } };

class SeaPipeline extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  constructor(game: Phaser.Game) {
    super({ game, fragShader: FRAG } as unknown as Phaser.Types.Renderer.WebGL.WebGLPipelineConfig);
  }

  override onBind(gameObject?: Phaser.GameObjects.GameObject) {
    super.onBind(gameObject);
    const n = (gameObject as Quad | undefined)?.plazaSea;
    if (!n) return;
    this.flush();
    this.set4f('uArt', ...n.art);
    this.set1f('uTime', n.time);
    this.set1f('uGlint', n.glint);
  }
}

export class PlazaSea {
  private image: Quad | null = null;
  private time = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly art: { x: number; y: number; width: number; height: number }, private readonly depth: number) {}

  /** The sheet drawn now (it changes with the season). */
  setSheet(key: string) {
    const renderer = this.scene.game.renderer;
    if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return;
    if (!renderer.pipelines.has(PIPELINE)) renderer.pipelines.add(PIPELINE, new SeaPipeline(this.scene.game));
    const texture = this.scene.textures.get(key);
    const { x, y, width, height } = this.art;
    const k = texture.getSourceImage().width / width;
    if (!texture.has('sea')) texture.add('sea', 0, (AREA.x - x) * k, (AREA.y - y) * k, AREA.width * k, AREA.height * k);
    this.image?.destroy();
    this.image = this.scene.add.image(AREA.x, AREA.y, key, 'sea').setOrigin(0).setDisplaySize(AREA.width, AREA.height).setDepth(this.depth).setPipeline(PIPELINE);
    this.image.plazaSea = { art: [x, y, width, height], time: this.time, glint: 1 };
  }

  /** `glint` 0..1: the sparkles; the swell stands still when `dtMs` is 0. */
  update(dtMs: number, glint: number) {
    this.time += Math.min(dtMs, 100) / 1000;
    if (this.image?.plazaSea) Object.assign(this.image.plazaSea, { time: this.time, glint });
  }

  destroy() {
    this.image?.destroy();
  }
}
