// What is between the eye and the fish (premultiplied): thin murk clouds and flecks of dirt, drifting plankton (it glows at night),
// a breath of the light beams, and the glittering front of the cleaning wave. LIGHT is the second quad: it only brightens what is
// behind it, so the net of light plays on the animals themselves.
import { WATER_COMMON } from './waterCommonGlsl';

export const WATER_FRONT_FRAG = `#define SHADER_NAME AQ_FRONT_FS
${WATER_COMMON}
// Small drifting things: x = soft disc, y = its own number.
vec2 motes(vec2 b, float cell, float size, vec2 drift, float amount, float salt) {
  vec2 q = (b + drift * uTime) / cell + salt * 7.3;
  vec2 id = floor(q);
  vec2 r = hash2(id + salt);
  vec2 at = (r - 0.5) * 0.5 + 0.17 * vec2(sin(uTime * (0.3 + 0.3 * r.x) + r.y * 40.0), sin(uTime * (0.25 + 0.3 * r.y) + r.x * 30.0));
  float d = length(fract(q) - 0.5 - at) * cell;
  float s = size * (0.55 + 0.75 * r.y);
  return vec2(step(fract(r.x * 7.1 + r.y * 3.3), amount) * smoothstep(s, s * 0.25, d), r.x);
}
void main() {
  vec2 b = outTexCoord * vec2(1800.0, 900.0);
  float under = inWater(b);
  if (under <= 0.003) { gl_FragColor = vec4(0.0); return; }
  float dark = uHour.x;
  float gold = uHour.y;
  float dirt = dirtAt(b);
  float down = min(depthAt(b.y), 1.0);
  vec4 res = vec4(0.0);
  if (dirt > 0.01) {
    float cloud = murkCloud(b + vec2(170.0, 60.0), 250.0, 21.0);
    vec3 brew = mix(vec3(0.42, 0.48, 0.2), vec3(0.66, 0.66, 0.36), cloud) * mix(vec3(1.0), vec3(0.22, 0.34, 0.44), dark);
    float a = dirt * (0.03 + 0.25 * cloud * cloud) * (0.7 + 0.4 * down);
    res = vec4(brew * a, a);
    if (uFx.w > 0.0) {
      vec2 f = motes(b, 62.0, 3.0, vec2(-7.0, 4.0), 0.7 * dirt, 1.0);
      vec2 g = motes(b, 118.0, 5.2, vec2(-13.0, 6.0), 0.75 * dirt, 2.0);
      float k = clamp(f.x * 0.6 + g.x * 0.62, 0.0, 0.8) * uFx.w;
      vec3 crumb = mix(vec3(0.27, 0.3, 0.1), vec3(0.52, 0.42, 0.2), step(0.5, g.y)) * mix(1.0, 0.45, dark);
      res = vec4(crumb * k, k) + res * (1.0 - k);
    }
  }
  vec3 glow = vec3(0.0);
  if (uFx.x > 0.0) {
    vec3 rayTint = mix(mix(vec3(1.0, 0.98, 0.84), vec3(1.0, 0.72, 0.5), gold), vec3(0.5, 0.68, 0.95) * uLight.w, dark);
    glow += rayTint * beams(b) * 0.11 * uHour.w;
    // Plankton: sunlit dust by day, slow living sparks by night.
    vec2 p = motes(b, 84.0, 1.7, vec2(5.0, -3.0), 0.55 * uFx.x, 3.0);
    vec2 q = motes(b, 150.0, 2.7, vec2(9.0, -5.0), 0.5 * uFx.x, 4.0);
    float day = (p.x * 0.4 + q.x * 0.42) * (1.0 - 0.5 * dirt);
    glow += mix(vec3(0.9, 1.0, 0.95), vec3(1.0, 0.86, 0.66), gold) * day * (1.0 - dark);
    if (dark > 0.0) {
      vec2 h = motes(b, 190.0, 26.0, vec2(9.0, -5.0) , 0.34 * uFx.x, 6.0);
      vec2 n = motes(b, 190.0, 3.4, vec2(9.0, -5.0), 0.34 * uFx.x, 6.0);
      float beat = 0.35 + 0.65 * smoothstep(-0.4, 0.9, sin(uTime * (0.6 + 0.5 * h.y) + h.y * 50.0));
      vec3 tone = mix(vec3(0.3, 0.95, 1.0), mix(vec3(0.55, 1.0, 0.7), vec3(0.85, 0.65, 1.0), step(0.66, h.y)), step(0.4, h.y));
      glow += tone * (n.x * 0.95 + h.x * h.x * 0.2) * beat * dark;
      glow += vec3(0.45, 0.85, 1.0) * (p.x * 0.5 + q.x * 0.35) * dark;
    }
  }
  if (uDirt.w > 0.0) {
    // Foam and glints ride the front; the water behind it is already clear.
    float w = waveAt(b);
    float crest = exp(-sq(w / 26.0));
    float trail = smoothstep(-260.0, -10.0, w) * step(w, 0.0);
    float lace = smoothstep(0.5, 0.85, noise(vec2(w / 26.0 - uTime * 1.2, b.y / 34.0)) * 0.6 + 0.4 * noise(vec2(w / 9.0, b.y / 11.0 + uTime * 1.6)));
    vec2 s = motes(b, 44.0, 4.4, vec2(-60.0, 46.0), 0.7, 9.0);
    vec3 fresh = mix(vec3(0.86, 1.0, 0.98), vec3(0.6, 0.82, 1.0), dark);
    glow += fresh * uDirt.w * (crest * (0.2 + 0.5 * lace) + trail * trail * (0.14 * lace + 0.8 * s.x));
  }
  gl_FragColor = vec4((res.rgb + glow) * under, res.a * under);
}
`;

export const WATER_LIGHT_FRAG = `#define SHADER_NAME AQ_LIGHT_FS
${WATER_COMMON}
void main() {
  vec2 b = outTexCoord * vec2(1800.0, 900.0);
  float under = inWater(b);
  float up = 1.0 - 0.75 * min(depthAt(b.y), 1.0);
  float k = under * up * uFx.x * uHour.w * (1.0 - 0.6 * dirtAt(b));
  if (k <= 0.01) { gl_FragColor = vec4(0.0); return; }
  vec2 p = vec2(b.x + b.y * 0.12, b.y * 1.25) / 108.0;
  p += 0.35 * vec2(noise(p * 1.3 + uTime * 0.12), noise(p * 1.3 + 7.0 - uTime * 0.1));
  vec3 tint = mix(mix(vec3(1.0, 0.98, 0.84), vec3(1.0, 0.74, 0.52), uHour.y), vec3(0.5, 0.68, 1.0) * uLight.w, uHour.x);
  gl_FragColor = vec4(tint * net(p, 10.0) * k * mix(0.36, 0.4, uHour.x), 0.0);
}
`;
