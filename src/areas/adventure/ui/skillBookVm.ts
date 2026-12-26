// The skill book (bảng kỹ năng): every skill of the Adventure as plain data, sorted into its group — a line's Unique skills, the
// Ultimates, the class trees, the monsters' own — with what a reader filters by: element, class and rank. The rank is the strength
// of one use (power × hits): support, rank 1 light (< 0.9), rank 2 medium (< 1.4), rank 3 strong, and the Ultimates on top; the same
// bands as the skill animation standard's force tiers. The book draws them as node trees (skillTrees): a line by unlock level then its
// Ultimate, a class tree by tier, the monsters' skills by element and rank. Shared by the camp's skill book dialog and the admin's
// skill tree tab. Pure.
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import type { Element } from '../../../systems/combat/types';
import { ELEMENTS } from '../../../systems/combat/types';
import { ADVENTURE_CONTENT, AB, CLASS_LIST, ENEMY_LIST, LINEAGE_LIST, SKILL_LIST, TREES, type ClassId, type LineageId, type SkillRow } from '../logic/config/content';
import { treeLayout } from './sheetTree';
import { className, elementName, lineageName } from './vmKit';

export const SKILL_GROUPS = ['unique', 'ultimate', 'class', 'enemy'] as const;
export type SkillGroup = (typeof SKILL_GROUPS)[number];
export const SKILL_RANKS = ['support', 'r1', 'r2', 'r3', 'ultimate'] as const;
export type SkillRank = (typeof SKILL_RANKS)[number];
/** The element filter: one of the nine, or NONE for skills without one (no element, or the user's own). */
export type ElementPick = Element | 'NONE';

export interface SkillBookEntry {
  id: string;
  name: string;
  desc: string;
  group: SkillGroup;
  /** As written in skills.json: an element, SELF (takes the user's) or null. */
  element: Element | 'SELF' | null;
  rank: SkillRank;
  /** Class skills: their tree, tier (1 = top row) and branch. */
  classId: ClassId | null;
  tier: number | null;
  /** Unique skills and Ultimates: the line; `slot` (0–3) and the level it opens at for Unique skills. */
  lineage: LineageId | null;
  slot: number | null;
  opensAt: number | null;
  /** Given to one species only, in place of its line's skill. */
  ownSpecies: boolean;
  /** Monsters that use it (names). */
  users: string[];
  /** "8 MP · hồi 2 lượt" / "Tốn đầy Nộ". */
  cost: string;
  target: string;
  /** Where it comes from, one short line (its line and slot, its tree and tier, the monsters). */
  origin: string;
}

export interface SkillBookFilter {
  group: SkillGroup | 'all';
  element: ElementPick | '';
  classId: ClassId | '';
  rank: SkillRank | '';
}

export const emptySkillFilter = (): SkillBookFilter => ({ group: 'all', element: '', classId: '', rank: '' });

export function rankOf(row: Pick<SkillRow, 'type' | 'power' | 'hits'>): SkillRank {
  if (row.type === 'ultimate') return 'ultimate';
  const strength = row.power * Math.max(1, row.hits ?? 1);
  return strength <= 0 ? 'support' : strength < 0.9 ? 'r1' : strength < 1.4 ? 'r2' : 'r3';
}

const groupOf = (row: SkillRow): SkillGroup => (row.type === 'unique' || row.type === 'ultimate' || row.type === 'class' ? row.type : 'enemy');

/** Where each skill sits in a line (or a species of it), a class tree, and which monsters use it. */
function placements() {
  const line = new Map<string, { lineage: LineageId; slot: number | null; own: boolean }>();
  for (const l of LINEAGE_LIST) {
    l.unique.forEach((id, slot) => line.set(id, { lineage: l.id, slot, own: false }));
    line.set(l.ultimate, { lineage: l.id, slot: null, own: false });
  }
  for (const sp of [...Object.values(LINEAGE_SPECIES), ...Object.values(LINEAGE_FISH)]) {
    sp.unique?.forEach((id, slot) => id && !line.has(id) && line.set(id, { lineage: sp.lineage, slot, own: true }));
    if (sp.ultimate && !line.has(sp.ultimate)) line.set(sp.ultimate, { lineage: sp.lineage, slot: null, own: true });
  }
  const tree = new Map<string, { classId: ClassId; tier: number }>();
  for (const c of CLASS_LIST) for (const n of TREES[c.id] ?? []) tree.set(n.skill, { classId: c.id, tier: n.tier });
  const users = new Map<string, string[]>();
  for (const e of ENEMY_LIST) for (const id of e.skills) users.set(id, [...(users.get(id) ?? []), e.nameVi]);
  return { line, tree, users };
}

type SpeciesRow = { lineage: LineageId; unique?: readonly (string | null)[]; ultimate?: string };
const LINEAGE_SPECIES = ADVENTURE_CONTENT.lineages.species as unknown as Record<string, SpeciesRow>;

