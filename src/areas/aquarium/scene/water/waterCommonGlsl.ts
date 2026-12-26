// Shared head of the Aquarium's water shaders (waterBackGlsl.ts paints the backdrop, waterFrontGlsl.ts what drifts before the fish).
// All of them think in px of the 1800 × 900 painting ("b"), so light, dirt and waves line up between the layers.
import { NOISE, PRECISION } from '../../../../ui/world/env/glslNoise';

export const MAX_SWAY = 12;
export const MAX_LIGHTS = 16;

export const WATER_COMMON = `${PRECISION}
uniform sampler2D uMainSampler;
uniform float uTime;
uniform vec4 uSurf;      // water line y, horizon y, bottom y, 1 = no surface (deep sea)
uniform vec4 uGlass;     // centre and half sizes of the glass, z 0 = none
uniform vec4 uLight;     // x the light comes from, y and radius of a painted sun (radius 0 = none), moon 0..1
uniform vec4 uHour;      // dark 0..1, golden 0..1, rain 0..1, clear light 0..1
uniform vec4 uSeason;    // autumn, winter, spring, rainbow
uniform vec4 uDirt;      // dirt ahead of the cleaning wave, behind it, the wave's x, its glitter 0..1
uniform vec4 uFx;        // amount of living light, how far things sway, wind 0..1, flecks
varying vec2 outTexCoord;
${NOISE}
float sq(float v) { return v * v; }
float ripple(float x) {
  return (sin(x * 0.021 + uTime * 1.1) + 0.6 * sin(x * 0.047 - uTime * 1.6) + 0.4 * sin(x * 0.009 + uTime * 0.5)) * 1.5 * uFx.y;
}
// 1 inside the water, 0 in the air (soft at the line and at the glass).
float inWater(vec2 b) {
  if (uSurf.w > 0.5) return 1.0;
  float under = smoothstep(-2.0, 2.5, b.y - uSurf.x - ripple(b.x));
  if (uGlass.z > 0.0) {
    vec2 q = abs(b - uGlass.xy) / uGlass.zw;
    under *= smoothstep(1.0, 0.95, pow(pow(q.x, 4.0) + pow(q.y, 4.0), 0.25));
  }
  return under;
}
// How deep: 0 at the surface, 1 at the bottom, a little more below it.
float depthAt(float y) {
  float top = uSurf.w > 0.5 ? 0.0 : uSurf.x;
  return clamp((y - top) / max(1.0, uSurf.z - top), 0.0, 1.35);
}
// The cleaning wave has a curling front, not a straight edge.
float waveAt(vec2 b) {
  return b.x - uDirt.z + 46.0 * sin(b.y * 0.012 + uTime * 1.7) + 70.0 * (noise(vec2(b.y / 90.0, uTime * 0.7)) - 0.5);
}
float dirtAt(vec2 b) {
  return mix(uDirt.y, uDirt.x, smoothstep(-90.0, 60.0, waveAt(b)));
}
// Clouds of murk: rolling, folded, never a sheet.
float murkCloud(vec2 b, float size, float pace) {
  vec2 p = mat2(0.96, 0.28, -0.28, 0.96) * vec2(b.x + uTime * pace, b.y * 1.5) / size;
  vec2 bend = vec2(noise(p * 0.9 + vec2(uTime * 0.03, 3.0)), noise(p * 0.9 + vec2(11.0, -uTime * 0.035))) - 0.5;
  vec2 q = p + bend * 1.3;
  return smoothstep(0.26, 0.8, noise(q) * 0.56 + noise(mat2(0.6, 0.8, -0.8, 0.6) * q * 2.2 + bend) * 0.3 + noise(q * 4.7 + 5.0) * 0.14);
}
// Beams falling from the surface, swaying slowly; each keeps its own width and breath.
float beams(vec2 b) {
  float top = uSurf.w > 0.5 ? -40.0 : uSurf.x;
  float a = (b.x - uLight.x) / (b.y - top + 420.0) + 0.05 * sin(uTime * 0.17) * uFx.y;
  float wide = smoothstep(0.45, 0.85, noise(vec2(a * 8.0 + uTime * 0.045, uTime * 0.05)));
  float thin = smoothstep(0.4, 0.9, noise(vec2(a * 27.0 - uTime * 0.06, 9.0 + uTime * 0.04)));
  float reach = exp(-max(0.0, b.y - top) / 300.0) * smoothstep(top - 2.0, top + 26.0, b.y);
  return (wide * 0.65 + wide * thin * 0.55 + thin * 0.12) * reach * exp(-a * a * 1.6);
}
// Light gathered by the waves: soft curling threads where two drifting fields meet, broken into patches (never a closed web).
float net(vec2 p, float thin) {
  float t = uTime * 0.11;
  p += 0.5 * vec2(noise(p * 1.9 + 3.0 + t), noise(p * 1.9 + 21.0 - t));
  float a = noise(p + vec2(t, 0.6 * t));
  float z = noise(mat2(0.8, 0.6, -0.6, 0.8) * p * 1.25 + vec2(7.0 - t, 3.0 + 0.8 * t));
  float line = exp(-abs(a - z) * thin);
  float patchy = smoothstep(0.3, 0.75, noise(p * 0.85 + vec2(-0.7 * t, 13.0)));
  return (line + 0.3 * exp(-abs(a - z) * thin * 0.3)) * patchy;
}
`;
