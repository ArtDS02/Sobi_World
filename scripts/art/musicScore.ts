// How a track of scripts/art/music.ts is written down, and the arranger that plays it. Pitches are scale degrees of the track's
// own key: "3" third, "1'" an octave up, "5," an octave down, "#7" raised a semitone, "-" a rest; ":n" is the length in eighth
// notes. Chords are degrees too ("5M" = major third whatever the mode).
import type { Drum, Stereo, Voice } from './musicSynth';
import { drum, master, note, reverb, stereo } from './musicSynth';
import { SR } from './musicMp3';
import { rng } from './kit';

export const MODES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
} as const;

export interface Section {
  /** Which melody (and its chords) this pass plays. */
  tune: string;
  lead: Voice;
  /** Octaves the lead is moved. */
  oct?: number;
  /** A second voice holding chord tones over the melody. */
  counter?: Voice;
  /** Leave out the drums (a breath before the next pass). */
  still?: boolean;
}

export interface Score {
  id: string;
  /** Plain words for the report: where it plays and its mood. */
  mood: string;
  keyName: string;
  /** MIDI note of the melody's first degree. */
  tonic: number;
  mode: keyof typeof MODES;
  bpm: number;
  /** Eighth notes in a bar: 8 (4/4) or 6 (3/4). */
  bar: 6 | 8;
  seed: number;
  chords: Record<string, string>;
  tunes: Record<string, readonly string[]>;
  form: readonly Section[];
  pad?: { voice: Voice; gain: number };
  /** One character per eighth: 0, 1, 2 (3) = the chord's notes from the bottom, "x" = all together, "." = nothing. */
  comp?: { voice: Voice; gain: number; pattern: string };
  /** One character per eighth: R root, F fifth, O octave, "." = the note before rings on. */
  bass: { gain: number; pattern: string };
  /** One character per eighth: "x" strong, "o" soft. */
  drums?: Partial<Record<Drum, string>>;
  drumGain?: number;
  lead: number;
  room: number;
}

export interface Note {
  midi: number | null;
  len: number;
}

export function parseBar(score: Pick<Score, 'tonic' | 'mode'>, text: string): Note[] {
  return text.trim().split(/\s+/).map((token) => {
    const m = /^(-|(#?)([1-7])([',]*)):(\d+(?:\.\d+)?)$/.exec(token);
    if (!m) throw new Error(`bad note "${token}"`);
    const len = Number(m[5]);
    if (m[1] === '-') return { midi: null, len };
    const octave = [...m[4]!].reduce((sum, c) => sum + (c === "'" ? 12 : -12), 0);
    return { midi: score.tonic + MODES[score.mode][Number(m[3]) - 1]! + octave + (m[2] ? 1 : 0), len };
  });
}

/** The chord's MIDI notes above the tonic, root first. */
export function chordNotes(score: Pick<Score, 'tonic' | 'mode'>, chord: string): number[] {
  const m = /^([1-7])(M?)(7?)$/.exec(chord);
  if (!m) throw new Error(`bad chord "${chord}"`);
  const degree = Number(m[1]) - 1;
  const scale = MODES[score.mode];
  const at = (step: number) => score.tonic + scale[step % 7]! + 12 * Math.floor(step / 7);
  const notes = [at(degree), at(degree + 2), at(degree + 4), ...(m[3] ? [at(degree + 6)] : [])];
  if (m[2]) notes[1] = notes[0]! + 4;
  return notes;
}

export const barCount = (score: Score): number => score.form.reduce((n, s) => n + score.tunes[s.tune]!.length, 0);
export const seconds = (score: Score): number => (barCount(score) * score.bar * 30) / score.bpm;

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
/** The same pitch class inside [low, low + 12). */
const fold = (midi: number, low: number) => low + ((((midi - low) % 12) + 12) % 12);

export function render(score: Score): Stereo {
  const eighth = 30 / score.bpm;
  const out = stereo(Math.round(seconds(score) * SR));
  const r = rng(score.seed);
  const human = () => 0.9 + r() * 0.2;
  let bar = 0;
  for (const section of score.form) {
    const tune = score.tunes[section.tune]!;
    const chords = score.chords[section.tune]!.trim().split(/\s+/);
    tune.forEach((text, i) => {
      const t0 = bar * score.bar * eighth;
      const chord = chordNotes(score, chords[i]!);
      const close = chord.map((m) => fold(m, 53)).sort((a, b) => a - b);
      if (score.pad) close.forEach((m, k) => note(out, score.pad!.voice, hz(m), t0, score.bar * eighth * 0.98, score.pad!.gain, (k - 1) * 0.45));
      if (score.comp) {
        const { voice, gain, pattern } = score.comp;
        const ladder = [...close, close[0]! + 12];
        [...pattern].forEach((c, step) => {
          if (c === '.') return;
          const picks = c === 'x' ? close : [ladder[Number(c)]!];
          picks.forEach((m, k) => note(out, voice, hz(m), t0 + step * eighth + k * 0.012, eighth * 0.9, gain * human() * (step % 2 ? 0.8 : 1), -0.35 + k * 0.1));
        });
      }
      [...score.bass.pattern].forEach((c, step) => {
        if (c === '.') return;
        let length = 1;
        while (score.bass.pattern[step + length] === '.') length++;
        const root = fold(chord[0]!, 36);
        const midi = c === 'F' ? root + (chord[2]! - chord[0]!) : c === 'O' ? root + 12 : root;
        note(out, 'bass', hz(midi), t0 + step * eighth, length * eighth * 0.92, score.bass.gain * human(), 0);
      });
      if (!section.still) {
        for (const [kind, pattern] of Object.entries(score.drums ?? {})) {
          [...pattern].forEach((c, step) => {
            if (c === '.') return;
            const pan = kind === 'shaker' || kind === 'hat' ? 0.4 : kind === 'tick' || kind === 'drop' ? -0.4 : 0;
            drum(out, kind as Drum, t0 + step * eighth, (score.drumGain ?? 1) * (c === 'x' ? 0.16 : 0.08) * human(), pan, score.seed + bar * 16 + step);
          });
        }
      }
      let at = 0;
      for (const n of parseBar(score, text)) {
        if (n.midi !== null)
          note(out, section.lead, hz(n.midi + 12 * (section.oct ?? 0)), t0 + at * eighth, n.len * eighth * 0.94, score.lead * human() * (at === 0 ? 1.08 : 1), 0.12);
        at += n.len;
      }
      if (section.counter) {
        const top = [fold(chord[1]!, 60), fold(chord[2]!, 60)];
        note(out, section.counter, hz(top[i % 2]!), t0 + eighth, (score.bar - 1) * eighth * 0.9, score.lead * 0.3, -0.5);
      }
      bar++;
    });
  }
  reverb(out, score.room);
  master(out);
  return out;
}
