import { describe, expect, it } from 'vitest';
import { breathAt, breathOf, driftAt, glowAt, inwardAt, isFlyer, riseAt } from '../../src/areas/adventure/logic/map2d/fxMotion';
import { AIR, PORTAL_COLORS, waterKind, zoneOf } from '../../src/areas/adventure/logic/map2d/fxPresets';
import { ELEMENTS, gateStyle, portalSpot, puzzleSpot, wakeAt } from '../../src/areas/adventure/logic/map2d/fxSpots';
import { STRIKE_MS, STRIKE_SLOT_MS, strikeAt } from '../../src/areas/adventure/logic/map2d/strikes';
import { AB } from '../../src/areas/adventure/logic/config/content';
import { parsePack } from '../../src/areas/adventure/logic/map2d/pack';

describe('map2d effects: zones', () => {
  it('names the zone and the water of a map', () => {
    expect(zoneOf('map_storm_rods')).toBe('storm');
    expect(zoneOf('map_unknown_x')).toBe('forest');
    expect(waterKind('map_mountain_peak', 900)).toBe('lava');
    expect(waterKind('map_mountain_pass', 177)).toBe('stream');
    expect(waterKind('map_storm_isles', 10)).toBe('cloud');
    expect(waterKind('map_coast_beach', 10)).toBe('sea');
    expect(waterKind('map_forest_marsh', 315)).toBe('lake');
    expect(waterKind('map_forest_deep', 118)).toBe('stream');
  });

  it('has air and a portal colour for every zone', () => {
    for (const zone of Object.keys(PORTAL_COLORS) as (keyof typeof PORTAL_COLORS)[]) expect(AIR[zone].length).toBeGreaterThan(0);
  });
});

describe('map2d effects: lightning', () => {
  it('strikes about every three seconds, one bolt at a time, and not at all when the time stands still', () => {
    let bolts = 0;
    let was = false;
    for (let t = 0; t < 120_000; t += 10) {
      const s = strikeAt(t);
      if (s && !was) bolts += 1;
      was = s !== null;
      if (s) expect(s.bolt >= 0 && s.bolt <= 1 && s.glow >= 0 && s.glow <= 1).toBe(true);
    }
    expect(bolts).toBeGreaterThan(120_000 / STRIKE_SLOT_MS / 1.5);
    expect(bolts).toBeLessThanOrEqual(Math.ceil(120_000 / STRIKE_SLOT_MS));
    expect(STRIKE_MS).toBeLessThan(STRIKE_SLOT_MS);
    expect(strikeAt(0)).toBeNull();
  });
});

describe('map2d effects: spots', () => {
  it('veils a gate of every element, and lights a false wall only once the party is at it', () => {
    for (const element of ELEMENTS) expect(gateStyle('gate_x', element, undefined)).not.toBeNull();
    expect(gateStyle('gate_m3_boulder', 'EARTH', 'crack')?.crack).toBe(true);
    expect(gateStyle('gate_t4_vault', 'EARTH', undefined)?.crack).toBe(false);
    expect(wakeAt(400)).toBe(0);
    expect(wakeAt(105)).toBe(0);
    expect(wakeAt(59)).toBe(0); // never before the words (58 px)
    expect(wakeAt(AB.explore.reach)).toBe(0);
    expect(wakeAt(40)).toBe(1);
    expect(wakeAt(0)).toBe(1);
    for (const id of ['gate_n6_light', 'gate_r1_light', 'gate_l4_read']) expect(gateStyle(id, 'LIGHT', undefined)?.pillar).toBe(true);
    expect(gateStyle('gate_l1_door', 'LIGHT', undefined)?.pillar).toBe(false);
    expect(gateStyle('gate_x', undefined, undefined)).toBeNull();
    expect(gateStyle('gate_v1_dark', 'DARK', undefined)?.curtain).toBe(true);
    expect(gateStyle('gate_c1_coral', 'EARTH', undefined)?.curtain).toBe(false);
  });

  it('keeps every spot inside its picture', () => {
    const spots = [portalSpot(163), portalSpot(98), ...['clam', 'brazier', 'wheel', 'rod', 'gear', 'plate', 'x_t4_a', 'x_v4_a', 'unknown'].map(puzzleSpot)];
    for (const s of spots) {
      expect(s.cx - s.rx).toBeGreaterThanOrEqual(0);
      expect(s.cx + s.rx).toBeLessThanOrEqual(1);
      expect(s.cy - s.ry).toBeGreaterThanOrEqual(0);
      expect(s.cy + s.ry).toBeLessThanOrEqual(1);
    }
  });
});

