// The painted backdrop of the Aquarium brought to life: plants sway, the water line ripples, beams and a net of light play on the
// bottom, the sea glints and takes the rain, the season colours the leaves, the hour changes the light (a deep moonlit blue in which
// corals and lanterns glow), and dirt rolls in as clouds. Drawn behind the fish.
import { MAX_LIGHTS, MAX_SWAY, WATER_COMMON } from './waterCommonGlsl';

export const WATER_BACK_FRAG = `#define SHADER_NAME AQ_BACK_FS
${WATER_COMMON}
uniform vec3 uAirSky;
uniform vec3 uAirLand;
uniform vec3 uDuskTop;
uniform vec3 uDuskLow;
uniform vec4 uSway[${MAX_SWAY}];      // left, top, right, bottom
uniform vec4 uSwayHow[${MAX_SWAY}];   // px, kind 0 rooted 1 hanging 2 drifting, phase, 1 = in the water
uniform vec4 uLamps[${MAX_LIGHTS}];
uniform vec4 uLampTints[${MAX_LIGHTS}];

vec2 swayAt(vec2 b) {
  vec2 d = vec2(0.0);
  for (int i = 0; i < ${MAX_SWAY}; i++) {
    vec4 r = uSway[i];
    vec4 how = uSwayHow[i];
    if (how.x <= 0.0) break;
    vec2 u = (b - r.xy) / (r.zw - r.xy);
    if (u.x < 0.0 || u.x > 1.0 || u.y < 0.0 || u.y > 1.0) continue;
    float side = smoothstep(0.0, 0.2, u.x) * smoothstep(1.0, 0.8, u.x);
    if (how.y > 1.5) {
      float w = side * smoothstep(0.0, 0.3, u.y) * smoothstep(1.0, 0.7, u.y) * how.x;
      d += w * vec2(sin(uTime * 0.21 + how.z), 0.75 * sin(uTime * 0.29 + how.z) + 0.5 * u.x * sin(uTime * 0.8 - u.x * 4.0));
      continue;
    }
    float free = how.y > 0.5 ? u.y * smoothstep(1.0, 0.88, u.y) : pow(1.0 - u.y, 1.25) * smoothstep(0.0, 0.1, u.y);
    float pace = mix(1.7, 1.0, how.w);
    float push = mix(0.35 + 1.1 * uFx.z, 1.0, how.w);
    float phase = uTime * pace + how.z + b.x * 0.012 - free * 2.0;
    d.x += side * free * how.x * push * (sin(phase) + 0.35 * sin(phase * 2.1 + b.x * 0.03));
    d.y += side * free * how.x * 0.18 * cos(phase * 1.3);
  }
  return d * uFx.y;
}

// Rings of rain on the far water, flat as the sea is.
float rainRings(vec2 p, float cell, float salt) {
  vec2 q = p / cell + salt * 5.1;
  vec2 id = floor(q);
  float own = hash(id + salt);
  float beat = uTime * (0.8 + 0.4 * own) + own * 9.0;
  float age = fract(beat);
  vec2 at = (hash2(id + floor(beat) * 1.7 + salt) - 0.5) * 0.5;
  float d = length(fract(q) - 0.5 - at) * cell;
  return smoothstep(1.9, 0.2, abs(d - 2.0 - age * cell * 0.25)) * (1.0 - age) * (1.0 - age);
}

void main() {
  vec2 b = outTexCoord * vec2(1800.0, 900.0);
  float under = inWater(b);
  vec2 d = swayAt(b);
  // The whole water bends the picture a little; the painted line rides the ripples.
  d.x += under * 1.1 * uFx.y * sin(b.y * 0.05 + uTime * 1.2);
  if (uSurf.w < 0.5 && (uGlass.z <= 0.0 || abs(b.x - uGlass.x) < uGlass.z * 0.94)) d.y += ripple(b.x) * exp(-sq((b.y - uSurf.x) / 20.0));
  vec3 c = texture2D(uMainSampler, clamp((b - d) / vec2(1800.0, 900.0), vec2(0.001), vec2(0.999))).rgb;
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  float dark = uHour.x;
  float gold = uHour.y;

  // Light of the painted lamps and of glowing animals.
  vec3 lampTint = vec3(0.0);
  float lamp = 0.0;
  if (dark > 0.02) {
    for (int i = 0; i < ${MAX_LIGHTS}; i++) {
      vec4 l = uLamps[i];
      if (l.z <= 0.0) break;
      vec2 v = (b - l.xy) / l.z;
      float r2 = dot(v, v);
      if (r2 >= 1.0) continue;
      float g = (1.0 - r2) * (1.0 - r2) * l.w;
      lampTint += uLampTints[i].rgb * g;
      lamp += g;
    }
    lampTint /= max(lamp, 0.001);
    lamp = min(lamp, 1.0);
  }

  vec3 air = c;
  if (under < 1.0) {
    float h = uSurf.y;
    float blue = smoothstep(0.16, 0.36, (c.b - c.r) / max(c.b, 0.02)) * step(c.g, c.b * 1.04);
    float land = smoothstep(h - 3.0, h + 3.0, b.y);
    // Leaves follow the season.
    float leaf = smoothstep(0.02, 0.14, c.g - c.b) * smoothstep(-0.05, 0.06, c.g - c.r) * step(uSurf.w, 0.5);
    if (uSeason.x > 0.0) {
      float turn = 0.45 + 0.55 * noise(b / 70.0);
      air = mix(air, vec3(1.3, 0.82, 0.3) * (0.22 + 0.85 * lum) * mix(vec3(1.0), vec3(1.0, 0.68, 0.7), smoothstep(0.55, 0.8, noise(b / 46.0 + 9.0))), leaf * turn * uSeason.x * 0.85);
    }
    if (uSeason.y > 0.0) {
      float lies = smoothstep(0.42, 0.72, lum + 0.28 * (noise(b / 24.0) - 0.5));
      air = mix(air, mix(vec3(dot(air, vec3(0.333))), air, 0.5), leaf * uSeason.y * 0.8);
      air = mix(air, vec3(0.93, 0.97, 1.0) * (0.66 + 0.42 * lum), max(leaf, 0.55 * smoothstep(0.62, 0.78, lum) * (1.0 - blue) * step(h * 0.6, b.y)) * lies * uSeason.y * 0.85);
    }
    if (uSeason.z > 0.0) air += vec3(0.05, 0.04, -0.01) * leaf * uSeason.z;
    if (uSeason.w > 0.0) {
      vec2 v = b - vec2(uLight.x + 60.0, h + 150.0);
      float k = (length(v) - 470.0) / 52.0;
      vec3 bow = clamp(vec3(1.0 - abs(k - 0.75) * 1.7, 1.0 - abs(k) * 1.6, 1.0 - abs(k + 0.7) * 1.6), 0.0, 1.0);
      bow.r += 0.35 * clamp(1.0 - abs(k + 0.95) * 3.0, 0.0, 1.0);
      air += bow * smoothstep(1.25, 0.5, abs(k)) * uSeason.w * 0.4 * (1.0 - land) * (0.25 + 0.75 * blue) * smoothstep(h, h - 90.0, b.y);
    }
    // Sunrise and sunset colour the open sky and its mirror; a sky already painted at sunset keeps its own.
    if (gold > 0.0 && uLight.z <= 0.0) {
      float down = clamp(b.y / max(h, 1.0), 0.0, 1.0);
      vec3 glow = mix(uDuskTop, uDuskLow, down * down);
      air = mix(air, glow * (0.5 + 0.55 * lum), gold * blue * mix(0.85, 0.38, land));
      air *= mix(vec3(1.0), vec3(1.05, 0.94, 0.86), gold);
    }
    // Rain takes the sun off the whole sky and shore.
    air = mix(air, vec3(0.8, 0.88, 0.98) * dot(air, vec3(0.299, 0.587, 0.114)), uHour.z * 0.5 * smoothstep(0.0, 0.8, uHour.z));
    float sea = land * blue;
    if (uLight.z > 0.0) sea = land * smoothstep(uSurf.x + 4.0, uSurf.x - 6.0, b.y) * step(500.0, b.x) * step(b.x, 1300.0);
    // The world's evening light is strong: what already took the colour of the evening takes less of it.
    air *= mix(mix(uAirSky, uAirLand, smoothstep(h - 60.0, h + 40.0, b.y)), vec3(1.0), gold * mix(0.4, 0.85, blue));
    if (uLight.z > 0.0 && dark > 0.0) {
      // The painted sun sets and the moon stands in its place.
      vec2 v = (b - uLight.xy) / uLight.z;
      float r = length(v);
      float sky = 1.0 - land;
      vec3 nightSky = air * 0.62 + vec3(0.03, 0.045, 0.13);
      air = mix(air, mix(nightSky, vec3(dot(nightSky, vec3(0.4))) * vec3(0.75, 0.9, 1.5), 0.55 + 0.35 * exp(-r * 0.3)), dark * 0.85);
      air += vec3(0.42, 0.52, 0.85) * exp(-max(0.0, r - 1.0) * 0.75) * 0.5 * dark * mix(0.4, 1.0, sky);
      air = mix(air, vec3(1.0, 0.93, 0.76) * (0.99 - 0.13 * smoothstep(0.45, 0.7, noise(v * 1.7 + 4.2))), smoothstep(1.03, 0.96, r) * dark * sky);
    }
    if (sea > 0.01) {
      float k = clamp((b.y - h) / max(1.0, uSurf.x - h), 0.0, 1.4);
      float near = 14.0 + 44.0 * k;
      float g = smoothstep(0.66, 0.9, noise(vec2(b.x / near + sin(uTime * 0.4) * 0.5, b.y / (2.6 + 6.0 * k) + uTime * 0.7)) * 0.7 + 0.3 * noise(vec2(b.x / near * 2.3 - uTime * 0.5, b.y / 5.0)));
      float column = exp(-sq((b.x - uLight.x) / (46.0 + 130.0 * k)));
      vec3 shine = mix(mix(vec3(1.0, 1.0, 0.94), vec3(1.0, 0.78, 0.5), gold), vec3(0.72, 0.82, 1.0), dark);
      air += shine * g * sea * (0.16 + 0.55 * column * mix(1.0, 1.1 * uLight.w, dark)) * (1.0 - 0.75 * uHour.z) * max(uFx.x, 0.35);
      if (uHour.z > 0.0) {
        vec2 p = vec2((b.x - 900.0) / (0.45 + 0.75 * k), (b.y - h) / (0.16 + 0.2 * k));
        air += vec3(0.75, 0.86, 0.95) * (rainRings(p, 58.0, 1.0) + rainRings(p + 27.0, 41.0, 2.0)) * uHour.z * uFx.x * sea * 0.42 * mix(1.0, 0.6, dark);
      }
    }
    air = mix(air, c * lampTint * 1.08, lamp);
  }

  vec3 deep = c;
  if (under > 0.0) {
    float down = depthAt(b.y);
    float dirt = dirtAt(b);
    float clear = uHour.w;
    float ground = smoothstep(uSurf.z - 26.0, uSurf.z + 40.0, b.y);
    // Clear water keeps its colours: a touch richer, cooler and darker with depth.
    deep = mix(vec3(lum), deep, 1.1);
    deep *= mix(vec3(1.05, 1.05, 1.03), mix(vec3(0.84, 0.91, 0.98), vec3(1.0, 0.98, 0.96), ground), min(down, 1.0));
    deep *= mix(vec3(1.0), vec3(1.0, 0.9, 0.9), gold);
    deep = mix(deep, deep * vec3(0.8, 0.88, 0.95), uHour.z * 0.7 * (1.0 - 0.6 * uSurf.w));
    deep *= mix(vec3(1.0), vec3(0.95, 0.99, 1.04), uSeason.y);

    vec3 sun = mix(vec3(1.0, 0.98, 0.84), vec3(1.0, 0.72, 0.5), gold);
    vec3 night = mix(deep, vec3(dot(deep, vec3(0.333))), 0.3) * mix(vec3(0.36, 0.5, 0.74), vec3(0.2, 0.29, 0.5), min(down, 1.0) * (1.0 - 0.45 * ground)) + vec3(0.0, 0.01, 0.04);
    // Pink and violet corals keep a light of their own, breathing.
    float coral = smoothstep(0.1, 0.32, max(c.r - c.g, 0.55 * (c.b - c.g) * step(c.g, c.r + 0.02))) * smoothstep(0.35, 0.6, lum) * (1.0 - 0.7 * smoothstep(0.03, 0.12, c.g - c.b));
    float breath = 0.6 + 0.4 * sin(uTime * 0.7 + b.x * 0.013 + b.y * 0.009);
    night = mix(night, deep * vec3(0.95, 0.74, 1.05), coral * (0.3 + 0.3 * breath));
    night = mix(night, c * lampTint * 1.05, lamp * 0.9);
    vec3 lit = mix(deep, night, dark);

    float ray = beams(b) * uFx.x * clear;
    vec3 rayTint = mix(sun, vec3(0.5, 0.68, 0.95) * uLight.w, dark);
    lit += rayTint * (1.0 - 0.7 * lit) * ray * mix(0.42, 0.34, dark) * (1.0 + 0.5 * dirt);

    // Light through the waves lies on the sand and, fainter, on everything that faces up.
    if (uFx.x > 0.0 && ground > 0.0) {
      float z = (b.y - uSurf.z + 60.0) / 300.0;
      vec2 p = vec2((b.x - 900.0) / (120.0 * (z + 0.6)), -5.0 / (z + 0.6));
      p += 0.22 * vec2(noise(p * 1.7 + uTime * 0.1), noise(p * 1.7 + 8.0 - uTime * 0.1));
      float web = net(p, 15.0);
      lit += lit * (1.0 - 0.8 * lit) * rayTint * web * ground * uFx.x * clear * mix(0.62, 0.85, dark) * (1.0 - 0.7 * dirt) * (1.0 - 0.9 * lamp) * (1.0 - 0.45 * smoothstep(0.0, 1.0, z - 0.4));
    }
    // The bright skin of the water seen from the side.
    if (uSurf.w < 0.5) {
      float skin = exp(-sq((b.y - uSurf.x - 3.0 - ripple(b.x)) / 3.4)) * (0.3 + 0.7 * noise(vec2(b.x / 60.0 - uTime * 0.35, 2.0)));
      lit += mix(vec3(0.8, 0.95, 0.95), vec3(0.4, 0.55, 0.85), dark) * skin * 0.34;
    }
    if (dirt > 0.01) {
      float cloud = murkCloud(b, 330.0, 9.0) * 0.65 + murkCloud(b + 400.0, 150.0, -13.0) * 0.35;
      vec3 brew = mix(vec3(0.36, 0.42, 0.17), vec3(0.62, 0.62, 0.3), cloud) * mix(vec3(1.0), vec3(0.24, 0.34, 0.42), dark) * mix(vec3(1.0), vec3(1.05, 0.88, 0.75), gold);
      brew += rayTint * ray * 0.25;
      float thick = dirt * (0.2 + 0.55 * cloud) * (0.75 + 0.35 * min(down, 1.0));
      lit = mix(lit, brew, clamp(thick, 0.0, 0.78) * (1.0 - 0.6 * lamp * dark));
    }
    deep = lit;
  }
  c = mix(air, deep, under);
  c += (hash(b + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}
`;
