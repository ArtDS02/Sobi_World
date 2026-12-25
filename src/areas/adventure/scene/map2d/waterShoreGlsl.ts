// What the water layer adds by the kind of water (logic/map2d/fxPresets.ts), a block of the water shader (waterPipeline.ts).
// It runs after the ripples and the fall and changes `rgb`. Sea and lake: foam that laps on the shore (where the picture's
// alpha ends) and sparkles. Lava: its own painted veins flare in slow waves. Cloud: it drifts on the wind, and lightning lights the
// painted billows from inside. What lava and cloud add dies away well inside the mask (deepIn): the mask's rim is often a straight
// cut through the painting, and light that stops there would draw it.
import type { WaterKind } from '../../logic/map2d/fxPresets';

export const WATER_KIND_CODE: Record<WaterKind, number> = { stream: 0, sea: 1, lake: 2, lava: 3, cloud: 4 };

export const SHORE_FUNCTIONS = `// The share of water on a circle of radius r: 1 in open water, less the nearer the shore.
float ringAlpha(vec2 p, float r) {
  float d = r * 0.7071;
  return (alphaAt(p + vec2(r, 0.0)) + alphaAt(p - vec2(r, 0.0)) + alphaAt(p + vec2(0.0, r)) + alphaAt(p - vec2(0.0, r))
    + alphaAt(p + vec2(d, d)) + alphaAt(p - vec2(d, d)) + alphaAt(p + vec2(d, -d)) + alphaAt(p - vec2(d, -d))) * 0.125;
}
// 0 at the mask's rim, 1 well inside it, along a wandering line.
float deepIn(vec2 p, float size) {
  vec2 q = p + (vec2(noise(p / 21.0), noise(p / 21.0 + 5.3)) - 0.5) * size * 0.45;
  return smoothstep(0.5, 0.98, (alphaAt(p) + ringAlpha(q, size * 0.3) + ringAlpha(q, size * 0.65) + ringAlpha(q, size)) * 0.25);
}
// Straight pieces from one random height to the next.
float jag(float x) { return mix(hash(vec2(floor(x), 2.9)), hash(vec2(floor(x) + 1.0, 2.9)), fract(x)); }`;

