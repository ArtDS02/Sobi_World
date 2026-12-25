// The instruments of the game's own music (scripts/art/music.ts): small additive voices written onto a circular stereo buffer, so
// a note or an echo that runs past the end of the loop continues at its start and the repeat has no seam. Seeded, no samples.
import { rng } from './kit';
import { SR } from './musicMp3';

const TABLE = 8192;
const SINE = Float32Array.from({ length: TABLE + 1 }, (_, i) => Math.sin((2 * Math.PI * i) / TABLE));
const sin = (phase: number) => SINE[Math.floor((phase - Math.floor(phase)) * TABLE)]!;

export interface Stereo {
  l: Float32Array;
  r: Float32Array;
}
export const stereo = (samples: number): Stereo => ({ l: new Float32Array(samples), r: new Float32Array(samples) });

export type Voice = 'bell' | 'marimba' | 'pluck' | 'flute' | 'piano' | 'pad' | 'strings' | 'horn' | 'bass';

interface VoiceShape {
  /** [harmonic, level, decay seconds (0 = holds)] */
  partials: readonly (readonly [number, number, number])[];
  attack: number;
  release: number;
  /** Two copies this far apart in pitch (a chorus). */
  detune?: number;
  vibrato?: readonly [rate: number, depth: number];
}

const VOICES: Record<Voice, VoiceShape> = {
  bell: { partials: [[1, 1, 0.9], [2, 0.22, 0.45], [3.01, 0.09, 0.2], [5.4, 0.03, 0.08]], attack: 0.004, release: 0.6 },
  marimba: { partials: [[1, 1, 0.38], [4, 0.2, 0.07], [9.2, 0.04, 0.02]], attack: 0.004, release: 0.2 },
  pluck: { partials: [[1, 1, 0.7], [2, 0.4, 0.35], [3, 0.2, 0.22], [4, 0.1, 0.14], [5, 0.05, 0.1]], attack: 0.005, release: 0.25 },
  flute: { partials: [[1, 1, 0], [2, 0.16, 0], [3, 0.05, 0]], attack: 0.07, release: 0.18, vibrato: [5, 0.005] },
  piano: { partials: [[1, 1, 1.1], [2, 0.3, 0.55], [3, 0.1, 0.3], [4, 0.04, 0.18]], attack: 0.006, release: 0.3, detune: 0.0012 },
  pad: { partials: [[1, 1, 0], [2, 0.22, 0], [3, 0.07, 0]], attack: 0.5, release: 0.8, detune: 0.004 },
  strings: { partials: [[1, 1, 0], [2, 0.45, 0], [3, 0.25, 0], [4, 0.14, 0], [5, 0.08, 0]], attack: 0.09, release: 0.22, detune: 0.0045, vibrato: [5.4, 0.003] },
  horn: { partials: [[1, 1, 0], [2, 0.5, 0], [3, 0.22, 0], [4, 0.1, 0]], attack: 0.045, release: 0.2, detune: 0.002, vibrato: [4.6, 0.003] },
  bass: { partials: [[1, 1, 0.9], [2, 0.35, 0.4], [3, 0.08, 0.2]], attack: 0.012, release: 0.12 },
};

/** Writes one note; `at` and `dur` in seconds, `pan` -1 left … 1 right. */
export function note(out: Stereo, voice: Voice, freq: number, at: number, dur: number, gain: number, pan = 0): void {
  const v = VOICES[voice];
  const size = out.l.length;
  const start = Math.round(at * SR);
  const total = Math.floor((dur + v.release) * SR);
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  const copies = v.detune ? [1 - v.detune, 1 + v.detune] : [1];
  const share = 1 / copies.length;
  for (const [harmonic, level, decay] of v.partials) {
    if (freq * harmonic > 9000) continue;
    const fade = decay ? Math.exp(-1 / (decay * SR)) : 1;
    for (const [c, copy] of copies.entries()) {
      let phase = c * 0.37;
      let body = level * share;
      const step = (freq * harmonic * copy) / SR;
      for (let i = 0; i < total; i++) {
        const t = i / SR;
        phase += v.vibrato && t > 0.15 ? step * (1 + v.vibrato[1] * sin(v.vibrato[0] * t)) : step;
        const env = Math.min(1, t / v.attack) * (t > dur ? Math.max(0, 1 - (t - dur) / v.release) : 1);
        const s = sin(phase) * body * env;
        body *= fade;
        const k = (start + i) % size;
        out.l[k]! += s * gl;
        out.r[k]! += s * gr;
      }
    }
  }
}

export type Drum = 'kick' | 'snare' | 'brush' | 'shaker' | 'tick' | 'tom' | 'hat' | 'crash' | 'timpani' | 'drop';

interface DrumShape {
  dur: number;
  decay: number;
  attack?: number;
  /** A sine whose pitch falls from the first to the second. */
  tone?: readonly [from: number, to: number, level: number];
  /** Noise between the two cut-offs. */
  noise?: readonly [low: number, high: number, level: number];
}

