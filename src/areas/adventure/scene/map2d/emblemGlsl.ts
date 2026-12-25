// Blocks of the effects' shader (fxGlsl.ts) for what is lit on a puzzle stone or a shrine. The light comes from a painting: the
// marks a stone lights up (fxBake.ts: its lit picture minus its unlit one), the shrine's crystal, or the ring of carved marks
// (fxTextures.ts), drawn flat on the ground, that light one after another.
export const EMBLEM_FUNCTIONS = `// The marks that shine (the picture holds nothing else), and their light spread "r" px round.
vec3 bloom(vec2 uv, float r) {
  vec2 d = r / uSize;
  return (pic(uv + vec2(d.x, 0.0)).rgb + pic(uv - vec2(d.x, 0.0)).rgb + pic(uv + vec2(0.0, d.y)).rgb + pic(uv - vec2(0.0, d.y)).rgb
    + pic(uv + d * 0.707).rgb + pic(uv - d * 0.707).rgb + pic(uv + vec2(d.x, -d.y) * 0.707).rgb + pic(uv + vec2(-d.x, d.y) * 0.707).rgb) * 0.125;
}`;

export const EMBLEM_BLOCK = `  } else if (uMode < 5.5) {
    // A puzzle's light. uStrength 1: lit, it burns and spills over the stone; less: unlit, the same marks slowly come and go.
    bool burns = uStrength > 0.9;
    vec2 wob = (vec2(noise(px / 7.0 + vec2(0.0, t * 2.4)), noise(px / 7.0 + vec2(9.0, t * 2.1))) - 0.5) * (burns ? 2.4 : 0.0);
    vec3 mark = pic(uv + wob / uSize).rgb;
    vec3 spill = bloom(uv, 3.0) * 0.5 + bloom(uv, 8.0) * 0.6 + bloom(uv, 16.0) * 0.7;
    if (burns) {
      float beat = 0.8 + 0.14 * sin(t * 2.3) + 0.16 * noise(vec2(t * 3.1, 1.0));
      res = vec4((mark * 0.5 + vec3(1.0, 0.97, 0.88) * dot(mark, vec3(0.333)) * 0.2 + spill * 0.85) * beat, 0.0);
    } else {
      float beat = 0.1 + 0.9 * pow(0.5 + 0.5 * sin(t * 2.5), 1.4);
      res = vec4((mark * 0.8 + spill * 0.35) * uStrength * beat, 0.0);
    }
  } else if (uMode < 6.5) {
    // The ring on the ground (picture: red = the carving, green = the same blurred). Unlit it is a dark groove with a pale lower
    // lip; then mark after mark fills with the shrine's colour, going round, and dies down slowly behind.
    float ink = own.r;
    float part = fract((atan(q.y, q.x) / 6.28318 + 0.25) * 8.0);
    float glow = own.g * mix(1.0, smoothstep(0.0, 0.22, min(part, 1.0 - part)), smoothstep(0.6, 0.72, r) * (1.0 - smoothstep(0.86, 0.96, r)));
    float lip = max(0.0, pic(uv - vec2(1.6, 2.2) / uSize).r - ink);
    float turn = fract(atan(q.y, q.x) / 6.28318 + 0.25);
    float inMarks = smoothstep(0.67, 0.7, r) * (1.0 - smoothstep(0.88, 0.91, r));
    float place = mix(turn, (floor(turn * 8.0) + 0.5) / 8.0, inMarks);
    float since = fract(t * 0.16 - place);
    float lead = smoothstep(0.0, 0.05, since) * exp(-since * 3.6);
    float fill = (0.1 + 1.0 * lead) * mix(0.42, 1.0, inMarks);
    vec3 light = (uColorA * (ink * 0.85 + glow * 1.0) + uColorB * ink * lead * 0.45) * fill;
    float dark = max(ink, glow * 0.35) * 0.5 * (1.0 - 0.6 * lead * inMarks);
    res = vec4(vec3(0.1, 0.06, 0.09) * dark + light + vec3(0.9, 0.82, 0.7) * lip * 0.16, dark);
  } else {
    // The shrine: its green stone glows from inside and a gleam passes over it; the carved gold beneath answers.
    float gem = smoothstep(0.06, 0.2, own.g - own.r) * step(uv.y, 0.4) * smoothstep(0.72, 0.95, own.a);
    float gleam = exp(-pow((fract((px.x + px.y) / 90.0 - t * 0.35) - 0.5) * 8.0, 2.0));
    float halo = 0.0;
    for (int k = 0; k < 8; k++) {
      vec2 at = uv + vec2(cos(float(k) * 0.7854), sin(float(k) * 0.7854)) * 9.0 / uSize;
      vec4 c = pic(at);
      halo += smoothstep(0.06, 0.2, c.g - c.r) * step(at.y, 0.4) * 0.125;
    }
    float beat = 0.6 + 0.4 * sin(t * 1.8);
    float carved = smoothstep(0.22, 0.36, own.r - own.b) * smoothstep(0.3, 0.45, uv.y) * (1.0 - smoothstep(0.62, 0.72, uv.y)) * smoothstep(0.72, 0.95, own.a);
    res = vec4(uColorA * (gem * (0.25 + 0.3 * beat + 0.55 * gleam) + halo * (1.0 - gem * 0.6) * 0.5 * beat) + vec3(1.0, 0.75, 0.35) * carved * 0.4 * (1.0 - beat * 0.7), 0.0);
  }`;