describe('map2d effects: motion', () => {
  it('breathes within the design: 2 to 3.2 s and 5 to 6 % for a normal creature, less for a boss, slower asleep', () => {
    for (let i = 0; i < 40; i += 1) {
      const b = breathOf(`g_${i}`, 'normal', false, 'enemy_reef_crab');
      expect(b.period).toBeGreaterThanOrEqual(2000);
      expect(b.period).toBeLessThanOrEqual(3200);
      expect(2 * b.amp).toBeGreaterThanOrEqual(0.05);
      expect(2 * b.amp).toBeLessThanOrEqual(0.06);
      const boss = breathOf(`g_${i}`, 'boss', false, 'enemy_reef_crab');
      expect(2 * boss.amp).toBeGreaterThanOrEqual(0.02);
      expect(2 * boss.amp).toBeLessThanOrEqual(0.03);
      const asleep = breathOf(`g_${i}`, 'normal', true, 'enemy_salt_gull');
      expect(asleep.period).toBeGreaterThanOrEqual(4000);
      expect(asleep.period).toBeLessThanOrEqual(5000);
      expect(asleep.hover).toBe(0);
    }
  });

  it('hovers only the flyers, 4 to 8 px of bob, and stands still when asked', () => {
    expect(isFlyer('enemy_salt_gull')).toBe(true);
    expect(isFlyer('enemy_reef_crab')).toBe(false);
    const b = breathOf('g_a', 'normal', false, 'enemy_salt_gull');
    expect(2 * b.bob).toBeGreaterThanOrEqual(4);
    expect(2 * b.bob).toBeLessThanOrEqual(8);
    expect(breathAt(b, 1234, true)).toEqual({ sx: 1, sy: 1, rise: b.hover, shadow: 1 });
  });

  it('lifts a flyer on the in-breath, so both show', () => {
    const b = breathOf('g_a', 'normal', false, 'enemy_salt_gull');
    const tops = Array.from({ length: 64 }, (_, i) => breathAt(b, (i / 64) * b.period, false)).map((p) => p.rise + 80 * p.sy);
    expect(Math.max(...tops) - Math.min(...tops)).toBeGreaterThanOrEqual(8);
  });

  it('keeps every particle deterministic and in range', () => {
    const spec = AIR.coast[0]!;
    for (let i = 0; i < 50; i += 1) {
      const p = driftAt(i, spec, 9_999, 800, 600);
      expect(driftAt(i, spec, 9_999, 800, 600)).toEqual(p);
      expect(p.x >= 0 && p.x < 800 && p.y >= 0 && p.y < 600).toBe(true);
      expect(p.light).toBeGreaterThanOrEqual(0);
      expect(Math.hypot(inwardAt(i, 5000).dx, inwardAt(i, 5000).dy)).toBeLessThan(2);
      expect(riseAt(i, 5000).up).toBeLessThan(1);
      expect(Math.abs(glowAt(i, 'fire', i * 100) - 1)).toBeLessThanOrEqual(0.2);
    }
  });
});

describe('map2d pack: the optional light fields', () => {
  const base = { width: 40, height: 40, cell: 40, walk: ['1'], walkOpen: ['1'], hiddenArea: [], start: [1, 1], pieces: [], monsters: [], files: Object.fromEntries(['nen', 'bong-phong-an', 'tha-hoa', 'sang', 'toi-ria'].map((n) => [n, `${n}.webp`])) };

  it('reads shadowTint and glows, and a pack without them still passes', () => {
    expect(parsePack(base).ok).toBe(true);
    const lit = parsePack({ ...base, shadowTint: [90, 80, 110], glows: [{ x: 1, y: 2, r: 60, rgb: [255, 200, 90], kind: 'lamp' }] });
    expect(lit.ok && lit.pack.glows?.length).toBe(1);
    expect(parsePack({ ...base, glows: [{ x: 1, y: 2, r: 60, rgb: [255, 200, 90], kind: 'sun' }] }).ok).toBe(false);
  });
});
