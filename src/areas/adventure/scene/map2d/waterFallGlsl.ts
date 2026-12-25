// The GLSL of a fall and its foam (logic/map2d/waterFall.ts), a block of the water shader (waterPipeline.ts): it runs after the
// stream's ripples, reads `p`, `flow`, `pace`, `inner`, `light`, and changes `rgb`. Skipped at the stream's own pace.
import { CYCLE_SHIFT, FALL_DARK, FALL_MAX, FALL_PACE, FALL_PHASE_SCALE, FALL_RGB, FALL_SHEETS, FOAM, FOAM_RGB, SIDE_PX, THREAD_TAPS, THREAD_TURN, type FallSheet } from '../../logic/map2d/waterFall';
import { SPEED_MAX } from '../../logic/map2d/waterMotion';

const f = (v: number) => v.toFixed(5);
const vec = (c: readonly number[]) => `vec3(${c.map(f).join(', ')})`;
const turns = (cycles: number, seed: number) => `uLoop * ${f(cycles)} + noise(p / ${f(FALL_PHASE_SCALE)} + vec2(${f(seed)}, ${f(-seed)}))`;

const sheet = (s: FallSheet) => {
  const at = (t: string) => `smoothstep(${f(s.from)}, ${f(s.to)}, thread((p - flow * ${f(s.travelPx)} * (fract(${t}) - 0.5)) / ${f(s.scale)} + vec2(${f(s.seed)}, 0.0) + mod(floor(${t}), ${f(s.cycles)}) * vec2(${CYCLE_SHIFT.map(f).join(', ')}), flow * ${f(s.stretch)}))`;
  return `    {
      float t = ${turns(s.cycles, s.seed)};
      float w = 1.0 - abs(2.0 * fract(t) - 1.0);
      lit += ${f(s.glint)} * (${at('t')} * w + ${at('(t + 0.5)')} * (1.0 - w));
    }`;
};

export const FALL_FUNCTIONS = `float thread(vec2 q, vec2 reach) {
  mat2 turned = mat2(${f(Math.cos(THREAD_TURN))}, ${f(Math.sin(THREAD_TURN))}, ${f(-Math.sin(THREAD_TURN))}, ${f(Math.cos(THREAD_TURN))});
  q = turned * q;
  reach = turned * reach / ${f((THREAD_TAPS - 1) / 2)};
  float sum = 0.0;
  for (int k = -${(THREAD_TAPS - 1) / 2}; k <= ${(THREAD_TAPS - 1) / 2}; k++) sum += noise(q + reach * float(k));
  return sum / ${f(THREAD_TAPS)};
}
float billow(vec2 q) {
  return smoothstep(${f(FOAM.from)}, ${f(FOAM.to)}, noise(q / ${f(FOAM.scale)}) * ${f(1 - FOAM.fineShare)} + noise(q / ${f(FOAM.fine)}) * ${f(FOAM.fineShare)});
}`;

export const FALL_BLOCK = `  if (pace > ${f(FALL_PACE.from)}) {
    // Eased in from the water's sides, so nothing bright stops dead at the mask's rim.
    vec2 across = vec2(-flow.y, flow.x);
    float side = (${SIDE_PX.map((d) => `min(alphaAt(p + across * ${f(d)}), alphaAt(p - across * ${f(d)}))`).join(' + ')}) / ${f(SIDE_PX.length)};
    inner *= smoothstep(0.0, 1.0, side);
    float fall = smoothstep(${f(FALL_PACE.from)}, ${f(FALL_PACE.to)}, pace);
    float lit = 0.0;
${FALL_SHEETS.map(sheet).join('\n')}
    lit = min(lit, ${f(FALL_MAX)});
    rgb *= 1.0 - ${f(FALL_DARK)} * fall * inner * (1.0 - lit / ${f(FALL_MAX)});
    rgb = mix(rgb, ${vec(FALL_RGB)} * min(light, 1.0), lit * fall * inner);
    float k = clamp((pace - ${f(FALL_PACE.from)}) / ${f(SPEED_MAX - FALL_PACE.from)}, 0.0, 1.0);
    float a = fract(${turns(FOAM.cycles, FOAM.seed)});
    float w = 1.0 - abs(2.0 * a - 1.0);
    float foam = billow(p - flow * ${f(FOAM.travelPx)} * (a - 0.5)) * w
      + billow(p - flow * ${f(FOAM.travelPx)} * (fract(a + 0.5) - 0.5) + vec2(${f(FOAM.seed * 7)}, ${f(-FOAM.seed * 7)})) * (1.0 - w);
    rgb = mix(rgb, ${vec(FOAM_RGB)} * min(light + 0.1, 1.0), min(foam * ${f(FOAM.strength)} + ${f(FOAM.spray)}, ${f(FOAM.max)}) * 4.0 * k * (1.0 - k) * inner);
  }`;
