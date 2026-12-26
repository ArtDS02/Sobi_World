// A real old save opened after more than the offline cap: the sick pigs wait for the player (decision 004), they do not die at the first tick.
import { describe, expect, it } from 'vitest';
import v12 from '../fixtures/save-v12-derived.json';
import { AREAS } from '../../src/app/areas';
import { parseWorldSave } from '../../src/app/saveCodec';
import { farmOf } from '../../src/areas/farm/logic/save/lens';
import { HEALTH } from '../../src/core/config/health';
import { mulberry32 } from '../../src/core/rng';

const DAY = 86_400_000;
const MIN = 60_000;

describe('away longer than the offline cap', () => {
  const read = parseWorldSave(JSON.stringify(v12));
  if (!read.ok) throw new Error('fixture');
  const base = farmOf(read.save).pigs[0]!.lastTickedAt;
  const now = base + 62 * DAY;
  const rng = () => mulberry32(3);

  it('keeps every pig until the grace period ends', () => {
    const back = AREAS.advance(read.save, now, rng(), 0, 'offline');
    expect(back.capped).toBe(true);
    const later = AREAS.advance(back.state, now + 5 * MIN, rng(), 0, 'online').state;
    expect(farmOf(later).pigs).toHaveLength(farmOf(read.save).pigs.length);
    expect(farmOf(back.state).graceUntil).toBe(now + HEALTH.deathGraceMs);
    // Left untreated all the same: the illness ends as the rules say.
    const end = AREAS.advance(later, now + HEALTH.deathGraceMs + MIN, rng(), 0, 'online').state;
    expect(farmOf(end).pigs.length).toBeLessThan(farmOf(read.save).pigs.length);
  });
});
