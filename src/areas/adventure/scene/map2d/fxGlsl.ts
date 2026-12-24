// The one shader of the objects' effects (scene/map2d/fxPipeline.ts): a quad laid exactly over an object's picture (or `uPad` of
// it wider on each side, for what leaves the outline), sampling that very picture. It moves the painted light itself (the
// whirl in a portal, a spring's pool; gateGlsl.ts; emblemGlsl.ts), soft at every rim. Output is premultiplied: colour with no
// alpha adds light, with alpha replaces paint.
// uMode: 0 portal lit, 1 portal unlit, 2 gate with a painted curtain, 3 solid gate, 4 spring pool, 5 puzzle, 6 ring on the ground, 7 shrine.
import { EMBLEM_BLOCK, EMBLEM_FUNCTIONS } from './emblemGlsl';
import { GATE_BLOCK, GATE_FUNCTIONS } from './gateGlsl';

export const FX_FRAG = `#define SHADER_NAME M2D_FX_FS
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uMainSampler;
uniform vec2 uSize;
uniform vec4 uSpot;
uniform vec4 uFall;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uMode;
uniform float uElement;
uniform float uTime;
uniform float uPad;
uniform float uFoot;
uniform float uStrength;
uniform float uShown;
varying vec2 outTexCoord;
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
float fbm(vec2 q) { return noise(q) * 0.62 + noise(q * 2.3 + 4.7) * 0.38; }
vec4 pic(vec2 uv) {
  vec2 c = clamp(uv, vec2(0.0), vec2(1.0));
  return texture2D(uMainSampler, c) * step(abs(uv.x - c.x) + abs(uv.y - c.y), 0.0);
}
// Two copies of the painting slid along "flow" (px) and cross-faded, so it streams without a jump.
vec4 streamed(vec2 uv, vec2 flow, float speed) {
  float a = fract(uTime * speed);
  float b = fract(a + 0.5);
  float w = 1.0 - abs(2.0 * a - 1.0);
  return pic(uv - flow / uSize * (a - 0.5)) * w + pic(uv - flow / uSize * (b - 0.5)) * (1.0 - w);
}

${GATE_FUNCTIONS}
${EMBLEM_FUNCTIONS}

void main() {
  vec2 uv = (outTexCoord - 0.5) * (1.0 + 2.0 * uPad) + 0.5;
  vec2 px = uv * uSize;
  vec2 q = (uv - uSpot.xy) / uSpot.zw;
  float r = length(q);
  float t = uTime;
  vec4 own = pic(uv);
  vec4 res = vec4(0.0);

  if (uMode < 0.5) {
    // Lit: the disc turns, faster toward the middle, with bright arms drawn into it.
    float mask = 1.0 - smoothstep(0.8, 1.06, r);
    if (mask > 0.0) {
      float ang = atan(q.y, q.x);
      float twist = (1.0 - min(r, 1.0)) * 3.0;
      float spin = ang + twist - t * 1.5;
      vec2 ring = vec2(cos(spin), sin(spin));
      float n = fbm(ring * 2.2 + vec2(r * 3.6 + t * 0.85, r * 2.0));
      float arms = smoothstep(0.35, 0.85, 0.5 + 0.5 * sin(spin * 3.0 + r * 7.0 + n * 3.0));
      float fine = smoothstep(0.55, 0.92, fbm(ring * 4.5 + vec2(r * 8.0 + t * 1.6)));
      float core = exp(-r * r * 9.0) * (0.8 + 0.2 * sin(t * 2.4));
      float rim = exp(-pow((r - 0.86) * 7.0, 2.0)) * (0.55 + 0.45 * sin(ang * 4.0 - t * 2.6));
      vec3 body = mix(uColorA * 0.45, uColorA, n);
      vec3 col = (body + uColorB * (arms * 0.4 * (1.0 - r * 0.45) + fine * 0.22 + core * 0.6 + rim * 0.34)) * 0.9;
      float a = mask * 0.88;
      res = vec4(col * a, a);
      // The light spills a little past the disc, over the inner faces of the stones.
    }
    res.rgb += uColorB * exp(-pow((r - 1.04) * 6.0, 2.0)) * 0.22 * (0.8 + 0.2 * sin(t * 2.1));
  } else if (uMode < 1.5) {
    // Unlit: a faint haze that hardly moves.
    float mask = 1.0 - smoothstep(0.55, 1.02, r);
    float n = fbm(q * 1.8 + vec2(t * 0.12, -t * 0.09));
    float a = mask * (0.3 + 0.3 * n) * (0.85 + 0.15 * sin(t * 0.9));
    res = vec4(mix(uColorA, uColorB, n * n * 0.6) * a * 0.85, a * 0.8);
  } else if (uMode < 3.5) {
${GATE_BLOCK}
  } else if (uMode < 4.5) {
    // Spring: only the blue of the water moves. The fall streams down, rings spread from its foot, points of light ride them.
    float mask = (1.0 - smoothstep(0.75, 1.0, r)) * smoothstep(0.02, 0.1, (min(own.g, own.b) - own.r) / max(own.a, 0.01)) * own.a;
    vec2 fq = (uv - uFall.xy) / uFall.zw;
    float falls = (1.0 - smoothstep(0.7, 1.2, abs(fq.x))) * (1.0 - smoothstep(0.55, 1.0, fq.y)) * smoothstep(-1.15, -0.8, fq.y) * own.a;
    vec2 foot = (uv - vec2(uFall.x, uFall.y + uFall.w * 0.85)) * uSize * vec2(1.0, 1.9);
    float d = length(foot);
    float wave = sin(d / 3.4 - t * 5.0);
    float fade = 1.0 - smoothstep(12.0, uSpot.z * uSize.x * 1.9, d);
    vec4 moved = pic(uv + normalize(foot + 0.001) * wave * 1.7 * fade / uSize);
    float ring = smoothstep(0.55, 1.0, wave) * fade * 0.42;
    float spark = smoothstep(0.78, 0.95, noise(px / 3.2 + vec2(t * 1.3, -t * 0.9))) * smoothstep(0.45, 0.8, noise(px / 9.0 - t * 0.7));
    res = vec4(moved.rgb * mask + vec3(0.7, 0.93, 1.0) * (ring + spark * 0.8) * mask, moved.a * mask);
    if (falls > 0.0) {
      vec4 f = streamed(uv, vec2(0.0, 22.0), 1.6);
      float thread = smoothstep(0.6, 0.9, noise(vec2(px.x / 2.6, px.y / 14.0 - t * 5.0)));
      res = res * (1.0 - falls) + vec4(f.rgb + vec3(0.8, 0.95, 1.0) * thread * 0.45 * f.a, f.a) * falls;
    }
    float pool = (1.0 - smoothstep(0.5, 1.15, r)) * (0.5 + 0.5 * sin(t * 1.7));
    res.rgb += vec3(0.25, 0.8, 0.75) * pool * 0.14;
${EMBLEM_BLOCK}
  gl_FragColor = res * outTint.a * uShown;
}
`;
