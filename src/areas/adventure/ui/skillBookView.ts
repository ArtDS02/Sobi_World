// The skill book dialog's body (bảng kỹ năng, sổ tay khám phá): the filter column (skillBookFilters.ts), the trees in the middle — the
// lines (Unique slots by the level they open at, then the Ultimate), the class trees (tiers, lines to what each node needs), the
// monsters' skills by element and rank — as round nodes with the skill's picture and name, and the picked node's details on the right.
// A monster skill not found yet is a "???" silhouette that says where to look; a skill the companions have wears a ✓. A node that
// misses the filters dims; a tree with nothing left folds away. Only the trees and the details scroll. The state lives in the dialog
// controller; a click changes it and asks for a redraw.
import { t } from '../../../i18n/format';
import { el } from '../../../ui/dom';
import { B, book, countWith, lights, type SetBook, type SkillBookState } from './skillBookKit';
import { filterColumn } from './skillBookFilters';
import { BOOK_TABS, TREE_KINDS, elementPickOf, emptySkillFilter, kindOfTab, type SkillBookEntry, type SkillTreeVm, type TreeKind } from './skillBookVm';
import { isHidden, skillHomes, type SkillProgress } from './skillDiscovery';
import { classIcon, elementIcon, skillIcon } from './viewKit';
import { elementName } from './vmKit';

export { emptySkillBook } from './skillBookKit';

// ---- trees -----------------------------------------------------------------------------------------------------------------

const SVG_NS = 'http://www.w3.org/2000/svg';
function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string>): SVGElementTagNameMap[K] {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
}

/** Line units of one row in the SVG (the CSS row, --st-row); a node fills the top NODE units, its lines run in the gap below. RING is
 *  the height of a ring's centre (a swap's sideways link). */
const ROW = 100;
const NODE = 78;
const RING = 23;

