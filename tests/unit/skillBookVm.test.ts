// The skill book (camp dialog + admin skill tree): every skill lands in one group with its place (line slot, class tree tier, the
// monsters that use it), the rank bands, the filter rule and the node trees the book draws.
import { describe, expect, it } from 'vitest';
import { CLASS_LIST, LINEAGE_LIST, SKILL_LIST } from '../../src/areas/adventure/logic/config/content';
import { countTab, emptySkillFilter, matchesSkill, nodeMatches, rankOf, skillBookEntries, skillTrees, type SkillBookFilter } from '../../src/areas/adventure/ui/skillBookVm';

const all = skillBookEntries();
const filter = (f: Partial<SkillBookFilter>) => all.filter((s) => matchesSkill(s, { ...emptySkillFilter(), ...f }));

describe('skill book', () => {
  it('lists every skill once, each in the group of its type', () => {
    expect(all.map((s) => s.id)).toEqual(SKILL_LIST.map((s) => s.id));
    for (const s of all) {
      const type = SKILL_LIST.find((r) => r.id === s.id)!.type;
      expect(s.group).toBe(type === 'enemy' ? 'enemy' : type);
    }
  });

  it('places class skills in a tree tier, Unique skills in a line slot with its unlock level, Ultimates in a line', () => {
    for (const s of all.filter((x) => x.group === 'class')) {
      expect(s.classId, s.id).not.toBeNull();
      expect(s.tier, s.id).toBeGreaterThanOrEqual(1);
    }
    for (const s of all.filter((x) => x.group === 'unique')) {
      expect(s.lineage, s.id).not.toBeNull();
      expect(s.slot, s.id).not.toBeNull();
      expect(s.opensAt, s.id).not.toBeNull();
    }
    for (const s of all.filter((x) => x.group === 'ultimate')) expect(s.lineage, s.id).not.toBeNull();
    // A line's own four slots are not species-only; a species' swap is.
    const line = LINEAGE_LIST[0]!;
    expect(all.find((s) => s.id === line.unique[0])?.ownSpecies).toBe(false);
  });

  it('ranks by the strength of one use; Ultimates on top, no damage = support', () => {
    expect(rankOf({ type: 'ultimate', power: 0, hits: 1 })).toBe('ultimate');
    expect(rankOf({ type: 'class', power: 0, hits: 1 })).toBe('support');
    expect(rankOf({ type: 'class', power: 0.8, hits: 1 })).toBe('r1');
    expect(rankOf({ type: 'class', power: 0.5, hits: 2 })).toBe('r2');
    expect(rankOf({ type: 'unique', power: 1.4, hits: 1 })).toBe('r3');
  });

  it('filters by group, element (NONE = none or the user’s own), class tree and rank', () => {
    expect(filter({ group: 'class' }).every((s) => s.group === 'class')).toBe(true);
    expect(filter({ element: 'FIRE' }).every((s) => s.element === 'FIRE')).toBe(true);
    expect(filter({ element: 'NONE' }).every((s) => s.element === null || s.element === 'SELF')).toBe(true);
    const mage = filter({ classId: 'mage' });
    expect(mage.length).toBeGreaterThan(0);
    expect(mage.every((s) => s.group === 'class' && s.classId === 'mage')).toBe(true);
    expect(filter({ rank: 'ultimate' }).every((s) => s.group === 'ultimate')).toBe(true);
    // The element values cover every skill exactly once.
    const byElement = ['METAL', 'NATURE', 'WATER', 'FIRE', 'EARTH', 'LIGHTNING', 'DARK', 'LIGHT', 'VOID', 'NONE'].reduce((n, e) => n + filter({ element: e as SkillBookFilter['element'] }).length, 0);
    expect(byElement).toBe(all.length);
  });

  it('draws every skill as one node of one tree: lines (slots by unlock level, then the Ultimate), class trees, monster shelves', () => {
    const trees = [...skillTrees('line', all), ...skillTrees('class', all), ...skillTrees('shelf', all)];
    const ids = trees.flatMap((tr) => tr.nodes.map((n) => n.entry.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(all.map((s) => s.id).sort());
    expect(skillTrees('line', all).map((tr) => tr.key)).toEqual(LINEAGE_LIST.map((l) => l.id));
    expect(skillTrees('class', all).map((tr) => tr.key)).toEqual(CLASS_LIST.map((c) => c.id));
    for (const tr of trees) {
      const at = new Map(tr.nodes.map((n) => [n.entry.id, n]));
      for (const n of tr.nodes) {
        expect(n.row, n.entry.id).toBeLessThan(tr.rows.length);
        for (const id of n.from) {
          const p = at.get(id);
          expect(p, `${tr.key}: ${id} → ${n.entry.id}`).toBeDefined();
          // In a line, a link runs down one row, and a swap's link stays on its own row (class trees: below).
          if (tr.kind === 'line') expect(p!.row, n.entry.id).toBe(n.swap ? n.row : n.row - 1);
        }
      }
    }
    // A line's last row is its Ultimate; its first rows open at the first unlock level.
    const line = skillTrees('line', all)[0]!;
    expect(line.nodes.filter((n) => n.row === line.rows.length - 1).every((n) => n.entry.group === 'ultimate')).toBe(true);
    // A class tree's lines follow the tree's requirements (never sideways, always to a lower row).
    for (const tr of skillTrees('class', all)) for (const n of tr.nodes) for (const id of n.from) expect(tr.nodes.find((p) => p.entry.id === id)!.row).toBeLessThan(n.row);
  });

  it('lights nodes by element, class and rank, and counts each tab under them', () => {
    const f = { ...emptySkillFilter(), element: 'FIRE' as const };
    expect(all.filter((s) => nodeMatches(s, f)).every((s) => s.element === 'FIRE')).toBe(true);
    expect(countTab(all, f, 'all')).toBe(countTab(all, f, 'unique') + countTab(all, f, 'class') + countTab(all, f, 'enemy'));
    expect(countTab(all, emptySkillFilter(), 'unique')).toBe(all.filter((s) => s.group === 'unique' || s.group === 'ultimate').length);
  });
});