const DRUMS: Record<Drum, DrumShape> = {
  kick: { dur: 0.3, decay: 0.09, tone: [120, 48, 1] },
  tom: { dur: 0.35, decay: 0.11, tone: [190, 105, 0.9], noise: [200, 1500, 0.15] },
  timpani: { dur: 0.9, decay: 0.32, tone: [98, 80, 1], noise: [60, 500, 0.3] },
  snare: { dur: 0.22, decay: 0.06, tone: [220, 180, 0.3], noise: [900, 6000, 0.8] },
  brush: { dur: 0.2, decay: 0.07, attack: 0.02, noise: [1500, 5000, 0.7] },
  shaker: { dur: 0.09, decay: 0.025, attack: 0.012, noise: [4000, 9000, 0.8] },
  hat: { dur: 0.06, decay: 0.014, noise: [6000, 11000, 0.8] },
  tick: { dur: 0.07, decay: 0.014, tone: [1250, 1150, 0.6], noise: [2000, 4000, 0.25] },
  crash: { dur: 2, decay: 0.6, attack: 0.01, noise: [2500, 9000, 0.7] },
  drop: { dur: 0.25, decay: 0.07, attack: 0.006, tone: [520, 1250, 0.6] },
};

export function drum(out: Stereo, kind: Drum, at: number, gain: number, pan = 0, seed = 1): void {
  const d = DRUMS[kind];
  const size = out.l.length;
  const start = Math.round(at * SR);
  const r = rng(seed);
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  const [lo, hi] = d.noise ? [d.noise[0], d.noise[1]] : [0, 0];
  const aLo = 1 - Math.exp((-2 * Math.PI * lo) / SR);
  const aHi = 1 - Math.exp((-2 * Math.PI * hi) / SR);
  let low = 0;
  let high = 0;
  let phase = 0;
  for (let i = 0; i < d.dur * SR; i++) {
    const t = i / SR;
    let s = 0;
    if (d.tone) {
      phase += (d.tone[1] + (d.tone[0] - d.tone[1]) * Math.exp(-t / (d.decay * 0.5))) / SR;
      s += sin(phase) * d.tone[2];
    }
    if (d.noise) {
      const white = r() * 2 - 1;
      high += aHi * (white - high);
      low += aLo * (white - low);
      s += (high - low) * d.noise[2];
    }
    s *= Math.min(1, t / (d.attack ?? 0.002)) * Math.exp(-t / d.decay) * Math.min(1, (d.dur - t) / 0.01);
    const k = (start + i) % size;
    out.l[k]! += s * gl;
    out.r[k]! += s * gr;
  }
}

/** A comb-and-allpass room, run twice round the loop so its tail at the end is already there at the start. */
export function reverb(out: Stereo, wet: number, feedback = 0.8): void {
  const size = out.l.length;
  for (const [x, spread] of [[out.l, 0], [out.r, 23]] as const) {
    const dry = x.slice();
    const sum = new Float32Array(size);
    for (const length of [1557, 1617, 1491, 1422]) {
      const line = new Float32Array(length + spread);
      let store = 0;
      for (let i = 0, p = 0; i < size * 2; i++, p = (p + 1) % line.length) {
        const y = line[p]!;
        store = y * 0.7 + store * 0.3;
        line[p] = dry[i % size]! + store * feedback;
        if (i >= size) sum[i - size]! += y * 0.25;
      }
    }
    for (const length of [225, 556]) {
      const line = new Float32Array(length + spread);
      const source = sum.slice();
      for (let i = 0, p = 0; i < size * 2; i++, p = (p + 1) % line.length) {
        const delayed = line[p]!;
        const input = source[i % size]!;
        line[p] = input + delayed * 0.5;
        if (i >= size) sum[i - size] = delayed - input * 0.5;
      }
    }
    for (let i = 0; i < size; i++) x[i] = dry[i]! + sum[i]! * wet;
  }
}

/** Removes rumble below ~35 Hz, brings every loop to the same level and rounds off the peaks. */
export function master(out: Stereo, targetRms = 0.12): void {
  const size = out.l.length;
  const a = Math.exp((-2 * Math.PI * 35) / SR);
  for (const x of [out.l, out.r]) {
    const source = x.slice();
    let y = 0;
    let last = source[size - 1]!;
    for (let i = 0; i < size * 2; i++) {
      const v = source[i % size]!;
      y = a * (y + v - last);
      last = v;
      if (i >= size) x[i - size] = y;
    }
  }
  let power = 0;
  for (let i = 0; i < size; i++) power += out.l[i]! ** 2 + out.r[i]! ** 2;
  const k = targetRms / (Math.sqrt(power / (size * 2)) || 1);
  for (const x of [out.l, out.r]) for (let i = 0; i < size; i++) x[i] = 0.9 * Math.tanh((x[i]! * k) / 0.9);
}
