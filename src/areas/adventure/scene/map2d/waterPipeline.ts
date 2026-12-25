// The shader that moves the stream (design map-2d U5 §B8b). It draws a piece of the stream's picture: the painting slid down the
// flow (two copies cross-faded, with a slow wobble), three ripple layers of sparse threads drawn out along the flow on their own
// rhythms, gathered into busy and calm stretches by a slow noise, and more streaks by the water's edges and in the wake of
// what stands in it. The flow comes from the quad's corner tints (x in red, y in green). Steps and numbers are those of logic/map2d/waterMotion.ts (the GLSL below is built from them;
// the noise is a hash of the coordinates; the cross-fade of the two copies keeps the painting's contrast round its local mean,
// so the painted ripples do not blur). The picture's own alpha is the water mask: everything fades to the painting at its
// soft edge, so the bank and what stands on it do not move. A fall (a pace above the stream's) adds threads and foam (waterFallGlsl.ts).
import * as Phaser from 'phaser';
import { DENSITY, EDGE, GLINT_MAX, GLINT_RGB, loopPhase, RIPPLE_PHASE_SCALE, RIPPLES, SLIDE, SPEED_MAX, STREAK_TAPS, type RippleLayer } from '../../logic/map2d/waterMotion';
import { FALL_PACE } from '../../logic/map2d/waterFall';
import { FALL_BLOCK, FALL_FUNCTIONS } from './waterFallGlsl';
import { SHORE_BLOCK, SHORE_FUNCTIONS } from './waterShoreGlsl';

export const WATER_PIPELINE = 'M2dWater';

const f = (v: number) => v.toFixed(5);

/** One ripple layer (the GLSL of waterMotion.rippleAt); the edge layer also adds the edge streaks. */
function layerGlsl(l: RippleLayer, i: number): string {
  const r = (l.turnDeg * Math.PI) / 180;
  const at = (p: string) => `streak((p - d * ${f(l.travelPx)} * pace * (${p} - 0.5)) / ${f(l.scale)}, d, ${f(l.stretch)} * pace)`;
  const fade = (from: number, to: number, v: string) => (to <= from ? `step(${f(to)}, ${v})` : `smoothstep(${f(from)}, ${f(to)}, ${v})`);
  return `  {
    vec2 d = vec2(flow.x * ${f(Math.cos(r))} - flow.y * ${f(Math.sin(r))}, flow.x * ${f(Math.sin(r))} + flow.y * ${f(Math.cos(r))});
    float a = fract(uLoop * ${f(l.cycles)} + noise(p / ${f(RIPPLE_PHASE_SCALE)} + vec2(${f(l.seed)}, ${f(-l.seed)})));
    float b = fract(a + 0.5);
    float w = 1.0 - abs(2.0 * a - 1.0);
    float va = ${at('a')};
    float vb = ${at('b')};
    glint += ${f(l.glint)} * busy * (${fade(l.from, l.to, 'va')} * w + ${fade(l.from, l.to, 'vb')} * (1.0 - w));
    shade += ${f(l.shade)} * ((va * w + vb * (1.0 - w)) - 0.5) * 2.0;${i === EDGE.layer ? `
    glint += ${f(EDGE.glint)} * edge * (smoothstep(${f(EDGE.from)}, ${f(EDGE.to)}, va) * w + smoothstep(${f(EDGE.from)}, ${f(EDGE.to)}, vb) * (1.0 - w));` : ''}
  }`;
}

