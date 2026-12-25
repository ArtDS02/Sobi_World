// What the skill book's pieces share: the dialog's state (filters, collection view, picked node), the entries and trees built once,
// and the one rule for a lit node — it passes the filters, sits in the open tab and fits the collection view (companions have it /
// still hidden). The option counts use the same rule, so a number always says what a click would show.
import { vi } from '../../../i18n/vi';
import { KIND_OF_GROUP, emptySkillFilter, kindOfTab, nodeMatches, skillBookEntries, skillTrees, type SkillBookEntry, type SkillBookFilter, type SkillTreeVm, type TreeKind } from './skillBookVm';
import { isHidden, type SkillProgress } from './skillDiscovery';

/** The collection view: every skill, the ones the companions have now, or the monster skills not found yet. */
export type CollectView = '' | 'owned' | 'unknown';

export interface SkillBookState {
  filter: SkillBookFilter;
  collect: CollectView;
  /** The node whose details show; null = the first lit node. */
  picked: string | null;
}

export const emptySkillBook = (): SkillBookState => ({ filter: emptySkillFilter(), collect: '', picked: null });

/** `top`: the filter changed, so the trees start from the top again. */
export type SetBook = (next: SkillBookState, top?: boolean) => void;

export const B = () => vi.adventure.skillBook;

// The entries and trees never change while the game runs (content is loaded once).
let cache: { all: SkillBookEntry[]; trees: Record<TreeKind, SkillTreeVm[]> } | null = null;
export function book() {
  if (cache) return cache;
  const all = skillBookEntries();
  cache = { all, trees: { line: skillTrees('line', all), class: skillTrees('class', all), shelf: skillTrees('shelf', all) } };
  return cache;
}

const inTab = (e: SkillBookEntry, tab: SkillBookFilter['group']) => tab === 'all' || KIND_OF_GROUP[e.group] === kindOfTab(tab);

/** Does the node light up (filters, collection view)? The tab is asked separately: it picks the trees. */
export const lights = (e: SkillBookEntry, s: SkillBookState, p: SkillProgress): boolean =>
  nodeMatches(e, s.filter) && (s.collect !== 'owned' || p.owned.has(e.id)) && (s.collect !== 'unknown' || isHidden(e, p));

/** How many skills of the open tab would light up with `next` instead of the current state. */
export const countWith = (next: SkillBookState, p: SkillProgress): number => book().all.filter((e) => inTab(e, next.filter.group) && lights(e, next, p)).length;
