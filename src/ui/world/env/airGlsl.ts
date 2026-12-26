// The air of a scene, one pass over the finished picture (envPost.ts): the colour grade of the hour with pools of lamp light, the slow
// shade of clouds, mist, sun shafts, rain, snow, stars, a moon and fireflies. Everything is a function of place (world px) and time,
// so nothing loops, pops or tiles, and no sprite is spent on it. Every piece is skipped while its amount is 0.
import { NOISE, PRECISION } from './glslNoise';

export const MAX_LAMPS = 16;
export const MAX_PLATES = 6;

export const AIR_FRAG = `#define SHADER_NAME ENV_AIR_FS
${PRECISION}
uniform sampler2D uMainSampler;
uniform vec4 uView;
uniform vec3 uGround;      // horizon y, near edge y, y below which there is no weather
uniform float uTime;
uniform float uDrift;
uniform float uWind;
uniform vec3 uSkyTint;
uniform vec3 uGroundTint;
uniform vec3 uShade;
uniform vec4 uTone;        // saturation, contrast, lamps 0..1, stars 0..1
uniform vec4 uFall;        // rain, snow, fog, sun shafts
uniform vec4 uMore;        // cloud shade, fireflies, moon, lightning
uniform vec3 uMoon;        // x, y, radius
uniform vec4 uLamps[${MAX_LAMPS}];
uniform vec4 uLampTints[${MAX_LAMPS}];
uniform float uLampCount;
uniform vec4 uPlates[${MAX_PLATES}]; // counters and name tags (centre, half size): they keep their own colours
uniform float uPlateCount;
uniform float uFlyFloor;   // fireflies stay above this y
uniform float uOwnSky;     // 1: the scene paints its night sky itself, so the grade leaves the open sky alone
varying vec2 outTexCoord;
${NOISE}
// One depth of rain: tapered streaks falling in columns of their own pace. "lands": the y where this depth meets the ground.
float streaks(vec2 p, vec2 cell, float pace, float lean, vec2 body, float amount, float salt, float lands) {
  float x = p.x + p.y * lean;
  float col = floor(x / cell.x);
  float own = hash(vec2(col, salt));
  float y = p.y / cell.y - uTime * pace * (0.88 + 0.24 * own) + own * 37.0;
  float row = floor(y);
  float f = y - row;
  float pick = hash(vec2(col + salt * 13.0, row));
  float dx = x - (col + 0.5) * cell.x - (hash(vec2(row, col + salt)) - 0.5) * cell.x * 0.72;
  float len = body.y * (0.55 + 0.45 * fract(pick * 7.3));
  float along = smoothstep(0.02, len, f) * (1.0 - smoothstep(len, len + 0.025, f));
  float foot = 1.0 - smoothstep(-40.0, 40.0, p.y - lands - (own - 0.5) * 170.0);
  return step(pick, amount) * along * along * smoothstep(body.x, 0.0, abs(dx)) * foot;
}
// One depth of snow: soft round flakes, each swinging its own way inside its cell. "edge": 0 a blurred disc, 1 a crisp one.
float flakes(vec2 p, float cell, float fall, float carry, float radius, float edge, float amount, float salt, float lands) {
  vec2 q = p - vec2(uDrift * carry, uTime * fall);
  q = mat2(0.94, 0.34, -0.34, 0.94) * q / cell + salt * 7.7;
  vec2 id = floor(q);
  vec2 r = hash2(id + salt);
  float swing = uTime * (0.5 + 0.7 * r.y) + r.x * 6.283;
  vec2 at = (r - 0.5) * 0.52 + vec2(sin(swing), cos(swing * 0.7)) * 0.11;
  float d = length(fract(q) - 0.5 - at) * cell;
  float size = radius * (0.55 + 0.6 * r.y);
  float foot = 1.0 - smoothstep(-30.0, 30.0, p.y - lands - (r.x - 0.5) * 150.0);
  return step(fract(r.x * 5.7 + r.y), amount) * smoothstep(size, size * edge, d) * foot;
}
// A few near flakes show their six arms.
float crystals(vec2 p, float amount) {
  vec2 q = (p - vec2(uDrift * 1.05, uTime * 46.0)) / 310.0;
  vec2 id = floor(q);
  vec2 r = hash2(id + 91.0);
  vec2 at = (r - 0.5) * 0.6 + vec2(sin(uTime * 0.5 + r.x * 6.0), 0.0) * 0.06;
  vec2 v = (fract(q) - 0.5 - at) * 310.0;
  float size = 7.0 + 5.0 * r.y;
  float d = length(v);
  float a = mod(atan(v.y, v.x) + uTime * (r.x - 0.5) * 0.7, 1.0472) - 0.5236;
  vec2 arm = vec2(d * cos(a), abs(d * sin(a)));
  float ray = smoothstep(1.25, 0.35, arm.y);
  float twig = smoothstep(1.1, 0.3, abs(arm.y - (arm.x - size * 0.45) * 0.9)) * step(size * 0.45, arm.x) * step(arm.x, size * 0.78);
  return step(r.y, amount * 0.6) * max(ray, twig) * smoothstep(size, size * 0.8, d);
}
void main() {
  vec4 src = texture2D(uMainSampler, outTexCoord);
  vec3 raw = src.rgb;
  vec2 w = uView.xy + vec2(outTexCoord.x, 1.0 - outTexCoord.y) * uView.zw;
  float land = smoothstep(uGround.x - 70.0, uGround.x + 90.0, w.y);
  float deep = clamp((w.y - uGround.x) / max(1.0, uGround.y - uGround.x), 0.0, 1.0);
  float open = 1.0 - smoothstep(uGround.z - 14.0, uGround.z, w.y);
  vec3 c = raw;

  // Shade of clouds passing over the land.
  if (uMore.x > 0.0) {
    vec2 q = vec2(w.x - uDrift * 0.55, w.y * 1.7) / 620.0;
    float s = noise(q) * 0.65 + noise(q * 2.3 + 7.0) * 0.35;
    // The shade is sky-lit: it takes red first, or grass and sand turn to mud.
    c *= mix(vec3(1.0), vec3(0.83, 0.92, 0.97), uMore.x * smoothstep(0.46, 0.8, s) * land * open);
  }
  // The light of the hour; lamps bring the painted colours back around them.
  vec3 light = mix(uSkyTint, uGroundTint * mix(1.02, 1.0, deep), land);
  // Open blue sky between the painted clouds: stars and the moon stand there and nowhere else.
  float ember = clamp((uSkyTint.r - uSkyTint.b) * 2.2, 0.0, 1.0) * (1.0 - uOwnSky);
  float gap = uTone.w > 0.0 || uMore.z > 0.0 || uOwnSky > 0.0 || ember > 0.0 ? smoothstep(0.25, 0.42, (raw.b - raw.r) / max(raw.b, 0.02)) * smoothstep(0.08, 0.15, (raw.b - raw.g) / max(raw.b, 0.02)) * (1.0 - smoothstep(uGround.x - 90.0, uGround.x, w.y)) : 0.0;
  vec3 air = light; // what falls and drifts takes the light of the hour also where the painted sky keeps its own
  light = mix(light, vec3(1.0), gap * uOwnSky);
  // Moonlight lies in soft patches, so a wide lawn is not one flat blue.
  if (uShade.b > 0.0) light *= mix(1.0, 0.84 + 0.34 * noise(vec2(w.x, w.y * 1.8) / 330.0 + 5.0), min(1.0, uShade.b * 7.7) * land);
  vec3 halo = vec3(0.0);
  vec4 warm = vec4(0.0);
  if (uTone.z > 0.0) {
    for (int i = 0; i < ${MAX_LAMPS}; i++) {
      if (float(i) >= uLampCount) break;
      vec4 lamp = uLamps[i];
      vec2 v = (w - lamp.xy) / lamp.z;
      v.y *= v.y > 0.0 ? 1.25 : 1.05;
      float r2 = dot(v, v);
      if (r2 > 1.0) continue;
      float fall = (1.0 - r2) * (1.0 - r2);
      float glow = fall * lamp.w * uTone.z;
      // Towards the lamp's own light, not on top of the moonlight; "warm" then washes the paint in its colour (see below).
      light = mix(light, mix(vec3(1.0), uLampTints[i].rgb, 0.45) * 1.04, 0.86 * glow);
      warm += vec4(uLampTints[i].rgb, 1.0) * glow;
      halo += uLampTints[i].rgb * glow * (0.03 + 0.26 * exp(-r2 * 34.0));
    }
  }
  air = mix(light, air, gap * uOwnSky);
  if (ember > 0.0) c = mix(c, vec3(dot(raw, vec3(0.299, 0.587, 0.114))), 0.7 * ember * (1.0 - land) * smoothstep(0.0, 0.15, raw.b - raw.r));
  c *= light;
  // Lamp light on green grass would read as acid yellow-green: part of the paint takes the lamp's colour outright.
  if (warm.a > 0.0) c = mix(c, dot(c, vec3(0.3, 0.55, 0.15)) * mix(vec3(1.0), warm.rgb / warm.a, 1.45) * 1.3, 0.62 * min(1.0, warm.a));
  // Dawn and dusk: golden light on a blue sky would turn it grey, so the open sky itself takes the colour, rosy high and golden low.
  if (ember > 0.0) {
    float low = smoothstep(uView.y, uGround.x, w.y);
    c = mix(c, mix(vec3(0.72, 0.6, 0.86), uSkyTint * vec3(1.0, 0.92, 0.86), 0.25 + 0.75 * low) * (0.72 + 0.3 * raw.g), gap * ember);
  }
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(lum), c, uTone.x);
  // Blue light on cream, straw and grass gives a dull grey: at night such dull paint turns moonlit, bright colours stay.
  if (uShade.b > 0.0) {
    float top = max(c.r, max(c.g, c.b));
    float dull = 1.0 - smoothstep(0.22, 0.6, (top - min(c.r, min(c.g, c.b))) / max(top, 0.02));
    float leaf = smoothstep(0.0, 0.08, (c.g - c.r) / max(top, 0.02)); // grass goes teal, not steel
    c = mix(c, lum * mix(vec3(0.66, 0.96, 1.62), vec3(0.38, 1.22, 0.98), leaf), mix(0.62, 0.5, leaf) * dull * min(1.0, uShade.b * 7.7) * land * (1.0 - min(1.0, warm.a * 1.6)));
  }
  c = clamp(c, 0.0, 1.0);
  c = mix(c, c * c * (3.0 - 2.0 * c), uTone.y);
  c += uShade * (1.0 - lum) * (1.0 - lum);

  if (uTone.w > 0.0) {
    vec2 q = w / 46.0;
    vec2 id = floor(q);
    vec2 r = hash2(id + 3.0);
    float d = length(fract(q) - 0.5 - (r - 0.5) * 0.7) * 46.0;
    float beat = 0.72 + 0.28 * sin(uTime * (0.7 + r.y * 1.4) + r.x * 40.0);
    float size = 1.0 + 1.3 * r.y * r.y;
    c += vec3(0.95, 0.96, 1.0) * uTone.w * gap * beat * step(r.x, 0.62) * (smoothstep(size, 0.2, d) + 0.22 * exp(-d * 0.42) * step(0.75, r.y));
  }
  if (uMore.z > 0.0 && uMoon.z > 0.0) {
    vec2 v = (w - uMoon.xy) / uMoon.z;
    float d = length(v);
    float sea = smoothstep(0.45, 0.7, noise(v * 1.7 + 4.2)) * 0.16;
    float disc = smoothstep(1.02, 0.96, d) * mix(gap, 1.0, 0.7 * uMore.z * uMore.z);
    c = mix(c, vec3(1.0, 0.97, 0.86) * (1.0 - sea) * (0.92 + 0.08 * v.x), disc * uMore.z);
    c += vec3(0.6, 0.66, 0.95) * uMore.z * (0.3 * exp(-max(0.0, d - 1.0) * 1.1) + 0.1 * exp(-d * 0.2)) * (1.0 - disc) * (1.0 - land);
  }
  c += halo * (1.0 - 0.7 * lum);

  // Mist in front of things: a thin veil at the horizon and along the ground. The thick banks lie behind them (groundGlsl.ts).
  if (uFall.z > 0.0) {
    float t = uTime;
    vec2 p = mat2(0.98, 0.17, -0.17, 0.98) * vec2(w.x - uDrift * 0.35, w.y * 2.1) / 300.0;
    vec2 bend = vec2(noise(p * 0.8 + vec2(t * 0.03, 3.0)), noise(p * 0.8 + vec2(11.0, -t * 0.035))) - 0.5;
    vec2 q = p + bend * 1.0;
    float n = noise(q) * 0.55 + noise(mat2(0.6, 0.8, -0.8, 0.6) * q * 2.1 + bend) * 0.3 + noise(q * 4.4 + vec2(t * 0.05, 5.0)) * 0.15;
    float far = exp(-pow((w.y - uGround.x - 40.0) / 210.0, 2.0));
    float a = uFall.z * open * (smoothstep(0.34, 0.8, n) * mix(0.24, 0.72, max(far, 0.6 * smoothstep(0.8, 1.05, deep))) + 0.2 * far);
    vec3 tone = mix(vec3(0.93, 0.95, 0.97), vec3(1.0), 0.3) * clamp(air + 0.1, 0.0, 1.0);
    c = mix(c, tone, clamp(a, 0.0, 0.82));
  }
  // Sun shafts leaning in from the upper left, breathing slowly.
  if (uFall.w > 0.0) {
    vec2 v = w - vec2(uView.x + uView.z * 0.08, uView.y - 420.0);
    float a = atan(v.x, v.y);
    float s = smoothstep(0.42, 0.85, noise(vec2(a * 9.0 + uTime * 0.03, uTime * 0.05))) * (0.55 + 0.45 * noise(vec2(a * 26.0 - uTime * 0.05, 9.0)));
    float reach = 1.0 - smoothstep(uView.w * 0.35, uView.w * 1.15, w.y - uView.y);
    c += vec3(1.0, 0.9, 0.62) * s * reach * uFall.w * 0.16 * open * (1.0 - smoothstep(0.45, 0.95, lum));
  }
  if (uFall.x > 0.0) {
    float h = uGround.y - uGround.x;
    float lean = 0.07 + 0.2 * uWind;
    float a = streaks(w, vec2(9.0, 120.0), 4.6, lean, vec2(0.75, 0.26), 0.62 * uFall.x, 1.0, uGround.x + h * 0.1) * 0.5
      + streaks(w, vec2(16.0, 210.0), 4.1, lean, vec2(1.0, 0.3), 0.55 * uFall.x, 2.0, uGround.x + h * 0.38) * 0.68
      + streaks(w, vec2(34.0, 330.0), 3.9, lean, vec2(1.35, 0.32), 0.42 * uFall.x, 3.0, uGround.x + h * 0.78) * 0.85
      + streaks(w, vec2(120.0, 620.0), 3.0, lean * 1.1, vec2(2.4, 0.34), 0.3 * uFall.x, 4.0, uGround.y + 400.0) * 0.46;
    c = mix(c, vec3(0.9, 0.95, 1.0) * clamp(air + 0.3, 0.0, 1.0), clamp(a, 0.0, 0.8) * open);
  }
  if (uFall.y > 0.0) {
    float h = uGround.y - uGround.x;
    float k = uFall.y;
    float a = flakes(w, 34.0, 26.0, 0.35, 1.5, 0.3, 0.6 * k, 1.0, uGround.x + h * 0.08) * 0.62
      + flakes(w, 56.0, 36.0, 0.5, 2.3, 0.35, 0.62 * k, 2.0, uGround.x + h * 0.32) * 0.78
      + flakes(w, 96.0, 48.0, 0.72, 3.5, 0.4, 0.6 * k, 3.0, uGround.x + h * 0.7) * 0.9
      + flakes(w, 170.0, 62.0, 0.95, 5.4, 0.35, 0.55 * k, 4.0, uGround.y + 400.0) * 0.85
      + flakes(w, 420.0, 96.0, 1.35, 15.0, 0.0, 0.42 * k, 5.0, uGround.y + 400.0) * 0.4
      + crystals(w, k) * 0.9;
    // White on white ground would vanish: over bright paint a flake is a pale blue instead.
    vec3 tone = mix(vec3(1.0), vec3(0.7, 0.8, 0.95), smoothstep(0.78, 0.96, dot(c, vec3(0.333))));
    c = mix(c, tone * clamp(air + 0.3, 0.0, 1.0), clamp(a, 0.0, 0.95) * open);
  }
  if (uMore.y > 0.0) {
    for (int i = 0; i < 2; i++) {
      float s = float(i);
      float cell = 250.0 - 80.0 * s;
      vec2 q = w / cell + 11.3 * s;
      vec2 id = floor(q);
      vec2 r = hash2(id + 17.0 + s);
      vec2 at = (r - 0.5) * 0.4 + 0.2 * vec2(sin(uTime * (0.23 + 0.2 * r.x) + r.y * 40.0), sin(uTime * (0.31 + 0.16 * r.y) + r.x * 30.0) * 0.7);
      float d = length(fract(q) - 0.5 - at) * cell;
      float beat = smoothstep(-0.25, 0.8, sin(uTime * (0.8 + 0.7 * r.y) + r.x * 50.0));
      float on = step(r.x, 0.6 * uMore.y) * beat * smoothstep(uGround.x - 90.0, uGround.x + 30.0, w.y) * (1.0 - smoothstep(uFlyFloor - 24.0, uFlyFloor, w.y));
      c += on * (vec3(1.0, 1.0, 0.66) * smoothstep(2.9 - s, 0.8, d) + vec3(0.62, 0.95, 0.28) * (0.42 * exp(-d * 0.16) + 0.1 * exp(-d * 0.045)));
    }
  }
  // Far lightning: the clouds light up from inside, softly.
  c += vec3(0.55, 0.62, 0.85) * uMore.w * (1.0 - land) * (0.35 + 0.65 * noise(w / 260.0 + 3.0));
  for (int i = 0; i < ${MAX_PLATES}; i++) {
    if (float(i) >= uPlateCount) break;
    vec2 v = abs(w - uPlates[i].xy);
    float r = min(uPlates[i].z, uPlates[i].w);
    c = mix(c, raw, smoothstep(0.7, -0.7, length(max(v - uPlates[i].zw + r, 0.0)) - r));
  }
  c += (hash(w + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(c, src.a);
}
`;