const LINEAGE_FISH = ADVENTURE_CONTENT.lineages.fish as unknown as Record<string, SpeciesRow>;

const B = () => vi.adventure.skillBook;

function costOf(row: SkillRow): string {
  if (row.type === 'ultimate') return t(B().rage, { rage: AB.rage.max });
  return row.mpCost > 0 ? t(vi.adventure.sheet.skillLine, { mp: row.mpCost, cooldown: row.cooldown }) : t(vi.adventure.sheet.skillFree, { cooldown: row.cooldown });
}

/** Every skill of the Adventure, in the content's order. */
export function skillBookEntries(): SkillBookEntry[] {
  const { line, tree, users } = placements();
  const unlock = AB.levels.uniqueUnlockLevels;
  return SKILL_LIST.map((row) => {
    const group = groupOf(row);
    const l = line.get(row.id);
    const c = tree.get(row.id);
    const who = users.get(row.id) ?? [];
    const slot = group === 'unique' ? (l?.slot ?? null) : null;
    const opensAt = slot !== null ? (unlock[slot] ?? null) : null;
    const origin =
      group === 'class' && c
        ? t(B().treeTier, { class: className(c.classId), tier: c.tier })
        : (group === 'unique' || group === 'ultimate') && l
          ? [lineageName(l.lineage), slot !== null && opensAt !== null ? t(B().slot, { slot: slot + 1, level: opensAt }) : '', l.own ? B().ownSpecies : ''].filter(Boolean).join(' · ')
          : who.length > 0
            ? t(B().usedBy, { names: who.length > 3 ? `${who.slice(0, 3).join(', ')}…` : who.join(', ') })
            : '';
    return {
      id: row.id,
      name: row.nameVi,
      desc: row.descVi,
      group,
      element: (row.element ?? null) as Element | 'SELF' | null,
      rank: rankOf(row),
      classId: c?.classId ?? null,
      tier: c?.tier ?? null,
      lineage: l?.lineage ?? null,
      slot,
      opensAt,
      ownSpecies: l?.own ?? false,
      users: who,
      cost: costOf(row),
      target: (B().targets as Record<string, string>)[row.target] ?? row.target,
      origin,
    };
  });
}

export const elementPickOf = (e: SkillBookEntry['element']): ElementPick => (e && e !== 'SELF' ? e : 'NONE');

/** Does the entry pass the filter (its group, element, class, rank)? A class filter keeps class-tree skills only. */
export function matchesSkill(s: SkillBookEntry, f: SkillBookFilter): boolean {
  return (
    (f.group === 'all' || s.group === f.group) &&
    (!f.element || elementPickOf(s.element) === f.element) &&
    (!f.classId || s.classId === f.classId) &&
    (!f.rank || s.rank === f.rank)
  );
}

// ---- trees ------------------------------------------------------------------------------------------------------------------

/** The three kinds of tree the book draws; a line's tree also holds its Ultimate. */
export type TreeKind = 'line' | 'class' | 'shelf';
export const TREE_KINDS: readonly TreeKind[] = ['line', 'class', 'shelf'];
export const KIND_OF_GROUP: Record<SkillGroup, TreeKind> = { unique: 'line', ultimate: 'line', class: 'class', enemy: 'shelf' };
/** The book's tabs: all trees, or one kind (the "unique" tab is the lines, Ultimates included). */
export const BOOK_TABS = ['all', 'unique', 'class', 'enemy'] as const;
export type BookTab = (typeof BOOK_TABS)[number];
export const kindOfTab = (tab: SkillBookFilter['group']): TreeKind | null => (tab === 'all' ? null : KIND_OF_GROUP[tab]);

export interface TreeNodeVm {
  entry: SkillBookEntry;
  /** Its row (0 = top) and its place across the row (0–1). */
  row: number;
  x: number;
  /** The nodes (skill ids) a line runs down from; for a swap, the one node beside it whose slot it takes. */
  from: string[];
  /** A species' own skill in place of the line's (drawn with a dashed link sideways to that slot). */
  swap: boolean;
}

export interface SkillTreeVm {
  key: string;
  kind: TreeKind;
  title: string;
  element: Element | null;
  classId: ClassId | null;
  /** The label of each row ("Tầng 2", "Cấp 10", "Bậc 3"); '' for a row that carries on the one above. */
  rows: string[];
  nodes: TreeNodeVm[];
}

const spread = (list: SkillBookEntry[], row: number, from: (s: SkillBookEntry) => string[]): TreeNodeVm[] =>
  list.map((entry, i) => ({ entry, row, x: (i + 0.5) / list.length, from: from(entry), swap: entry.ownSpecies }));

