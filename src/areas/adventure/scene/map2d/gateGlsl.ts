// The energy of a gate that bars the way (a block of the effects' shader, fxGlsl.ts), made of the gate's own painting: its solid
// part (alpha near 1; the shadow under it is thinner), its dark seams, its bright strokes and its outline. Each element
// moves or lights those, and breathes a wisp of its colour off the outline; nothing is laid over as a shape of its own.
// uElement: 0 fire, 1 water, 2 nature, 3 earth, 4 dark, 5 metal, 6 lightning, 7 light (logic/map2d/fxSpots.ts ELEMENTS).
export const GATE_FUNCTIONS = `float solid(vec2 uv) { return smoothstep(0.72, 0.95, pic(uv).a); }
float luma(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
// The share of solid painting round a point.
float around(vec2 uv, float r) {
  vec2 d = r / uSize;
  return (solid(uv + vec2(d.x, 0.0)) + solid(uv - vec2(d.x, 0.0)) + solid(uv + vec2(0.0, d.y)) + solid(uv - vec2(0.0, d.y))
    + solid(uv + d * 0.707) + solid(uv - d * 0.707) + solid(uv + vec2(d.x, -d.y) * 0.707) + solid(uv + vec2(-d.x, d.y) * 0.707)) * 0.125;
}
// Cracks of broken rock: how far "p" is from the border between two of the uneven cells round it (0 on the border).
vec2 cellPoint(vec2 i) { return 0.15 + 0.7 * vec2(hash(i + 3.1), hash(i + 27.7)); }
float crackAt(vec2 p) {
  vec2 q = p + (vec2(noise(p * 2.3), noise(p * 2.3 + 9.0)) - 0.5) * 0.55;
  vec2 i = floor(q);
  float one = 9.0;
  float two = 9.0;
  vec2 a = vec2(0.0);
  vec2 b = vec2(1.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = i + vec2(float(x), float(y));
    vec2 to = c + cellPoint(c) - q;
    float d = length(to);
    if (d < one) { two = one; b = a; one = d; a = to; } else if (d < two) { two = d; b = to; }
  }
  return dot(0.5 * (a + b), normalize(b - a + 0.0001));
}
// The dark lines somebody painted into the stones, at a point.
float painted(vec2 uv) { vec4 c = pic(uv); return (1.0 - smoothstep(0.09, 0.2, luma(c.rgb))) * smoothstep(0.72, 0.95, c.a); }
float jag(float x) { return mix(hash(vec2(floor(x), 2.9)), hash(vec2(floor(x) + 1.0, 2.9)), fract(x)); }`;

