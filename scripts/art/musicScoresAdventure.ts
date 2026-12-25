// The Adventure's music: the camp, two ways of wandering (the early regions, the four dark late ones), the battle and the
// guardian's battle. Every melody is written here for this game.
import type { Score } from './musicScore';

export const ADVENTURE_SCORES: readonly Score[] = [
  {
    id: 'music_adventure_camp', mood: 'camp: campfire, rest', keyName: 'C mixolydian', tonic: 60, mode: 'mixolydian', bpm: 80, bar: 8, seed: 61,
    chords: { A: '1 7 4 1 6 4 7 1', B: '4 1 7 4 6 5 4 7' },
    tunes: {
      A: ['1:2 3:2 5:3 3:1', '4:2 2:2 7,:4', "4:2 6:2 1':3 6:1", '5:6 -:2', '6:2 5:1 3:1 6:4', "4:2 1':2 6:2 4:2", '7:3 6:1 4:2 2:2', '1:6 -:2'],
      B: ['6:4 4:2 6:2', '5:4 3:2 5:2', "4:2 7:2 2':4", "1':3 6:1 4:4", "3:2 6:2 1':4", '7:2 5:2 2:4', "4:1 6:1 1':2 6:2 4:2", '2:4 7,:2 -:2'],
    },
    form: [{ tune: 'A', lead: 'flute' }, { tune: 'B', lead: 'horn', counter: 'flute' }, { tune: 'A', lead: 'flute', counter: 'strings' }],
    pad: { voice: 'pad', gain: 0.035 }, comp: { voice: 'pluck', gain: 0.12, pattern: '0.12.121' }, bass: { gain: 0.19, pattern: 'R...F...' },
    drums: { tom: 'o...o.o.', shaker: '..o...o.' }, drumGain: 0.7, lead: 0.2, room: 0.2,
  },
  {
    id: 'music_explore', mood: 'exploring the early regions: calm, curious', keyName: 'E dorian', tonic: 64, mode: 'dorian', bpm: 84, bar: 8, seed: 71,
    chords: { A: '1 4 1 7 1 4 3 7', B: '3 7 4 1 3 7 4 4' },
    tunes: {
      A: ['1:3 2:1 3:2 5:2', '6:4 4:4', '5:3 3:1 1:4', '2:3 4:1 7,:4', '3:2 5:2 7:3 5:1', "6:2 1':2 6:2 4:2", '5:4 7:4', '4:6 -:2'],
      B: ["7:3 1':1 7:2 5:2", '4:6 2:2', "6:3 7:1 1':4", '5:6 -:2', "3:2 5:2 7:2 2':2", "1':2 7:2 4:4", '6:2 4:2 1:2 4:2', '6:6 -:2'],
    },
    form: [{ tune: 'A', lead: 'flute' }, { tune: 'B', lead: 'marimba', counter: 'flute' }, { tune: 'A', lead: 'piano', counter: 'strings' }, { tune: 'B', lead: 'flute', counter: 'bell' }],
    pad: { voice: 'pad', gain: 0.045 }, comp: { voice: 'pluck', gain: 0.08, pattern: '0..1.2..' }, bass: { gain: 0.18, pattern: 'R.....F.' },
    drums: { tick: '......o.', shaker: '..o...o.', tom: 'o.......' }, drumGain: 0.7, lead: 0.2, room: 0.26,
  },
  {
    id: 'music_explore_dark', mood: 'exploring the late regions: dim, watchful', keyName: 'C-sharp minor', tonic: 61, mode: 'minor', bpm: 66, bar: 8, seed: 83,
    chords: { A: '1 6 4 5M 1 6 4 5M', B: '3 7 6 5M 4 1 6 5M' },
    tunes: {
      A: ['1:4 5:4', '6:6 3:2', "4:3 6:1 1':4", '#7:6 -:2', '3:4 2:2 1:2', "3:2 6:2 1':4", "6:2 4:2 1':2 6:2", '5:4 #7:2 -:2'],
      B: ["5:2 7:2 3':4", "2':4 7:4", "1':3 6:1 3:4", "2':6 -:2", "4':4 1':4", "3':3 1':1 5:4", "6:2 1':2 3':4", "2':4 #7:2 -:2"],
    },
    form: [{ tune: 'A', lead: 'piano' }, { tune: 'B', lead: 'bell', counter: 'strings' }, { tune: 'A', lead: 'horn', counter: 'bell' }],
    pad: { voice: 'strings', gain: 0.028 }, comp: { voice: 'marimba', gain: 0.055, pattern: '0...2..1' }, bass: { gain: 0.19, pattern: 'R.......' },
    drums: { timpani: 'o.......', drop: '.....o..' }, drumGain: 0.7, lead: 0.19, room: 0.34,
  },
  {
    id: 'music_battle', mood: 'battle: driving, never harsh', keyName: 'A minor', tonic: 57, mode: 'minor', bpm: 136, bar: 8, seed: 97,
    chords: { A: '1 1 6 7 1 1 4 5M', B: '6 7 1 1 6 7 5M 5M', C: '4 1 4 1 6 4 5M 5M' },
    tunes: {
      A: ['1:1 1:1 3:1 5:2 3:1 5:2', "1':2 7:1 5:1 3:2 5:2", "6:1 6:1 1':1 3':2 1':1 6:2", "7:2 2':2 4':2 2':2", '1:1 1:1 3:1 5:2 3:1 5:2', "3':2 2':1 1':1 5:2 1':2", "4:1 6:1 1':2 4':2 1':2", "2':2 #7:2 5:2 -:2"],
      B: ["3':3 1':1 6:4", "4':3 2':1 7:4", "5':2 3':2 1':2 3':2", "5':6 -:2", "6':2 3':2 1':2 6:2", "7:1 1':1 2':2 4':2 2':2", "2':2 #7:2 5:2 #7:2", "2':1 #7:1 5:1 #7:1 2':2 -:2"],
      C: ["4:2 6:2 4:2 1':2", "3:2 5:2 3:2 1':2", "6:1 4:1 6:1 1':1 4':2 1':2", "5:1 3:1 5:1 1':1 3':4", "1':4 6:4", '6:4 4:4', "5:2 #7:2 2':4", "#7:2 2':2 5':2 -:2"],
    },
    form: [{ tune: 'A', lead: 'horn' }, { tune: 'B', lead: 'strings', counter: 'bell' }, { tune: 'A', lead: 'horn', counter: 'strings' }, { tune: 'C', lead: 'marimba', oct: 1, counter: 'horn' }, { tune: 'B', lead: 'horn', counter: 'strings' }],
    pad: { voice: 'strings', gain: 0.022 }, comp: { voice: 'pluck', gain: 0.085, pattern: '02120212' }, bass: { gain: 0.19, pattern: 'RRORRROR' },
    drums: { kick: 'x..ox...', snare: '..x...x.', hat: 'oooooooo' }, lead: 0.2, room: 0.13,
  },
  {
    id: 'music_boss', mood: 'guardian battle: weighty, urgent', keyName: 'D minor (harmonic)', tonic: 62, mode: 'minor', bpm: 150, bar: 8, seed: 101,
    chords: { A: '1 1 6 6 4 4 5M 5M', B: '1 7 6 5M 1 7 6 5M', C: '4 1 4 1 6 4 5M 5M' },
    tunes: {
      A: ['1:2 5:2 4:1 3:1 2:1 3:1', "1:2 5:2 1':2 5:2", "6:2 3':2 2':1 1':1 7:1 1':1", '6:4 3:4', "4:2 1':2 6:2 4':2", "4':1 3':1 2':1 1':1 6:4", "5:2 #7:2 2':2 5':2", '#7:4 5:2 -:2'],
      B: ["5':3 3':1 1':4", "4':3 2':1 7:4", "3':3 1':1 6:4", "2':4 #7:4", "5':2 3':2 5':2 1':2", "4':2 2':2 4':2 7:2", "3':2 1':2 6':2 3':2", "2':2 #7:2 2':2 -:2"],
      C: ["4:1 4:1 6:1 4:1 1':2 6:2", "3:1 3:1 5:1 3:1 1':2 5:2", "6:2 1':2 4':4", "5:2 1':2 3':4", "1':1 3':1 6':2 3':2 1':2", "6:1 1':1 4':2 1':2 6:2", "5:1 5:1 #7:1 #7:1 2':1 2':1 4':2", "5':4 #7:2 -:2"],
    },
    form: [{ tune: 'A', lead: 'horn' }, { tune: 'B', lead: 'strings', counter: 'horn' }, { tune: 'A', lead: 'horn', counter: 'strings' }, { tune: 'C', lead: 'horn', counter: 'bell' }, { tune: 'B', lead: 'horn', oct: -1, counter: 'strings' }, { tune: 'A', lead: 'strings', oct: 1, counter: 'horn' }],
    pad: { voice: 'strings', gain: 0.028 }, comp: { voice: 'marimba', gain: 0.075, pattern: 'x..x..x.' }, bass: { gain: 0.21, pattern: 'RROFRROF' },
    drums: { timpani: 'x.....o.', kick: 'x.o.x.o.', snare: '..x...xo', hat: 'oooooooo' }, lead: 0.21, room: 0.16,
  },
];
