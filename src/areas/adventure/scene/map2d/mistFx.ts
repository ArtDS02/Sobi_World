// The mist of a layered 2D map: one quad over the camera's view with a drifting field of vapour drawn in map px, so its banks
// bend, part and close as they move (no picture of a cloud slides by). It thins to nothing round the party.
import * as Phaser from 'phaser';
import type { AirSpec } from '../../logic/map2d/fxPresets';
import { FX_KEYS } from './fxTextures';

const MIST_PIPELINE = 'M2dMist';

export const MIST_FRAG = `#define SHADER_NAME M2D_MIST_FS
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uMainSampler;
uniform vec4 uView;
uniform vec4 uTone;
uniform vec2 uParty;
uniform float uTime;
varying vec2 outTexCoord;
float hash(vec2 q) {
  vec3 p3 = fract(vec3(q.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 q) {
  vec2 i = floor(q);
  vec2 u = fract(q);
  u = u * u * (3.0 - 2.0 * u);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
void main() {
  vec2 at = uView.xy + outTexCoord * uView.zw;
  float t = uTime;
  // Turned off the axes, or the lattice of the noise shows as upright streaks.
  vec2 p = mat2(0.88, 0.47, -0.47, 0.88) * (at / vec2(1.0, 0.68)) / 190.0;
  // The field is bent by two slower ones, each going its own way: the banks change shape while they drift.
  vec2 bend = vec2(noise(p * 0.8 + vec2(t * 0.05, 3.0)), noise(p * 0.8 + vec2(11.0, -t * 0.06))) - 0.5;
  vec2 q = p + bend * 2.6 + vec2(-t * 0.07, t * 0.012);
  float n = noise(q) * 0.56 + noise(mat2(0.6, 0.8, -0.8, 0.6) * q * 2.1 + bend * 1.7 + vec2(t * 0.05, 5.0)) * 0.29 + noise(mat2(0.28, -0.96, 0.96, 0.28) * q * 4.6 - vec2(t * 0.09, t * 0.03)) * 0.15;
  float banks = smoothstep(0.36, 0.66, noise(mat2(0.8, -0.6, 0.6, 0.8) * at / 430.0 + vec2(-t * 0.018, 21.0)));
  float clear = smoothstep(95.0, 230.0, length((at - uParty) * vec2(1.0, 1.35)));
  // Eaten into from its rim: shreds with gaps between them, never one sheet.
  float shred = smoothstep(0.3, 0.62, noise(q * 3.3 + bend * 3.0 + vec2(-t * 0.06, 13.0)));
  float a = smoothstep(0.42, 0.78, n) * banks * mix(0.25, 1.0, shred) * clear * uTone.a;
  gl_FragColor = vec4(uTone.rgb * a, a);
}
`;

interface MistData {
  view: [number, number, number, number];
  tone: [number, number, number, number];
  party: [number, number];
  time: number;
}

class MistPipeline extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  constructor(game: Phaser.Game) {
    super({ game, fragShader: MIST_FRAG } as unknown as Phaser.Types.Renderer.WebGL.WebGLPipelineConfig);
  }

  override onBind(gameObject?: Phaser.GameObjects.GameObject) {
    super.onBind(gameObject);
    const mist = (gameObject as (Phaser.GameObjects.Image & { mist?: MistData }) | undefined)?.mist;
    if (!mist) return;
    this.flush();
    this.set4f('uView', ...mist.view);
    this.set4f('uTone', ...mist.tone);
    this.set2f('uParty', ...mist.party);
    this.set1f('uTime', mist.time);
  }
}

export class MistFx {
  private readonly image: Phaser.GameObjects.Image | null = null;
  private readonly mist: MistData;

  constructor(scene: Phaser.Scene, spec: AirSpec, depth: number) {
    this.mist = { view: [0, 0, 1, 1], tone: [spec.color[0] / 255, spec.color[1] / 255, spec.color[2] / 255, spec.alpha], party: [0, 0], time: 0 };
    const renderer = scene.game.renderer;
    if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return;
    if (!renderer.pipelines.get(MIST_PIPELINE)) renderer.pipelines.add(MIST_PIPELINE, new MistPipeline(scene.game));
    this.image = scene.add.image(0, 0, FX_KEYS.dot).setOrigin(0).setDepth(depth).setPipeline(MIST_PIPELINE);
    (this.image as Phaser.GameObjects.Image & { mist?: MistData }).mist = this.mist;
  }

  frame(view: Phaser.Geom.Rectangle, party: { x: number; y: number }, time: number) {
    this.image?.setPosition(view.x, view.y).setDisplaySize(view.width, view.height).setVisible(true);
    this.mist.view = [view.x, view.y, view.width, view.height];
    this.mist.party = [party.x, party.y];
    this.mist.time = time / 1000;
  }

  hide() {
    this.image?.setVisible(false);
  }

  destroy() {
    this.image?.destroy();
  }
}