export const WATER_FRAG = `#define SHADER_NAME M2D_WATER_FS
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uMainSampler;
uniform vec2 uSize;
uniform float uLoop;
uniform float uKind;
varying vec2 outTexCoord;
varying float outTintEffect;
varying vec4 outTint;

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
float streak(vec2 q, vec2 d, float e) {
  float sum = 0.0;
  for (int k = -${(STREAK_TAPS - 1) / 2}; k <= ${(STREAK_TAPS - 1) / 2}; k++) sum += noise(q + d * e * float(k) / ${f((STREAK_TAPS - 1) / 2)});
  return sum / ${f(STREAK_TAPS)};
}
float alphaAt(vec2 q) {
  return texture2D(uMainSampler, q / uSize).a;
}
vec4 slid(vec2 p, vec2 at) {
  vec2 q = at / ${f(SLIDE.warpScale)};
  vec2 wobble = (vec2(noise(q), noise(q + vec2(7.7, 3.1))) - 0.5) * ${f(2 * SLIDE.warpPx)};
  return texture2D(uMainSampler, (at + wobble) / uSize);
}
${FALL_FUNCTIONS}
${SHORE_FUNCTIONS}

void main() {
  vec4 here = texture2D(uMainSampler, outTexCoord);
  vec3 own = here.rgb / max(here.a, 0.001);
  vec2 flow = outTint.bg * 2.0 - 1.0;
  float len = length(flow);
  // The vector's length is the pace (1 = the stream's own, a fall's more); its direction the heading.
  float pace = len > 0.001 ? len * ${f(SPEED_MAX)} : 1.0;
  flow = len > 0.001 ? flow / len : vec2(0.0, 1.0);
  vec2 p = outTexCoord * uSize;
  // Lava heaves: the painting itself shimmers slowly in the heat.
  if (uKind > 2.5 && uKind < 3.5) p += (vec2(noise(p / 22.0 + vec2(sin(uLoop * 12.566), 0.0)), noise(p / 22.0 + vec2(0.0, cos(uLoop * 12.566)))) - 0.5) * 2.6;
  // Inside the mask only: everything fades out toward the soft edge.
  float inner = smoothstep(0.6, 0.95, here.a);

  float deep = uKind > 3.5 ? deepIn(p, 56.0) : uKind > 2.5 ? deepIn(p, 24.0) : 1.0;

  // The painting slides down the flow (waterMotion.slideAt); clouds go the wind's one way, farther and slower.
  float travel = ${f(SLIDE.travelPx)} * pace;
  float cycles = ${f(SLIDE.cycles)};
  if (uKind > 3.5) {
    flow = vec2(0.94, -0.34);
    travel = 104.0;
    cycles = 2.0;
  }
  float sa = fract(uLoop * cycles + noise(p / ${f(SLIDE.phaseScale)} + vec2(${f(SLIDE.phaseSeed)})));
  float sb = fract(sa + 0.5);
  float sw = 1.0 - abs(2.0 * sa - 1.0);
  vec4 ca = slid(p, p - flow * travel * (sa - 0.5));
  vec4 cb = slid(p, p - flow * travel * (sb - 0.5));
  vec3 moved = ca.rgb * sw + cb.rgb * (1.0 - sw) + own * (1.0 - ca.a * sw - cb.a * (1.0 - sw));
  // Two copies averaged lose contrast mid-fade; keep the painting's own contrast round the local mean (variance-preserving blend).
  vec4 m4 = texture2D(uMainSampler, (p + vec2(${f(SLIDE.meanPx)}, ${f(SLIDE.meanPx)})) / uSize) + texture2D(uMainSampler, (p - vec2(${f(SLIDE.meanPx)}, ${f(SLIDE.meanPx)})) / uSize)
    + texture2D(uMainSampler, (p + vec2(${f(SLIDE.meanPx)}, ${f(-SLIDE.meanPx)})) / uSize) + texture2D(uMainSampler, (p - vec2(${f(SLIDE.meanPx)}, ${f(-SLIDE.meanPx)})) / uSize);
  vec3 mean = m4.a > 0.04 ? m4.rgb / m4.a : own;
  moved = mean + (moved - mean) / sqrt(sw * sw + (1.0 - sw) * (1.0 - sw));

  // Where the mask ends close by (a bank, a lily pad, a rock) or upstream (their wake).
  float near = 1.0 - min(min(alphaAt(p + vec2(${f(EDGE.nearPx)}, 0.0)), alphaAt(p - vec2(${f(EDGE.nearPx)}, 0.0))), min(alphaAt(p + vec2(0.0, ${f(EDGE.nearPx)})), alphaAt(p - vec2(0.0, ${f(EDGE.nearPx)}))));
  float wake = 1.0 - min(alphaAt(p - flow * ${f(EDGE.wakePx[0])}), alphaAt(p - flow * ${f(EDGE.wakePx[1])}));
  float edge = clamp(max(near * ${f(EDGE.near)}, wake), 0.0, 1.0);

  float glint = 0.0;
  float shade = 0.0;
  float busy = ${f(DENSITY.floor)} + ${f(1 - DENSITY.floor)} * smoothstep(${f(DENSITY.from)}, ${f(DENSITY.to)}, noise(p / ${f(DENSITY.scale)} + vec2(${f(DENSITY.seed)}, ${f(-DENSITY.seed)})));
${RIPPLES.map(layerGlsl).join('\n')}

  // A fall's own threads (below) take the place of the stream's glints there.
  glint *= 1.0 - smoothstep(${f(FALL_PACE.from)}, ${f(FALL_PACE.to)}, pace);
  // White glints belong to water: lava's are embers' orange, the storm's clouds have none.
  vec3 glintRgb = vec3(${GLINT_RGB.map(f).join(', ')});
  if (uKind > 2.5 && uKind < 3.5) glintRgb = vec3(0.75, 0.33, 0.05);
  if (uKind > 3.5) glint = shade = 0.0;
  if (uKind > 2.5) glint *= deep;
  vec3 rgb = mix(own, moved, inner * (uKind > 3.5 ? deep : 1.0));
  float light = 0.55 + dot(own, vec3(0.3, 0.59, 0.11));
  rgb = rgb * (1.0 + shade * inner) + glintRgb * min(glint, ${f(GLINT_MAX)}) * light * inner;
${FALL_BLOCK}
${SHORE_BLOCK}
  gl_FragColor = vec4(rgb * here.a, here.a);
}
`;

/** Draws the stream's cells. `timeMs` (the loop's clock) and the picture's size are set before each frame (WaterLayer). */
export class WaterPipeline extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
  size = { w: 1, h: 1 };
  timeMs = 0;
  /** WATER_KIND_CODE of the pack's water. */
  kind = 0;

  constructor(game: Phaser.Game) {
    super({ game, fragShader: WATER_FRAG } as unknown as Phaser.Types.Renderer.WebGL.WebGLPipelineConfig);
  }

  override onPreRender() {
    this.set2f('uSize', this.size.w, this.size.h);
    this.set1f('uLoop', loopPhase(this.timeMs));
    this.set1f('uKind', this.kind);
  }
}

/** The pipeline of a WebGL game (made once), or null when the game does not draw with WebGL (the water then stands still). */
export function waterPipeline(game: Phaser.Game): WaterPipeline | null {
  const renderer = game.renderer;
  if (!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) return null;
  const known = renderer.pipelines.get(WATER_PIPELINE);
  return (known as WaterPipeline | undefined) ?? (renderer.pipelines.add(WATER_PIPELINE, new WaterPipeline(game)) as WaterPipeline);
}
