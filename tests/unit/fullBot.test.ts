// The long run of the balance bot (scripts/economy/full): the same seed gives the same run, it gets to the Adventure without gifts,
// it takes the regions in the story's order, and a tried change (patch) refuses a field that does not exist.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ZONE_LIST } from '../../src/areas/adventure/logic/config/content';
import { orderedZones, REGION_ORDER } from '../../scripts/economy/adventurePlan';
import { applyPatch } from '../../scripts/economy/full/patch';
import { playFull } from '../../scripts/economy/full/run';

const DAYS = 17;

describe(`long run of the bot, ${DAYS} days at 3 hours a day`, () => {
  const a = playFull('average', 1, 3, DAYS);

  it('is the same run for the same seed', () => {
    const b = playFull('average', 1, 3, DAYS);
    expect([b.marks, b.ledger, b.coins, b.stats]).toEqual([a.marks, a.ledger, a.coins, a.stats]);
  }, 60_000);

  it('opens the Adventure by its own conditions and clears the first regions in order', () => {
    expect(a.marks['area:sobi_adventure']).toBeDefined();
    const forest = a.marks['clear:zone_forest']!;
    const mountain = a.marks['clear:zone_mountain']!;
    expect(forest.played).toBeGreaterThan(a.marks['open:zone_forest']!.played);
    expect(mountain.played).toBeGreaterThanOrEqual(forest.played);
  });

  it('counts at least the play asked for and reports the waits', () => {
    expect(a.days).toBe(DAYS);
    expect(a.played).toBeGreaterThan(DAYS * 2);
    expect(a.stalls.length).toBeGreaterThan(0);
    for (const s of a.stalls) expect(s.hours).toBeGreaterThan(2);
  });
});

describe('region order and tried changes', () => {
  it('knows every region of the content', () => {
    expect(orderedZones().map((z) => z.id)).toEqual([...REGION_ORDER]);
    expect([...REGION_ORDER].sort()).toEqual(ZONE_LIST.map((z) => z.id).sort());
  });

  it('refuses a patch of a field that does not exist', () => {
    const dir = mkdtempSync(join(tmpdir(), 'fullbot-'));
    const file = join(dir, 'patch.json');
    writeFileSync(file, JSON.stringify({ 'zones.zone_storm.fromLevel': 1 }));
    expect(() => applyPatch(file)).toThrow(/no such field/);
    rmSync(dir, { recursive: true });
  });
});