export const SHORE_BLOCK = `  float turnS = uLoop * 6.28318;
  if (uKind > 0.5 && uKind < 2.5) {
    float calm = uKind > 1.5 ? 0.6 : 1.0;
    // Broken up, so the shore line never reads as a drawn outline.
    vec2 jog = (vec2(noise(p / 17.0), noise(p / 17.0 + 9.1)) - 0.5) * 9.0;
    float near = clamp((1.0 - ringAlpha(p + jog, 9.0)) * 1.5, 0.0, 1.0);
    float mid = clamp((1.0 - ringAlpha(p + jog, 22.0)) * 1.3, 0.0, 1.0);
    float far = clamp((1.0 - ringAlpha(p + jog, 38.0)) * 1.3, 0.0, 1.0);
    float close = near * 0.5 + mid * 0.3 + far * 0.2;
    if (close > 0.01) {
      // Two lines of surf rolling in toward the shore, each stretch of coast on its own moment.
      float shift = noise(p / 130.0 + 3.7) * 1.6;
      float wave = fract(close * 2.2 - uLoop * 3.0 + shift);
      float line = smoothstep(0.62, 0.86, wave) * (1.0 - smoothstep(0.88, 1.0, wave)) * smoothstep(0.04, 0.22, close);
      float lace = smoothstep(0.16, 0.6, near) * (0.6 + 0.4 * sin(turnS * 3.0 + noise(p / 60.0) * 9.0));
      float grain = smoothstep(0.28, 0.72, noise(p / 6.5 + vec2(sin(turnS * 2.0), cos(turnS * 2.0)) * 0.6) * 0.65 + noise(p / 2.8) * 0.35);
      float foam = clamp(line * 0.85 + lace * 0.75, 0.0, 1.0) * (0.35 + 0.65 * grain) * calm;
      rgb = mix(rgb, vec3(0.93, 0.98, 0.96) * min(light + 0.25, 1.0), foam * smoothstep(0.35, 0.8, here.a));
    }
    // Sparkles: a short glint lying on the water that lights and dies, one at most in each square.
    vec2 g = floor(p / 50.0);
    vec2 at = (g + 0.2 + 0.6 * vec2(hash(g), hash(g + 17.3))) * 50.0;
    float twinkle = pow(max(0.0, sin(turnS * (2.0 + floor(hash(g + 5.1) * 3.0)) + hash(g + 2.2) * 6.28318)), 7.0);
    vec2 q = abs(p - at);
    float star = max(0.0, 1.0 - length(q * vec2(0.24, 1.0)) / 1.7);
    rgb += vec3(0.85, 0.96, 1.0) * min(star, 1.0) * twinkle * inner * 0.85 * calm * step(0.25, hash(g + 8.8));
  } else if (uKind > 2.5 && uKind < 3.5) {
    // The bright veins of the painting itself, flaring one stretch after another; the dark crust between them barely heaves.
    float vein = smoothstep(0.16, 0.5, rgb.g) * step(rgb.b * 1.3, rgb.r);
    float wave = 0.5 + 0.5 * sin(turnS * 3.0 + noise(p / 95.0) * 14.0);
    rgb *= 1.0 + deep * 0.16 * (noise(p / 80.0 + vec2(sin(turnS), cos(turnS)) * 0.7) - 0.5);
    rgb += vec3(0.42, 0.27, 0.06) * vein * wave * wave * deep;
  } else if (uKind > 3.5) {
    float crest = smoothstep(0.2, 0.62, dot(rgb, vec3(0.3, 0.59, 0.11)));
    // Slow light and shade over the billows as they pass.
    rgb *= 1.0 + deep * 0.3 * (noise(p / 120.0 + vec2(sin(turnS), cos(turnS)) * 1.1) - 0.5);
    // One flash per square each loop, at its own moment and place: never more than a few a second on screen.
    vec2 g = floor(p / 270.0);
    float flash = 0.0;
    float bolt = 0.0;
    for (int i = -1; i <= 1; i++) {
      for (int j = -1; j <= 1; j++) {
        vec2 c = g + vec2(float(i), float(j));
        float t = fract(uLoop + hash(c + 3.3)) * 8.0;
        float beat = smoothstep(0.0, 0.07, t) * (1.0 - smoothstep(0.1, 0.24, t)) * 0.7 + smoothstep(0.26, 0.32, t) * exp(-max(0.0, t - 0.34) * 3.2);
        if (beat < 0.004 || t > 2.2) continue;
        vec2 off = p - (c + vec2(hash(c), hash(c + 7.7))) * 270.0;
        float reach = max(0.0, 1.0 - length(off / vec2(1.45, 1.0)) / 180.0);
        flash += beat * reach * reach;
        // A thin forked thread in the heart of it, gone at once.
        float turn = hash(c + 11.9) * 1.6 - 0.8;
        vec2 q = vec2(off.x * cos(turn) + off.y * sin(turn), off.y * cos(turn) - off.x * sin(turn));
        float seed = hash(c + 5.5) * 90.0;
        float line = q.y - (jag(q.x / 31.0 + seed) - 0.5) * 34.0 - (jag(q.x / 11.0 + seed) - 0.5) * 15.0 - (jag(q.x / 4.0 + seed) - 0.5) * 5.0;
        float fork = line - max(0.0, q.x - 8.0) * 0.8 - (jag(q.x / 13.0 - seed) - 0.5) * 16.0;
        float ends = 1.0 - smoothstep(38.0, 105.0, abs(q.x));
        float thread = exp(-abs(line) / 1.4) + step(8.0, q.x) * 0.6 * exp(-abs(fork) / 0.9);
        bolt += thread * ends * smoothstep(0.3, 0.75, beat);
      }
    }
    rgb += (vec3(0.6, 0.58, 1.0) * min(flash * 1.25, 1.0) * (0.2 + 1.1 * crest) + vec3(0.85, 0.85, 1.0) * min(bolt, 1.0) * 1.1) * deep;
  }`;
