import { describe, expect, it } from 'vitest';
import { barCount, chordNotes, parseBar, seconds } from '../../scripts/art/musicScore';
import { ADVENTURE_SCORES } from '../../scripts/art/musicScoresAdventure';
import { HOME_SCORES } from '../../scripts/art/musicScoresHome';

const SCORES = [...HOME_SCORES, ...ADVENTURE_SCORES];

describe('the written music (scripts/art/music.ts)', () => {
  it.each(SCORES)('$id: full bars, a chord per bar, 16+ bars, 60–120 s', (score) => {
    for (const [name, tune] of Object.entries(score.tunes)) {
      const chords = score.chords[name]!.split(' ');
      expect(chords).toHaveLength(tune.length);
      chords.forEach((c) => expect(() => chordNotes(score, c)).not.toThrow());
      tune.forEach((bar, i) => expect(parseBar(score, bar).reduce((n, x) => n + x.len, 0), `${name} bar ${i + 1}`).toBe(score.bar));
    }
    for (const pattern of [score.bass.pattern, score.comp?.pattern, ...Object.values(score.drums ?? {})]) if (pattern) expect(pattern).toHaveLength(score.bar);
    expect(barCount(score)).toBeGreaterThanOrEqual(16);
    expect(seconds(score)).toBeGreaterThanOrEqual(60);
    expect(seconds(score)).toBeLessThanOrEqual(120);
  });

  it('no two tracks share a melody', () => {
    const tunes = SCORES.map((s) => s.tunes.A!.join('|'));
    expect(new Set(tunes).size).toBe(SCORES.length);
  });
});
