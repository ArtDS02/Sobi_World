// What lies on the ground of a scene, one quad between the painted ground and everything that stands on it (envGround.ts): wet
// darkened earth with a pale sheen and rain rings, thin snow with blue hollows and glints, flakes and drops landing, a rainbow in the
// sky above. Output is premultiplied.
import { NOISE, PRECISION } from './glslNoise';

export const GROUND_FRAG = `#define SHADER_NAME ENV_GROUND_FS
${PRECISION}
uniform sampler2D uMainSampler;
uniform vec4 uView;
uniform vec3 uGround;
uniform float uTime;
uniform vec4 uLie;         // wet, frost, rain landing, snow landing
uniform vec3 uMist;        // amount, wind drift, spare
uniform vec4 uIsland;      // centre and radii of the land when it does not fill the view (radius 0 = it does)
uniform vec4 uBow;         // rainbow: centre x, centre y, radius, strength
varying vec2 outTexCoord;
${NOISE}
// Rings spreading on the wet ground, flat as the ground is.
float rings(vec2 p, float cell, float salt) {
  vec2 q = p / cell + salt * 5.1;
  vec2 id = floor(q);
  float own = hash(id + salt);
  float beat = uTime * (0.75 + 0.4 * own) + own * 9.0;
  float turn = floor(beat);
  float age = fract(beat);
  vec2 at = (hash2(id + turn * 1.7 + salt) - 0.5) * 0.5;
  float d = length(fract(q) - 0.5 - at) * cell;
  float r = 2.0 + age * cell * 0.24;
  float ring = smoothstep(1.7, 0.2, abs(d - r)) * (1.0 - age) * (1.0 - age);
  float drop = smoothstep(2.6, 0.6, d) * step(age, 0.09);
  return ring * 0.75 + drop;
}
// A flake that has just touched down: a soft dot melting away.
float landed(vec2 p, float cell, float salt) {
  vec2 q = p / cell + salt * 3.7;
  vec2 id = floor(q);
  float own = hash(id + salt);
  float beat = uTime * 0.3 + own * 9.0;
  float age = fract(beat);
  vec2 at = (hash2(id + floor(beat) * 2.3 + salt) - 0.5) * 0.7;
  float d = length(fract(q) - 0.5 - at) * cell;
  return smoothstep(2.8, 0.7, d) * smoothstep(0.0, 0.06, age) * (1.0 - smoothstep(0.35, 0.9, age));
}
void main() {
  vec2 w = uView.xy + outTexCoord * uView.zw;
  float inside = 1.0 - smoothstep(uGround.z - 14.0, uGround.z, w.y);
  float land = smoothstep(uGround.x + 4.0, uGround.x + 40.0, w.y) * inside;
  if (uIsland.z > 0.0) {
    vec2 e = (w - uIsland.xy) / uIsland.zw;
    land = smoothstep(1.0, 0.86, pow(pow(abs(e.x), 2.6) + pow(abs(e.y), 2.6), 1.0 / 2.6)) * inside;
  }
  // The ground lies flat: things on it are squashed, more so far away.
  float deep = clamp((w.y - uGround.x) / max(1.0, uGround.y - uGround.x), 0.0, 1.0);
  vec2 p = vec2(w.x, w.y * mix(2.6, 1.9, deep));
  vec4 res = vec4(0.0);
  if (uLie.x > 0.0) {
    float n = noise(p / 210.0) * 0.6 + noise(p / 74.0 + 9.0) * 0.4;
    float dark = (0.07 + 0.08 * smoothstep(0.35, 0.7, n)) * uLie.x * land;
    res = vec4(vec3(0.06, 0.2, 0.34) * dark, dark);
    // Puddles in the hollows mirror the pale sky.
    float pool = smoothstep(0.6, 0.68, n) * land * uLie.x;
    float ripple = noise(vec2(p.x / 34.0 + uTime * 0.15, p.y / 15.0 - uTime * 0.2));
    float sheen = pool * (0.2 + 0.18 * smoothstep(0.55, 0.8, ripple));
    res = vec4(vec3(0.72, 0.83, 0.93) * sheen, sheen) + res * (1.0 - sheen);
    if (uLie.z > 0.0) {
      float r = max(rings(p, 78.0, 1.0), rings(p + 31.0, 54.0, 2.0)) * uLie.z * land * mix(0.55, 1.0, deep) * mix(0.55, 0.95, pool);
      res = vec4(vec3(0.88, 0.95, 1.0) * r * 0.6, r * 0.6) + res * (1.0 - r * 0.6);
    }
  }
  if (uLie.y > 0.0) {
    float n = noise(p / 260.0 + 4.0) * 0.55 + noise(p / 88.0) * 0.3 + noise(p / 27.0) * 0.15;
    float cover = smoothstep(0.62 - uLie.y * 0.3, 0.86 - uLie.y * 0.3, n) * land;
    float hollow = smoothstep(0.62 - uLie.y * 0.3, 0.72 - uLie.y * 0.3, n) - smoothstep(0.72 - uLie.y * 0.3, 0.86 - uLie.y * 0.3, n);
    float a = cover * (0.35 + 0.4 * uLie.y);
    vec3 snow = mix(vec3(0.98, 0.99, 1.0), vec3(0.76, 0.85, 0.95), clamp(hollow, 0.0, 1.0) * 0.5);
    float glint = step(0.988, hash(floor(p / 5.0))) * smoothstep(0.75, 1.0, sin(uTime * 1.3 + hash(floor(p / 5.0) + 7.0) * 60.0)) * cover;
    res = vec4(snow * a, a) + res * (1.0 - a);
    res.rgb += vec3(glint * 0.5);
  }
  if (uLie.w > 0.0) {
    float s = (landed(p, 46.0, 1.0) + landed(p + 17.0, 63.0, 2.0)) * uLie.w * land * 0.9;
    res = vec4(vec3(0.97, 0.985, 1.0) * s, s) + res * (1.0 - s);
  }
  if (uBow.w > 0.0) {
    vec2 v = w - uBow.xy;
    float k = (length(v) - uBow.z) / (uBow.z * 0.11);
    vec3 band = clamp(vec3(1.0 - abs(k - 0.75) * 1.7, 1.0 - abs(k) * 1.6, 1.0 - abs(k + 0.7) * 1.6), 0.0, 1.0);
    band.r += 0.35 * clamp(1.0 - abs(k + 0.95) * 3.0, 0.0, 1.0);
    float ends = smoothstep(uGround.x + 40.0, uGround.x - 130.0, w.y) * (0.75 + 0.25 * noise(w / 150.0));
    float soft = smoothstep(1.25, 0.5, abs(k)) * ends * uBow.w;
    res.rgb += band * soft * 0.42;
    res.a = max(res.a, soft * 0.12);
  }
  // Mist banks behind everything that stands here: thick at the horizon and low by the near edge, open in the middle.
  if (uMist.x > 0.0) {
    vec2 q = mat2(0.98, 0.17, -0.17, 0.98) * vec2(w.x - uMist.y * 0.3, w.y * 2.1) / 330.0;
    vec2 bend = vec2(noise(q * 0.8 + vec2(uTime * 0.03, 8.0)), noise(q * 0.8 + vec2(13.0, -uTime * 0.03))) - 0.5;
    float n = noise(q + bend) * 0.6 + noise(q * 2.3 + bend) * 0.4;
    float far = exp(-pow((w.y - uGround.x - 30.0) / 190.0, 2.0));
    float low = smoothstep(0.62, 1.0, deep);
    float a = uMist.x * inside * clamp((0.3 + 0.8 * smoothstep(0.3, 0.75, n)) * max(far, 0.62 * low) + 0.24 * smoothstep(0.45, 0.8, n), 0.0, 0.88);
    res = vec4(vec3(0.94, 0.965, 0.985) * a, a) + res * (1.0 - a);
  }
  gl_FragColor = res;
}
`;
