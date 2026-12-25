// The music of home: the plaza, the farm (our own replacement, not switched on yet), the Garden, the Aquarium and the Cloud.
// Every melody is written here for this game.
import type { Score } from './musicScore';

export const HOME_SCORES: readonly Score[] = [
  {
    id: 'music_plaza', mood: 'plaza: bright, strolling', keyName: 'F major', tonic: 65, mode: 'major', bpm: 96, bar: 8, seed: 11,
    chords: { A: '1 6 4 5 1 3 4 5', B: '4 5 3 6 2 5 1 5' },
    tunes: {
      A: ["3:1 5:1 1':2 7:1 6:1 5:2", "3:1 6:1 1':2 7:1 6:1 3:2", "4:1 6:1 1':2 2':1 1':1 6:2", "5:3 6:1 7:2 5:2", "3:1 5:1 1':2 7:1 6:1 5:2", "7:2 5:1 3:1 5:2 7:2", "6:1 1':1 6:1 4:1 6:2 1':2", "2':2 7:2 5:2 -:2"],
      B: ["6:3 6:1 1':2 6:2", "7:3 7:1 2':2 7:2", "5:1 7:1 2':1 3':3 2':2", "1':4 6:2 3:2", "4:1 4:1 6:2 2':2 1':2", "7:2 5:2 2:2 4:2", "3:2 5:2 1':4", "7:1 6:1 5:2 2:2 -:2"],
    },
    form: [{ tune: 'A', lead: 'marimba' }, { tune: 'A', lead: 'flute', counter: 'bell' }, { tune: 'B', lead: 'piano', counter: 'strings' }, { tune: 'A', lead: 'marimba', counter: 'flute' }],
    pad: { voice: 'pad', gain: 0.035 }, comp: { voice: 'pluck', gain: 0.09, pattern: '.x.x.x.x' }, bass: { gain: 0.2, pattern: 'R...F...' },
    drums: { kick: 'x...o...', shaker: 'oxoxoxox', tick: '..x...x.' }, drumGain: 0.8, lead: 0.24, room: 0.16,
  },
  {
    id: 'music_farm_own', mood: 'farm (kept ready, off): rural, easy', keyName: 'G major', tonic: 67, mode: 'major', bpm: 88, bar: 8, seed: 23,
    chords: { A: '1 4 1 5 6 4 5 1', B: '6 3 4 1 2 4 5 5' },
    tunes: {
      A: ["5,:1 1:1 3:2 5:2 3:2", "4:2 6:2 1':2 6:2", "5:1 6:1 5:1 3:1 5:4", "2:2 4:1 3:1 2:4", "3:1 6:1 1':2 6:2 3:2", "4:1 6:1 4:1 1:1 4:2 6:2", "5:2 7:2 2':1 1':1 7:2", "1':4 5:2 -:2"],
      B: ["1':3 7:1 6:2 3:2", "7:3 5:1 3:4", "6:2 4:2 1':3 6:1", "5:6 3:2", "4:2 2:2 6:2 4:2", "1':2 6:2 4:2 6:2", "5:1 6:1 7:2 2':2 7:2", "5:4 2:2 -:2"],
    },
    form: [{ tune: 'A', lead: 'flute' }, { tune: 'A', lead: 'marimba', counter: 'flute' }, { tune: 'B', lead: 'flute', counter: 'strings' }, { tune: 'A', lead: 'piano', counter: 'bell' }],
    pad: { voice: 'pad', gain: 0.035 }, comp: { voice: 'pluck', gain: 0.11, pattern: '0.21.121' }, bass: { gain: 0.2, pattern: 'R...F.F.' },
    drums: { kick: 'x.......', brush: '..x...x.', shaker: 'o.o.o.o.' }, drumGain: 0.7, lead: 0.2, room: 0.18,
  },
  {
    id: 'music_garden', mood: 'Garden: a light waltz', keyName: 'D major', tonic: 62, mode: 'major', bpm: 104, bar: 6, seed: 37,
    chords: { A: '1 5 6 3 4 1 2 5', B: '4 5 3 6 4 2 5 5' },
    tunes: {
      A: ["3:2 5:2 1':2", '7:4 5:2', "6:2 1':2 3':2", "3':1 2':1 1':1 7:3", '6:2 4:2 6:2', '5:4 3:2', "4:2 6:2 2':2", "1':2 7:2 -:2"],
      B: ["1':3 6:1 4:2", "2':3 7:1 5:2", "3':2 2':2 7:2", "1':4 6:2", "4:1 6:1 1':2 6:2", '2:2 4:2 6:2', '5:4 6:2', "7:2 2':2 -:2"],
    },
    form: [{ tune: 'A', lead: 'piano' }, { tune: 'A', lead: 'flute', counter: 'bell' }, { tune: 'B', lead: 'strings', counter: 'bell' }, { tune: 'A', lead: 'flute', counter: 'strings' }, { tune: 'B', lead: 'piano', counter: 'flute', still: true }],
    pad: { voice: 'pad', gain: 0.03 }, comp: { voice: 'pluck', gain: 0.085, pattern: '..x.x.' }, bass: { gain: 0.2, pattern: 'R.....' },
    drums: { brush: '..o.o.', tick: '....x.' }, drumGain: 0.7, lead: 0.22, room: 0.2,
  },
  {
    id: 'music_aquarium', mood: 'Aquarium: slow, flowing water', keyName: 'B-flat lydian', tonic: 58, mode: 'lydian', bpm: 70, bar: 8, seed: 41,
    chords: { A: '1 2 1 2 6 3 2 1', B: '6 7 1 5 6 3 2 2' },
    tunes: {
      A: ['-:2 3:2 5:2 7:2', '6:6 4:2', "-:2 5:2 1':2 3':2", "2':6 6:2", "1':3 7:1 6:2 3:2", '5:6 7:2', '6:2 4:2 2:2 4:2', '3:6 -:2'],
      B: ["3':4 1':4", "2':4 7:4", "1':2 3':2 5':4", "2':6 7:2", "1':4 6:4", '7:4 5:4', "6:2 2':2 4':2 2':2", '6:6 -:2'],
    },
    form: [{ tune: 'A', lead: 'bell' }, { tune: 'B', lead: 'flute', counter: 'bell' }, { tune: 'A', lead: 'piano', oct: 1, counter: 'strings' }],
    pad: { voice: 'pad', gain: 0.055 }, comp: { voice: 'marimba', gain: 0.07, pattern: '01231210' }, bass: { gain: 0.17, pattern: 'R.......' },
    drums: { drop: '......o.' }, drumGain: 0.5, lead: 0.2, room: 0.32,
  },
  {
    id: 'music_cloud', mood: 'Cloud: high, airy, dreamy', keyName: 'A major', tonic: 57, mode: 'major', bpm: 66, bar: 8, seed: 53,
    chords: { A: '1 3 4 1 6 4 2 5', B: '4 5 3 6 2 5 1 1' },
    tunes: {
      A: ["5:3 1':1 3':4", "2':3 7:1 5:4", "6:3 1':1 4':4", "3':6 -:2", "1':2 3':2 6':4", "4':3 3':1 1':4", "2':2 4':2 6':2 4':2", "2':6 -:2"],
      B: ["4':2 1':2 6:4", "5':2 2':2 7:4", "3':2 7:2 5:2 7:2", "1':6 3':2", "4':3 2':1 6:4", "5':3 4':1 2':4", "3':4 5':4", "1':6 -:2"],
    },
    form: [{ tune: 'A', lead: 'bell' }, { tune: 'B', lead: 'flute', counter: 'bell' }, { tune: 'A', lead: 'flute', counter: 'strings' }],
    pad: { voice: 'pad', gain: 0.06 }, comp: { voice: 'bell', gain: 0.05, pattern: '0.2.3.2.' }, bass: { gain: 0.15, pattern: 'R...F...' },
    lead: 0.2, room: 0.38,
  },
];