function treeCard(tree: SkillTreeVm, picked: string | null, s: SkillBookState, set: SetBook, p: SkillProgress): HTMLElement | null {
  const lit = new Set(tree.nodes.filter((n) => lights(n.entry, s, p)).map((n) => n.entry.id));
  if (lit.size === 0) return null;
  const rows = tree.rows.length;
  const height = (rows - 1) * ROW + NODE;
  const at = new Map(tree.nodes.map((n) => [n.entry.id, n]));
  const lines = svg('svg', { class: 'skill-tree__lines', viewBox: `0 0 100 ${height}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  for (const n of tree.nodes) {
    for (const id of n.from) {
      const up = at.get(id);
      if (!up) continue;
      if (n.swap) {
        const y = n.row * ROW + RING;
        lines.append(svg('path', { d: `M ${up.x * 100} ${y} L ${n.x * 100} ${y}`, class: `is-swap${lit.has(n.entry.id) ? ' is-lit' : ''}`, 'vector-effect': 'non-scaling-stroke' }));
        continue;
      }
      const y1 = up.row * ROW + NODE;
      const y2 = n.row * ROW + 2;
      const mid = (y1 + y2) / 2;
      lines.append(
        svg('path', {
          d: `M ${up.x * 100} ${y1} C ${up.x * 100} ${mid}, ${n.x * 100} ${mid}, ${n.x * 100} ${y2}`,
          class: lit.has(id) && lit.has(n.entry.id) ? 'is-lit' : '',
          'vector-effect': 'non-scaling-stroke',
        }),
      );
    }
  }
  const nodes = tree.nodes.map((n) => {
    const e = n.entry;
    const hidden = isHidden(e, p);
    const name = hidden ? B().hidden : e.name;
    return el(
      'button',
      {
        class: `skill-tree__node is-${e.rank}${lit.has(e.id) ? '' : ' is-dim'}${e.id === picked ? ' is-picked' : ''}${n.swap ? ' is-swap' : ''}${hidden ? ' is-hidden' : ''}`,
        attrs: { type: 'button', style: `left:${n.x * 100}%;top:calc(${n.row} * var(--st-row))`, title: name, 'aria-pressed': String(e.id === picked) },
        on: { click: () => set({ ...s, picked: e.id }) },
      },
      ring(e, hidden, p.owned.has(e.id)),
      el('b', { class: 'skill-tree__name', text: name }),
    );
  });
  const badge = tree.element ? elementIcon(tree.element) : tree.classId ? classIcon(tree.classId) : null;
  return el(
    'article',
    { class: `skill-tree is-${tree.kind}` },
    el('header', { class: 'skill-tree__head' }, badge, el('b', { text: tree.title }), el('small', { text: `${lit.size}/${tree.nodes.length}` })),
    el(
      'div',
      { class: 'skill-tree__graph', attrs: { style: `--st-rows:${rows}` } },
      ...tree.rows.map((label, i) => (label ? el('span', { class: 'skill-tree__row-label', text: label, attrs: { style: `top:calc(${i} * var(--st-row))` } }) : null)),
      lines,
      ...nodes,
    ),
  );
}

/** A skill's round picture: its icon (a silhouette while hidden), a ✓ when a companion has it. */
function ring(e: SkillBookEntry, hidden: boolean, owned: boolean, big = false): HTMLElement {
  const pickEl = elementPickOf(e.element);
  return el(
    'span',
    { class: `skill-tree__ring is-${pickEl.toLowerCase()}${big ? ` is-big is-${e.rank}` : ''}${hidden ? ' is-hidden' : ''}` },
    skillIcon(e.id, pickEl === 'NONE' ? null : pickEl, hidden ? B().hidden : e.name, 'skill-tree__pic'),
    hidden ? el('i', { class: 'skill-tree__q', text: '?', attrs: { 'aria-hidden': 'true' } }) : null,
    owned ? el('i', { class: 'skill-tree__owned', text: '✓', attrs: { title: B().owned, 'aria-label': B().owned } }) : null,
  );
}

// ---- details -----------------------------------------------------------------------------------------------------------------

function details(e: SkillBookEntry | null, p: SkillProgress): HTMLElement {
  if (!e) return el('aside', { class: 'skill-book__detail is-empty' }, el('p', { text: B().pickHint }));
  const pickEl = elementPickOf(e.element);
  const hidden = isHidden(e, p);
  const fact = (label: string, ...value: (string | HTMLElement)[]) => el('div', { class: 'skill-book__fact' }, el('span', { text: label }), el('b', {}, ...value));
  const homes = hidden ? skillHomes(e.id) : [];
  return el(
    'aside',
    { class: `skill-book__detail${hidden ? ' is-hidden' : ''}`, attrs: { 'aria-live': 'polite' } },
    el(
      'header',
      { class: 'skill-book__detail-head' },
      ring(e, hidden, p.owned.has(e.id), true),
      el('h3', { text: hidden ? B().hidden : e.name }),
      el(
        'div',
        { class: 'skill-book__chips' },
        pickEl === 'NONE'
          ? el('span', { class: 'skill-book__el is-none', text: e.element === 'SELF' ? B().ownElement : B().noElement })
          : el('span', { class: `skill-book__el is-${pickEl.toLowerCase()}` }, elementIcon(pickEl), el('span', { text: elementName(pickEl) })),
        el('span', { class: `skill-book__rank is-${e.rank}`, text: B().ranks[e.rank] }),
        p.owned.has(e.id) ? el('span', { class: 'skill-book__owned', text: `✓ ${B().owned}` }) : null,
      ),
    ),
    hidden
      ? el('div', { class: 'skill-book__facts' }, el('p', { class: 'skill-book__desc', text: B().hiddenHint }), fact(B().factWhere, homes.length ? homes.join(', ') : B().nowhere))
      : el(
          'div',
          { class: 'skill-book__facts' },
          el('p', { class: 'skill-book__desc', text: e.desc }),
          fact(B().factTarget, e.target),
          fact(B().factCost, e.cost),
          e.group !== 'enemy' && e.origin ? fact(B().factFrom, e.origin) : null,
          e.users.length > 0 ? fact(B().factUsers, ...e.users.flatMap((name, index) => [
            ...(index ? [', '] : []),
            el('span', { class: 'foe-name', text: name }),
          ])) : null,
        ),
  );
}

// ---- body ------------------------------------------------------------------------------------------------------------------

function tabs(s: SkillBookState, set: SetBook, p: SkillProgress): HTMLElement {
  return el(
    'nav',
    { class: 'skill-book__tabs', attrs: { role: 'tablist', 'aria-label': B().title } },
    ...BOOK_TABS.map((g) =>
      el(
        'button',
        {
          class: s.filter.group === g ? 'is-on' : '',
          attrs: { type: 'button', role: 'tab', 'aria-selected': String(s.filter.group === g), title: B().groups[g] },
          on: { click: () => set({ ...s, filter: { ...s.filter, group: g, classId: g === 'all' || g === 'class' ? s.filter.classId : '' } }, true) },
        },
        el('span', { text: B().tabs[g] }),
        el('small', { text: String(countWith({ ...s, filter: { ...s.filter, group: g } }, p)) }),
      ),
    ),
  );
}

/** The whole body: filters, the trees under the tabs, the picked skill's details. `p`: what is found and owned in this save. */
export function skillBookBody(s: SkillBookState, set: SetBook, p: SkillProgress): HTMLElement {
  const { all, trees } = book();
  const f = s.filter;
  const kind = kindOfTab(f.group);
  const kinds = kind ? [kind] : TREE_KINDS;
  const lit = kinds.flatMap((k) => trees[k].flatMap((tr) => tr.nodes.filter((n) => lights(n.entry, s, p)).map((n) => n.entry)));
  const picked = lit.find((e) => e.id === s.picked) ?? lit[0] ?? null;
  const filtered = !!(f.element || f.rank || f.classId || s.collect);
  const KIND_TITLE: Record<TreeKind, string> = { line: B().groups.unique, class: B().groups.class, shelf: B().groups.enemy };
  const blocks = kinds.flatMap((k) => {
    const cards = trees[k].map((tr) => treeCard(tr, picked?.id ?? null, s, set, p)).filter((c): c is HTMLElement => c !== null);
    if (cards.length === 0) return [];
    return [el('section', { class: 'skill-book__kind' }, kind ? null : el('h3', { class: 'skill-book__kind-head', text: KIND_TITLE[k] }), el('div', { class: `skill-book__trees-grid is-${k}` }, ...cards))];
  });
  const status = el(
    'div',
    { class: 'skill-book__status' },
    el('span', { text: t(B().count, { shown: new Set(lit.map((e) => e.id)).size, total: all.length }) }),
    filtered ? el('button', { class: 'skill-book__reset', text: B().clear, attrs: { type: 'button' }, on: { click: () => set({ ...s, filter: { ...emptySkillFilter(), group: f.group }, collect: '' }, true) } }) : null,
  );
  return el(
    'div',
    { class: 'skill-book' },
    filterColumn(s, set, p),
    el(
      'div',
      { class: 'skill-book__main' },
      tabs(s, set, p),
      status,
      el('div', { class: 'skill-book__body' }, el('div', { class: 'skill-book__trees' }, ...(blocks.length ? blocks : [el('p', { class: 'skill-book__empty', text: B().empty })])), details(picked, p)),
    ),
  );
}