export const GATE_BLOCK = `    bool curtain = uMode < 2.5;
    float e = uElement;
    float body = solid(uv);
    // The light painted on the ground under a metal gate or a net is no part of it: it stays as soft as it is painted.
    if (e > 4.5 && e < 6.5) body *= 1.0 - smoothstep(uFoot, uFoot + 0.05, uv.y);
    vec2 d = abs(q);
    float within = (1.0 - smoothstep(0.86, 1.02, d.x)) * (1.0 - smoothstep(0.86, 1.02, d.y));
    vec2 five = vec2(4.0) / uSize;
    float near = (luma(pic(uv + vec2(five.x, 0.0)).rgb) + luma(pic(uv - vec2(five.x, 0.0)).rgb) + luma(pic(uv + vec2(0.0, five.y)).rgb) + luma(pic(uv - vec2(0.0, five.y)).rgb)) * 0.25;
    float bright = luma(own.rgb);
    float seam = smoothstep(0.012, 0.09, near - bright) * body;
    float crest = smoothstep(0.012, 0.09, bright - near) * body;
    // Off the outline: wisps that climb and thin out; none under the feet, where the shadow lies.
    float above = 1.0 - smoothstep(uFoot - 0.1, uFoot + 0.02, uv.y);
    vec2 climb = vec2(sin(px.y / 15.0 + t * 1.6) * 2.5, 0.0) / uSize;
    float rim = around(uv + climb + vec2(0.0, 2.0) / uSize, 5.0) * 0.55 + around(uv + climb + vec2(0.0, 6.0) / uSize, 13.0) * 0.45;
    float wisp = 0.35 + 0.9 * smoothstep(0.3, 0.75, fbm(vec2(px.x / 15.0, px.y / 24.0 + t * 0.9)));
    float aura = smoothstep(0.02, 0.75, rim) * wisp * (1.0 - body) * above;
    float beat = 0.72 + 0.28 * sin(t * 2.0);
    vec3 lit = vec3(0.0);
    vec4 moved = vec4(0.0);
    float shows = 0.0;
    if (e < 0.5) {
      // Fire licks up from the thorns: a flame stands where there is something burning a little below it.
      float n = fbm(vec2(px.x / 9.0, px.y / 17.0 + t * 2.6));
      float m = noise(vec2(px.x / 23.0 + 7.0, t * 1.5));
      float sway = (noise(vec2(px.y / 11.0 + t * 2.2, px.x / 40.0)) - 0.5) * 9.0;
      float lick = 0.0;
      for (int k = 1; k <= 5; k++) {
        float up = float(k) * (3.0 + 5.0 * m);
        lick = max(lick, solid(uv + vec2(sway * float(k) * 0.2, up) / uSize) * (1.0 - float(k) * 0.17));
      }
      float flame = smoothstep(0.42, 0.78, n * 0.75 + lick * 0.42) * lick * above;
      float ember = seam * smoothstep(0.35, 0.75, fbm(px / 16.0 + vec2(0.0, t * 0.7)));
      float heat = flame * (1.0 - body * 0.55);
      lit = mix(vec3(1.0, 0.3, 0.05), vec3(1.0, 0.82, 0.35), smoothstep(0.35, 0.95, heat)) * heat * 0.95 + vec3(1.0, 0.42, 0.08) * (ember * 0.75 + crest * 0.14 * beat + aura * 0.14);
    } else if (e < 1.5) {
      // Water: the painted sheet falls, bright threads run in it, foam at its foot.
      moved = streamed(uv, vec2(0.0, 30.0), 1.1);
      float n = noise(vec2(px.x / 4.0, px.y / 30.0 - t * 3.0));
      float foam = smoothstep(0.72, 1.0, q.y) * smoothstep(0.35, 0.75, noise(vec2(px.x / 6.0 + sin(t * 2.0), px.y / 5.0 - t * 2.4)));
      shows = within * smoothstep(0.02, 0.12, max(own.b, own.g) - own.r);
      lit = uColorA * shows * (smoothstep(0.58, 0.9, n) * 0.55 + foam * 0.7);
    } else if (e < 2.5) {
      // Nature: sap runs up through every strand of the vines, wave after wave, and their edge stirs and puts out shoots.
      float flow = 0.5 + 0.5 * sin(px.y / 10.0 + noise(px / 19.0) * 7.0 + t * 2.6);
      float sap = smoothstep(0.35, 0.95, flow) * (0.45 + 0.55 * noise(px / 34.0 + vec2(3.0, t * 0.5)));
      vec2 stir = vec2(noise(px / 8.0 + vec2(t * 0.35, 0.0)) - 0.5, noise(px / 8.0 + vec2(0.0, 9.0 - t * 0.3)) - 0.5);
      vec4 shoot = pic(uv + stir * 30.0 / uSize);
      float grown = smoothstep(0.72, 0.95, shoot.a) * (1.0 - body) * smoothstep(0.12, 0.3, luma(shoot.rgb)) * above;
      moved = vec4(shoot.rgb * vec3(0.85, 1.1, 0.75), 1.0);
      shows = grown;
      lit = uColorA * ((crest * (0.06 + 0.5 * sap) + body * (0.02 + 0.15 * sap)) * above + grown * 0.14 * sap + aura * 0.26 * beat);
    } else if (e < 3.5) {
      if (uStrength > 0.5) {
        // A false wall: its own seams and the cracks across its stones are dark; near the party (uStrength 1 to 2) amber light
        // wells up in them and runs along, and warms the stone on both sides.
        float wake = uStrength - 1.0;
        float deep = smoothstep(0.45, 0.95, around(uv, 4.0));
        float c = crackAt(px / 27.0);
        float branch = smoothstep(0.18, 0.4, noise(px / 26.0 + 41.0));
        float line = (1.0 - smoothstep(0.02, 0.085, c)) * branch * body * deep;
        float lip = (1.0 - smoothstep(0.015, 0.06, crackAt((px - vec2(1.3, 1.6)) / 27.0))) * branch * body * deep * (1.0 - line);
        float vein = max(line, smoothstep(0.3, 1.0, seam) * 0.08);
        float warm = max((1.0 - smoothstep(0.0, 0.26, c)) * branch * deep, seam * 0.22) * body;
        if (uFall.x > 0.5) {
          // Stones painted with cracks of their own: the light follows those, and none are drawn over them.
          line = lip = warm = 0.0;
          vein = painted(uv) * smoothstep(0.02, 0.12, near - bright) * smoothstep(0.7, 1.0, around(uv, 6.0)) * 0.9;
          for (int k = 0; k < 8; k++) {
            vec2 a = vec2(cos(float(k) * 0.785), sin(float(k) * 0.785));
            warm += (painted(uv + a * 2.5 / uSize) * 0.12 + painted(uv + a * 5.0 / uSize) * 0.07) * deep * body;
          }
        }
        float run = 0.3 + 0.7 * pow(0.5 + 0.5 * sin(t * 2.0 - px.x / 30.0 - noise(px / 24.0) * 5.0), 1.6);
        shows = line * (0.9 - 0.6 * wake * run);
        moved = vec4(own.rgb * 0.14, 1.0);
        lit = own.rgb * lip * 0.4 + (vec3(1.0, 0.8, 0.42) * vein * vein * run * 0.4 + uColorA * (vein * (0.3 + 0.6 * run) + warm * 0.42 * run + aura * 0.26 * (0.4 + 0.6 * run))) * wake;
      } else {
      // Earth: a slow beat runs through the cracks between the stones.
      float run = pow(0.5 + 0.5 * sin(t * 1.7 - px.x / 42.0 - noise(px / 30.0) * 5.0), 2.0);
      lit = uColorA * (smoothstep(0.5, 1.0, seam) * (0.18 + 0.7 * run) + body * 0.1 * run + aura * 0.4 * (0.5 + 0.5 * run));
      }
    } else if (e < 4.5) {
      // Dark: the cloth swells and smoke turns in it.
      vec2 wave = vec2(sin(px.y / 13.0 + t * 1.7) + noise(px / 21.0 + t * 0.6), sin(px.x / 19.0 - t * 1.3) * 0.8);
      moved = pic(uv + wave * 3.0 / uSize);
      shows = within * body * smoothstep(0.72, 0.95, moved.a);
      float n = fbm(px / 24.0 + vec2(sin(t * 0.5 + px.y / 40.0), -t * 0.5));
      lit = uColorA * (smoothstep(0.48, 0.8, n) * 0.55 * within * body + crest * within * 0.3 * beat + aura * 0.4);
    } else if (e < 5.5) {
      // Metal: a cold gleam sweeps over the raised strokes and the bright fittings.
      float s = fract((px.x + px.y * 0.8 + noise(px / 26.0) * 22.0) / 210.0 - t * 0.3);
      float gleam = exp(-pow((s - 0.5) * 5.5, 2.0));
      float fitting = smoothstep(0.42, 0.62, own.r) * body;
      lit = uColorA * (gleam * (crest * 0.3 + fitting * 0.3 + body * 0.17) + crest * 0.06 * beat + aura * 0.5 * (0.5 + 0.6 * gleam));
    } else if (e < 6.5) {
      // Lightning: charges race along the painted wires, and a jagged arc jumps from post to post, a new one each time.
      // Between the wires the picture holds a violet shine and shade: the charges keep to the strokes of the wires.
      float wire = within * body * smoothstep(0.004, 0.05, bright - near);
      bool wide = uSpot.z * uSize.x > uSpot.w * uSize.y;
      vec2 along = (wide ? q : q.yx);
      float len = (wide ? uSpot.z * uSize.x : uSpot.w * uSize.y);
      float across = (wide ? uSpot.w * uSize.y : uSpot.z * uSize.x);
      float race = smoothstep(0.55, 0.9, noise(vec2(along.x * len / 17.0 - t * 6.0, along.y * across / 9.0))) + smoothstep(0.6, 0.9, noise(vec2(along.x * len / 23.0 + t * 5.0, along.y * across / 7.0 + 9.0)));
      lit = uColorA * wire * (race * 0.42 + 0.12 * beat);
      for (int k = 0; k < 2; k++) {
        float clock = t * 1.7 + float(k) * 0.5;
        float seed = floor(clock) * 7.31 + float(k) * 19.7;
        float life = fract(clock);
        float glow = smoothstep(0.0, 0.06, life) * exp(-life * 4.5);
        float at = (hash(vec2(seed, 1.7)) * 1.2 - 0.6) * across;
        float line = along.y * across - at - (jag(along.x * len / 13.0 + seed) - 0.5) * 17.0 - (jag(along.x * len / 4.5 + seed) - 0.5) * 5.0;
        lit += (vec3(0.95, 0.93, 1.0) * exp(-abs(line) / 1.1) * 0.85 + uColorA * exp(-abs(line) / 7.0) * 0.4) * glow * (1.0 - smoothstep(0.9, 1.02, abs(along.x)));
      }
      lit += uColorA * aura * 0.34 * beat;
    } else if (uStrength > 0.5) {
      // A pillar of light: it wells up from the lower slab and thins out upward and to both sides; soft shafts and bright motes
      // of air climb in it. The painted sheet behind it is already thinned (fxBake.ts), so the ground shows through.
      float up = clamp((q.y + 1.0) * 0.5, 0.0, 1.0);
      float side = exp(-q.x * q.x * 3.4) * (1.0 - smoothstep(0.75, 1.5, d.x));
      float tall = smoothstep(-1.12, -0.86, q.y) * (1.0 - smoothstep(0.92, 1.1, q.y));
      float shaft = 0.55 + 0.45 * noise(vec2(px.x / 7.0 + sin(t * 0.4) * 1.5, px.y / 95.0 + t * 0.5));
      float climbs = smoothstep(0.45, 0.85, noise(vec2(px.x / 15.0, px.y / 34.0 + t * 1.5)));
      float pool = exp(-pow((q.y - 0.96) * 5.0, 2.0)) * exp(-q.x * q.x * 1.8);
      lit = (uColorA * side * tall * (0.2 + 0.42 * up) * (shaft + climbs * 0.45) + vec3(1.0, 0.95, 0.75) * pool * 0.5) * (0.88 + 0.12 * sin(t * 1.5));
      lit += uColorA * exp(-q.x * q.x * 0.9) * tall * 0.09 * (1.0 - body);
    } else {
      // Light: what is painted golden glows from inside, brighter in slow drifting patches, and spills softly off the rim.
      float gold = smoothstep(0.3, 0.62, own.r) * smoothstep(0.12, 0.34, own.r - own.b) * body;
      float drift = smoothstep(0.18, 0.82, fbm(px / 46.0 + vec2(t * 0.3, -t * 0.42)));
      lit = uColorA * (gold * (1.15 - 0.85 * bright) * (0.16 + 0.6 * drift) * (0.8 + 0.2 * sin(t * 1.3)) + aura * 0.55 * beat);
    }
    res = vec4(moved.rgb * shows + lit, shows);`;
