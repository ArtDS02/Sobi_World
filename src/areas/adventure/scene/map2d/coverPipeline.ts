// How a piece that hides the party turns see-through: only round the bodies it hides, with a soft rim, so the rest of it stays
// solid (a whole statue or railing drawn at 42 % leaves its ghost and its long lines across the party). The piece's own alpha
// (logic/map2d/layers.ts fadeStep) still says how far along it is: solid at 1, at its see-through value the middle of the
// opening is nearly clear (only what lies right on a body goes, so it can go further than a whole piece could).
import * as Phaser from 'phaser';
import type { Body } from '../../logic/map2d/layers';

const COVER_PIPELINE = 'M2dCover';
const BODIES = 6;

export const COVER_FRAG = `#define SHADER_NAME M2D_COVER_FS
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uMainSampler;
uniform vec4 uBox;
uniform float uSee;
uniform float uBase;
uniform vec4 uBody[${BODIES}];
varying vec2 outTexCoord;
void main() {
  vec2 at = uBox.xy + outTexCoord * uBox.zw;
  float open = 0.0;
  for (int i = 0; i < ${BODIES}; i++) {
    vec4 b = uBody[i];
    if (b.w <= 0.0) continue;
    vec2 q = (at - vec2(b.x, b.y - b.z * 0.48)) / (b.z * vec2(0.78, 0.92));
    open = max(open, (1.0 - smoothstep(0.55, 1.0, length(q))) * b.w);
  }
  gl_FragColor = texture2D(uMainSampler, outTexCoord) * mix(1.0, clamp((uSee - 0.42) / 0.58, 0.14, 1.0), open) * uBase;
}
`;

/** What the pipeline reads of a piece: its box and foot on the map, and the bodies of the party this frame (shared, not copied). */
export interface Cover {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Bodies above this line (their feet) stand behind the piece; Infinity: it hangs over everyone. */
  foot: number;
  bodies: readonly Body[];
  /** How far along the opening is (1 = solid); the image's own alpha when absent, and then `base` is 1. */
  see?: number;
  /** How solid the whole picture is besides (a used spring is paler). */
  base?: number;
}

type CoverImage = Phaser.GameObjects.Image & { cover?: Cover };

/** Px of the foot line over which a body goes from in front (untouched) to behind. */
const LINE = 14;

class CoverPipeline extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  private readonly data = new Float32Array(4 * BODIES);

  constructor(game: Phaser.Game) {
    super({ game, fragShader: COVER_FRAG } as unknown as Phaser.Types.Renderer.WebGL.WebGLPipelineConfig);
  }

  override onBind(gameObject?: Phaser.GameObjects.GameObject) {
    super.onBind(gameObject);
    const image = gameObject as CoverImage | undefined;
    const cover = image?.cover;
    if (!image || !cover) return;
    this.flush();
    this.data.fill(0);
    for (let i = 0; i < Math.min(BODIES, cover.bodies.length); i += 1) {
      const b = cover.bodies[i]!;
      this.data.set([b.x, b.y, b.tall, Math.min(1, Math.max(0, (cover.foot - b.y) / LINE))], 4 * i);
    }
    this.set4f('uBox', cover.x, cover.y, cover.w, cover.h);
    this.set1f('uSee', cover.see ?? image.alpha);
    this.set1f('uBase', cover.base ?? 1);
    this.set4fv('uBody', this.data);
  }
}

/** Draws `image` through the soft opening while it is see-through (`cover`), or as an ordinary picture again (null). */
export function setCover(image: Phaser.GameObjects.Image, cover: Cover | null) {
  const target = image as CoverImage;
  if ((target.cover !== undefined) === (cover !== null)) return;
  if (!cover) {
    target.cover = undefined;
    image.resetPipeline();
    return;
  }
  const renderer = image.scene.game.renderer;
  if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return;
  if (!renderer.pipelines.get(COVER_PIPELINE)) renderer.pipelines.add(COVER_PIPELINE, new CoverPipeline(image.scene.game));
  target.cover = cover;
  image.setPipeline(COVER_PIPELINE);
}
