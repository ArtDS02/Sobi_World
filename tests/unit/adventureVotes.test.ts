import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { adventureVotes } from '../../scripts/admin/adventureReview';
import { parseVote } from '../../tools/admin/adventureReview/votes';

it('rejects invalid votes and path keys', () => {
  const value = { status: 'ok', note: '' };
  for (const key of ['constructor', '__proto__', '../map_path', 'enemy_one/../ko']) expect(parseVote({ key, value })).toBeNull();
  expect(parseVote({ key: 'map_a', value: { ...value, status: 'other' } })).toBeNull();
  expect(parseVote({ key: 'map_a', value: { ...value, note: 'a'.repeat(3001) } })).toBeNull();
});

it('reloads map and phase-specific action reviews without dropping another tab’s changes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sobi-review-'));
  const items = { map_forest_edge: { status: 'fix', note: 'Lệch chân' }, 'enemy_old_treant_p2/cast': { status: 'ok', note: '' } };
  for (const [key, value] of Object.entries(items)) expect(adventureVotes({ key, value }, dir).status).toBe(200);
  expect(adventureVotes({ key: 'map_forest_edge' }, dir).status).toBe(400);
  expect(adventureVotes(undefined, dir).body).toEqual(items);
  expect(JSON.parse(readFileSync(join(dir, 'feedback.json'), 'utf8'))).toEqual(items);
});
