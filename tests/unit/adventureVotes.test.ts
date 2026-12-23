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

it('keeps framed notes of a map, and refuses broken ones', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sobi-review-'));
  const frame = { x: 40, y: 80, w: 300, h: 200, kind: 'bad', note: 'Cầu lệch bờ', open: false };
  const value = { status: 'fix', note: '', frames: [frame, { ...frame, kind: 'good', note: '' }] };
  expect(adventureVotes({ key: 'map_coast_reef', value }, dir).status).toBe(200);
  expect(adventureVotes(undefined, dir).body).toEqual({ map_coast_reef: value });
  for (const broken of [{ w: 0 }, { x: -1 }, { x: NaN }, { kind: 'meh' }, { note: 'a'.repeat(1001) }, { open: 1 }])
    expect(parseVote({ key: 'map_coast_reef', value: { ...value, frames: [{ ...frame, ...broken }] } })).toBeNull();
  expect(parseVote({ key: 'map_coast_reef', value: { ...value, frames: Array(61).fill(frame) } })).toBeNull();
  expect(parseVote({ key: 'enemy_old_treant/cast', value })).toBeNull();
  expect(parseVote({ key: 'map_coast_reef', value: { ...value, frames: [] } })?.value).toEqual({ status: 'fix', note: '' });
});