/** A line: its Unique slots in rows by the level they open at (a species' swap beside the slot), then the Ultimate. */
function lineTree(lineage: (typeof LINEAGE_LIST)[number], all: readonly SkillBookEntry[]): SkillTreeVm {
  const mine = all.filter((s) => s.lineage === lineage.id);
  const levels = [...new Set(AB.levels.uniqueUnlockLevels)].sort((a, b) => a - b);
  const rows: SkillBookEntry[][] = levels.map((lv) => mine.filter((s) => s.group === 'unique' && s.opensAt === lv).sort((a, b) => (a.slot ?? 0) - (b.slot ?? 0) || Number(a.ownSpecies) - Number(b.ownSpecies)));
  rows.push(mine.filter((s) => s.group === 'ultimate').sort((a, b) => Number(a.ownSpecies) - Number(b.ownSpecies)));
  const above = (r: number) => (r === 0 ? [] : rows[r - 1]!.filter((p) => !p.ownSpecies).map((p) => p.id));
  const slotOf = (list: SkillBookEntry[], s: SkillBookEntry) => list.find((p) => !p.ownSpecies && p.slot === s.slot)?.id;
  const nodes = rows.flatMap((list, r) => spread(list, r, (s) => (s.ownSpecies ? [slotOf(list, s) ?? ''].filter(Boolean) : above(r))));
  return {
    key: lineage.id,
    kind: 'line',
    title: lineageName(lineage.id),
    element: lineage.element as Element,
    classId: null,
    rows: [...levels.map((level) => t(B().level, { level })), B().ranks.ultimate],
    nodes,
  };
}

/** A class tree as the game lays it out (the profile's tree tab): rows by tier, lines to what each node needs. */
function classTree(classId: ClassId, all: readonly SkillBookEntry[]): SkillTreeVm {
  const nodes = TREES[classId] ?? [];
  const at = treeLayout(nodes);
  const bySkill = new Map(all.map((s) => [s.id, s]));
  const skillOfNode = new Map(nodes.map((n) => [n.id, n.skill]));
  const rows = Math.max(1, ...[...at.values()].map((p) => p.row + 1));
  return {
    key: classId,
    kind: 'class',
    title: className(classId),
    element: null,
    classId,
    rows: Array.from({ length: rows }, (_, i) => t(B().tier, { tier: i + 1 })),
    nodes: nodes.flatMap((n) => {
      const entry = bySkill.get(n.skill);
      const p = at.get(n.id);
      if (!entry || !p) return [];
      return [{ entry, row: p.row, x: p.x, from: n.requires.map((r) => skillOfNode.get(r.node) ?? '').filter(Boolean), swap: false }];
    }),
  };
}

/** The monsters' skills of one element: rows by rank, at most four nodes a row. */
function shelfTree(element: ElementPick, all: readonly SkillBookEntry[]): SkillTreeVm {
  const mine = all.filter((s) => s.group === 'enemy' && elementPickOf(s.element) === element);
  const rows: { label: string; list: SkillBookEntry[] }[] = [];
  for (const rank of SKILL_RANKS) {
    const list = mine.filter((s) => s.rank === rank);
    for (let i = 0; i < list.length; i += 4) rows.push({ label: i === 0 ? B().ranks[rank] : '', list: list.slice(i, i + 4) });
  }
  return {
    key: element,
    kind: 'shelf',
    title: element === 'NONE' ? B().noElement : elementName(element),
    element: element === 'NONE' ? null : element,
    classId: null,
    rows: rows.map((r) => r.label),
    nodes: rows.flatMap((r, i) => spread(r.list, i, () => [])),
  };
}

/** Every tree of one kind, whole (filters only dim nodes; the view folds a tree with nothing left). */
export function skillTrees(kind: TreeKind, all: readonly SkillBookEntry[] = skillBookEntries()): SkillTreeVm[] {
  if (kind === 'line') return LINEAGE_LIST.map((l) => lineTree(l, all));
  if (kind === 'class') return CLASS_LIST.map((c) => classTree(c.id, all));
  return ([...ELEMENTS, 'NONE'] as ElementPick[]).map((e) => shelfTree(e, all)).filter((tr) => tr.nodes.length > 0);
}

/** Does a node light up under the filter? The tab picks the trees, so the group is not asked again. */
export const nodeMatches = (s: SkillBookEntry, f: SkillBookFilter): boolean => matchesSkill(s, { ...f, group: 'all' });

/** How many skills a tab holds under the other filters. */
export const countTab = (all: readonly SkillBookEntry[], f: SkillBookFilter, tab: BookTab): number =>
  all.reduce((n, s) => n + (nodeMatches(s, f) && (tab === 'all' || KIND_OF_GROUP[s.group] === kindOfTab(tab)) ? 1 : 0), 0);

/** How many skills each value of a filter would leave, the other filters held (the chips show it). */
export function countBy<K extends keyof SkillBookFilter>(all: readonly SkillBookEntry[], f: SkillBookFilter, key: K, value: SkillBookFilter[K]): number {
  const g = { ...f, [key]: value };
  return all.reduce((n, s) => n + (matchesSkill(s, g) ? 1 : 0), 0);
}
