// The painted backdrop of an Area brought to life (livingBackdrop.ts): one picture, drawn with its own trees bending, its clouds
// breathing, its waterfalls running and its far windmill turning, and its greens dressed for the season. Everything works in the
// picture's own px, so every skin of an Area (the same composition repainted) moves the same way.
import { NOISE, PRECISION } from './env/glslNoise';

export const MAX_REGIONS = 14;
export const MAX_FALLS = 3;

export const LIVING_FRAG = `#define SHADER_NAME LIVING_BACKDROP_FS
${PRECISION}
uniform sampler2D uMainSampler;
uniform vec2 uSize;
uniform float uTime;
uniform float uWind;
uniform float uDrift;
uniform vec3 uSeason;      // spring, autumn, winter: 0..1 each
uniform vec3 uBands;       // y where the open sky ends, y where the sea of clouds begins, how much of the zone tint the sky takes
uniform vec4 uRegions[${MAX_REGIONS}];  // centre, radii
uniform vec4 uMoves[${MAX_REGIONS}];    // kind (0 plant, 1 cloud, 2 floating thing), px, phase, unused
uniform vec4 uFalls[${MAX_FALLS}];      // x0, y0, x1, y1
uniform vec2 uMood;        // relief: how much deeper the folds are painted; night 0..1: the edges and the far below sink
uniform vec3 uMill;        // hub, reach of the sails (0 = none)
varying vec2 outTexCoord;
varying vec4 outTint;
${NOISE}
vec3 paint(vec2 p) { return texture2D(uMainSampler, clamp(p, vec2(0.5), uSize - 0.5) / uSize).rgb; }

// The sails painted on the tower are lifted off: sky beside them, the cap of the tower between them. One clean blade then turns.
vec3 mill(vec2 p, vec3 c) {
  vec2 q = p - uMill.xy;
  float r = length(q);
  if (r > uMill.z + 3.0) return c;
  vec3 sky = paint(vec2(uMill.x + (q.x < 0.0 ? -38.0 : 38.0) + q.x * 0.1, p.y));
  float mid = -0.1 * q.y;
  float cap = q.y < 1.0 ? 0.0 : 1.0 - smoothstep(0.5 * q.y - 0.6, 0.5 * q.y + 0.6, abs(q.x - mid));
  vec3 res = mix(sky, paint(uMill.xy + vec2(mid + (q.x - mid) * 0.35, q.y)), cap);
  res = mix(res, c, smoothstep(uMill.z + 1.0, uMill.z + 3.0, r));
  float turn = uTime * 0.42;
  for (int k = 0; k < 4; k++) {
    float a = turn + float(k) * 1.5708;
    vec2 axis = vec2(cos(a), sin(a));
    float along = dot(q, axis);
    float across = dot(q, vec2(-axis.y, axis.x));
    float wide = along < 8.0 ? 1.6 : 4.4;
    float on = smoothstep(wide + 0.5, wide - 0.5, abs(across)) * smoothstep(0.0, 1.0, along) * smoothstep(27.0, 26.0, along);
    vec2 own = vec2(0.682, -0.731);
    res = mix(res, paint(uMill.xy + own * along + vec2(0.731, 0.682) * across), on);
  }
  return mix(res, paint(uMill.xy), smoothstep(3.2, 2.2, r));
}

void main() {
  vec2 p = outTexCoord * uSize;
  vec2 d = vec2(0.0);
  float leaf = 0.0;
  for (int i = 0; i < ${MAX_REGIONS}; i++) {
    vec4 g = uRegions[i];
    if (g.z <= 0.0) break;
    vec2 v = (p - g.xy) / g.zw;
    float q = 1.0 - dot(v, v);
    if (q <= 0.0) continue;
    vec4 m = uMoves[i];
    if (m.x < 0.5) {
      float w = smoothstep(0.0, 0.55, q);
      float high = clamp(0.5 - 0.5 * v.y, 0.0, 1.0);
      float lean = uWind * 1.15 + sin(uTime * 1.5 + m.z + p.x * 0.012) * (0.2 + 0.45 * uWind);
      vec2 rustle = vec2(noise(p / 17.0 + vec2(uTime * 1.1, m.z)), noise(p / 17.0 + vec2(m.z, uTime * 1.3))) - 0.5;
      d += w * (vec2(lean * m.y * high, 0.0) + rustle * (1.2 + 3.2 * uWind) * (0.35 + 0.65 * high));
      leaf = max(leaf, w * smoothstep(43.0, 56.0, g.w)); // tall plants wear the season's crown; round low flowers it is a red stain on the grass
    } else if (m.x < 1.5) {
      d += v * g.zw * m.y * 0.01 * sin(uTime * 0.55 + m.z) * smoothstep(0.0, 0.7, q) * (1.0 - 0.5 * q);
    } else {
      d += vec2(sin(uTime * 0.31 + m.z) * 0.6, sin(uTime * 0.62 + m.z)) * m.y * smoothstep(0.0, 0.3, q);
    }
  }
  // Clouds of the open sky and of the sea below the land: slow, broad billows.
  float far = 1.0 - smoothstep(uBands.x - 90.0, uBands.x - 20.0, p.y);
  if (uMill.z > 0.0) far *= smoothstep(45.0, 110.0, length(p - uMill.xy));
  float sea = smoothstep(uBands.y, uBands.y + 60.0, p.y);
  float roll = max(far * 0.55, sea);
  if (roll > 0.0) {
    vec2 n = vec2(noise(p / 150.0 + vec2(-uTime * 0.06, uTime * 0.05)), noise(p / 130.0 + vec2(9.0 + uTime * 0.05, -uTime * 0.07))) - 0.5;
    d += n * vec2(22.0, 16.0) * roll;
  }
  vec2 at = p - d;
  vec3 c = paint(at);
  if (uMill.z > 0.0) c = mill(p, c);
  if (uMood.x > 0.0) {
    // Eight looks around on two rings: with fewer, every hard edge gets a ghost of itself beside it. Never in the open sky.
    vec3 around = paint(at + vec2(7.0, 3.0)) + paint(at + vec2(-3.0, 7.0)) + paint(at + vec2(-7.0, -3.0)) + paint(at + vec2(3.0, -7.0))
      + paint(at + vec2(10.0, 14.0)) + paint(at + vec2(-14.0, 10.0)) + paint(at + vec2(-10.0, -14.0)) + paint(at + vec2(14.0, -10.0));
    float fold = dot(c - around * 0.125, vec3(0.333));
    fold /= 1.0 + abs(fold) * 5.0;
    c *= 1.0 + fold * 3.4 * uMood.x * smoothstep(uBands.x - 90.0, uBands.x - 20.0, p.y);
  }
  float lum = dot(c, vec3(0.299, 0.587, 0.114));

  // Water falling: threads of light running down, foam where it lands.
  for (int i = 0; i < ${MAX_FALLS}; i++) {
    vec4 f = uFalls[i];
    if (f.z <= 0.0) break;
    vec2 v = (p - f.xy) / (f.zw - f.xy);
    float in1 = smoothstep(0.0, 0.18, v.x) * smoothstep(1.0, 0.82, v.x) * smoothstep(0.0, 0.08, v.y) * smoothstep(1.02, 0.92, v.y);
    if (in1 <= 0.0) continue;
    float run = noise(vec2(p.x * 0.42 + 3.0, p.y * 0.034 - uTime * 2.1)) * 0.6 + noise(vec2(p.x * 0.9, p.y * 0.09 - uTime * 3.4)) * 0.4;
    c += (smoothstep(0.5, 0.85, run) * 0.34 - smoothstep(0.5, 0.2, run) * 0.09) * in1 * (0.35 + 0.65 * c);
    float foam = smoothstep(0.7, 1.0, v.y) * smoothstep(0.45, 0.8, noise(vec2(p.x / 7.0, p.y / 7.0 + uTime * 1.4)));
    c = mix(c, vec3(1.0), foam * in1 * 0.35);
  }

  // Thin high clouds sailing over the open blue, behind everything painted.
  float blue = smoothstep(0.2, 0.4, (c.b - c.r) / max(c.b, 0.02)) * smoothstep(0.06, 0.14, c.b - c.g) * far;
  if (blue > 0.0) {
    vec2 q = vec2(p.x - uDrift * 0.4, p.y * 2.6) / 330.0;
    float veil = noise(q) * 0.5 + noise(q * 2.3 + 4.0) * 0.3 + noise(q * 5.1 + 11.0) * 0.2;
    c = mix(c, vec3(1.0), blue * smoothstep(0.46, 0.78, veil) * 0.62);
  }

  // The season dresses what is painted green; skins of another colour keep it.
  float dressed = uSeason.x + uSeason.y + uSeason.z;
  if (dressed > 0.0) {
    float green = smoothstep(-0.1, 0.0, c.g - c.r) * smoothstep(0.06, 0.2, c.g - c.b);
    float patch1 = noise(at / 46.0) * 0.6 + noise(at / 19.0 + 5.0) * 0.4;
    vec3 bloom = mix(vec3(1.0, 0.7, 0.82), vec3(1.0, 0.86, 0.92), noise(at / 13.0)) * (0.42 + 0.72 * lum);
    c = mix(c, bloom, uSeason.x * green * leaf * smoothstep(0.42, 0.62, patch1) * 0.78);
    vec3 meadow = mix(vec3(1.0, 0.86, 0.42), vec3(0.96, 0.74, 0.36), patch1) * (0.2 + 1.1 * lum);
    vec3 crown = mix(mix(vec3(1.0, 0.72, 0.24), vec3(0.98, 0.5, 0.2), smoothstep(0.3, 0.55, patch1)), vec3(0.86, 0.32, 0.22), smoothstep(0.55, 0.78, patch1)) * (0.22 + 1.2 * lum);
    c = mix(c, mix(meadow, crown, leaf), uSeason.y * green * mix(0.6, 0.86, max(leaf, patch1)));
    vec3 snow = mix(vec3(0.5, 0.63, 0.82), vec3(0.97, 0.985, 1.0), smoothstep(0.22, 0.86, lum + (patch1 - 0.5) * 0.12));
    float lies = green * (0.62 + 0.38 * smoothstep(0.3, 0.6, lum));
    // Sills, posts and paths are only dusted.
    float dust = (1.0 - green) * smoothstep(0.6, 0.82, lum) * smoothstep(0.02, 0.14, c.r - c.b) * smoothstep(0.25, 0.5, patch1) * smoothstep(uBands.x - 40.0, uBands.x + 10.0, p.y);
    c = mix(c, snow, uSeason.z * clamp(lies * 0.94 + dust * 0.8, 0.0, 1.0));
  }
  float under = smoothstep(uBands.x - 60.0, uBands.x + 30.0, p.y) * (1.0 - sea);
  vec3 tint = mix(vec3(1.0), outTint.bgr, mix(uBands.z, 0.6, under) * (1.0 - 0.75 * uSeason.z));
  if (uMood.y > 0.0) {
    // Moonlight falls on the middle of the land; the rim, the sides and the sea of clouds sink into violet dusk.
    vec2 v = (p - uSize * vec2(0.5, 0.42)) / (uSize * vec2(0.62, 0.66));
    float sink = smoothstep(0.35, 1.15, dot(v, v)) * under + 0.35 * sea;
    c *= mix(vec3(1.0), vec3(0.5, 0.46, 0.62), clamp(sink, 0.0, 1.0) * uMood.y);
  }
  gl_FragColor = vec4(clamp(c, 0.0, 1.0) * tint * outTint.a, outTint.a);
}
`;
