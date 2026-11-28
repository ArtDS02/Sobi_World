// The size ranks of Adventure monsters (docs/decisions/090): the measured extents match the pictures, every monster of a rank is drawn
// equally big on the map and in battle, a very long or tall one is scaled down to the side limit, and only a leader wears the rank.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { extentsText, measureExtents } from '../../scripts/assets/extents';
import { AB, ADVENTURE_CONTENT, ENEMIES } from '../../src/areas/adventure/logic/config/content';
import { baseArt, battleLook, mapDrawing, sideFit, towers, unitRank, type FoeRank } from '../../src/areas/adventure/logic/foeSizes';

const EXTENTS = ADVENTURE_CONTENT.artExtents;
const ARTS = [...new Set(Object.values(ENEMIES).map((e) => e.art))];
const RANKS = Object.keys(AB.foes.classes) as FoeRank[];

describe('monster size ranks', () => {
  it('art_extents.json matches the pictures (run: npx tsx scripts/assets/extents.ts)', () => {
    expect(readFileSync('content/adventure/art_extents.json', 'utf8').replace(/\r\n/g, '\n')).toBe(extentsText(measureExtents()));
  }, 120_000);

  it('every enemy art is measured', () => {
    expect(ARTS.filter((a) => !EXTENTS.arts[a])).toEqual([]);
  });

  it('on the map every art of a rank covers the same area, or stops at the side limit', () => {
    for (const rank of RANKS) {
      const size = AB.foes.classes[rank].size;
      for (const art of ARTS) {
        const d = mapDrawing(art, rank);
        const [, , w, h] = EXTENTS.arts[art]!.map;
        expect(d.w / d.h, art).toBeCloseTo(w / h, 5);
        expect(Math.sqrt(d.w * d.h), `${art} ${rank}`).toBeCloseTo(size * sideFit(w / h), 5);
        expect(Math.max(d.w, d.h), `${art} ${rank}`).toBeLessThanOrEqual(size * AB.foes.sizeLimit + 1e-9);
      }
    }
  });

  it('in battle every art of a rank is drawn as big against the pigs', () => {
    for (const rank of RANKS)
      for (const art of ARTS) {
        const [w, h] = EXTENTS.arts[art]!.battle;
        const drawn = (Math.sqrt(w * h) * battleLook(art, rank)!.scale) / EXTENTS.pig;
        expect(drawn, `${art} ${rank}`).toBeCloseTo(AB.foes.classes[rank].battle * sideFit(w / h), 5);
      }
  });

  it('the ranks grow in order, a special stands as tall as a boss', () => {
    const order: FoeRank[] = ['normal', 'elite', 'mutant', 'subboss', 'boss'];
    for (const key of ['size', 'battle'] as const) {
      const values = order.map((r) => AB.foes.classes[r][key]);
      expect(values).toEqual([...values].sort((a, b) => a - b));
      expect(new Set(values).size).toBe(order.length);
      expect(AB.foes.classes.special[key]).toBe(AB.foes.classes.boss[key]);
    }
  });

  it('a later phase keeps the body scale of its boss', () => {
    expect(baseArt('enemy_old_treant_p2')).toBe('enemy_old_treant');
    expect(battleLook('enemy_magma_drake_p2', 'boss')!.scale).toBe(battleLook('enemy_magma_drake', 'boss')!.scale);
  });

  it('a later phase hangs its name plate from its own top, even above the box', () => {
    const first = battleLook('enemy_abyss_kraken', 'boss')!;
    const second = battleLook('enemy_abyss_kraken_p2', 'boss')!;
    const [, , top] = EXTENTS.arts.enemy_abyss_kraken_p2!.battle;
    expect(second.scale).toBe(first.scale);
    expect(second.air).toBeCloseTo(second.scale * (1 - top / 512), 5);
    // The kraken's two raised arms stand taller than the 512 box its first phase fits in.
    expect(second.air).toBeLessThan(0);
    expect(first.air).toBeGreaterThan(0);
  });

  it('only the leader wears the rank of its group; a boss species always does', () => {
    const plain = { boss: false, elite: false };
    expect(unitRank(plain, true, 'mutant')).toBe('mutant');
    expect(unitRank(plain, false, 'mutant')).toBe('normal');
    expect(unitRank({ boss: false, elite: true }, true, 'normal')).toBe('normal');
    expect(unitRank({ boss: false, elite: true }, true, null)).toBe('elite');
    expect(unitRank({ boss: true, elite: false }, false, null)).toBe('boss');
    expect(RANKS.filter(towers)).toEqual(['boss', 'special']);
  });

  it('an art without a measurement keeps the plain box', () => {
    expect(battleLook('pig_knight', 'normal')).toBeNull();
  });
});
