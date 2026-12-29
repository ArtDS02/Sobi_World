// A companion's profile (update 1.1 layout): on the left who it is — portrait, class, elements, level, the points to spend, the First
// Guardian it descends from —, on the right one of five pages in stitched groups: stats with the experience books, skills, the class
// tree with the picked skill's card, the gear, the temple. A pure function of the sheet; the dialog (adventureDialogs.ts) redraws it.
import type { RosterEntry } from '../../../core/area-registry/registry';
import { itemArtId } from '../../../core/config/assetIds';
import type { ItemId } from '../../../core/config/ids';
import { ITEM_IDS } from '../../../core/config/items';
import type { WorldSave } from '../../../core/save/world';
import { formatInt, t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import type { StatKey } from '../../../systems/combat/types';
import { EQUIPMENT_SLOTS, type EquipmentSlot } from '../../../systems/equipment';
import { art } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import { foeTextNodes } from '../../../ui/foeText';
import { equipItem, unequipSlotOf } from '../logic/actions/camp';
import { changeClass, resetTree, setLoadout, stepNode, useScroll } from '../logic/actions/growth';
import { EQUIPMENT_DEFS, NODES } from '../logic/config/content';
import { equipmentText, type NodeVm, type SheetVm, type SkillVm } from './fighterVm';
import { treeGraph } from './sheetTree';
import { actionButton, classIcon, skillIcon } from './viewKit';
import { className, errorText, nameOfItem, probe, type AdventureRun } from './vmKit';
import { growSection } from './workshopView';

export type SheetTab = 'stats' | 'skills' | 'tree' | 'gear' | 'temple';
const TABS: readonly SheetTab[] = ['stats', 'skills', 'tree', 'gear', 'temple'];
const S = () => vi.adventure.sheet;
const tabLabel = (tab: SheetTab): string => ({ stats: S().tabStats, skills: S().tabSkills, tree: S().tabTree, gear: S().tabGear, temple: S().tabTemple })[tab];

const STAT_ART: Partial<Record<StatKey, string>> = { hp: 'ui_icon_health', mp: 'ui_icon_xp', crit: 'ui_icon_adv_attack' };

export interface SheetCtx {
  v: SheetVm;
  w: WorldSave;
  roster: readonly RosterEntry[];
  now: number;
  tab: SheetTab;
  /** The node picked in the tree; null = the first one that can open. */
  picked: string | null;
  show: (tab: SheetTab, node?: string | null) => void;
  dispatch: (run: AdventureRun) => void;
}

const group = (title: string, cls: string, ...inside: (Node | null)[]): HTMLElement => el('section', { class: `adventure-sheet__group ${cls}`.trim() }, el('h4', { text: title }), ...inside);

function skillRow(s: SkillVm, cls = ''): HTMLElement {
  return el(
    'li',
    { class: `adventure-sheet__skill${s.opensAt !== null ? ' is-locked' : ''} ${cls}`.trim(), attrs: { title: s.desc } },
    skillIcon(s.id, s.element, s.name),
    el(
      'div',
      {},
      el('b', { text: `${s.name}${s.maxLevel > 1 ? ` · ${t(S().nodeLevel, { level: s.level, max: s.maxLevel })}` : ''}` }),
      el('small', { text: [s.cost, s.opensAt !== null ? t(S().opensAt, { level: s.opensAt }) : ''].filter(Boolean).join(' · ') }),
      el('p', { text: s.desc }),
    ),
  );
}

function treeNode(n: NodeVm, c: SheetCtx): HTMLElement {
  const { key } = c.v;
  const { roster } = c;
  return el(
    'div',
    { class: `adventure-tree__node is-${n.level > 0 ? 'open' : n.step?.reason ? 'locked' : 'ready'}${n.carried ? ' is-carried' : ''}` },
    el('b', { class: 'adventure-sheet__skill-name' }, skillIcon(n.skill.id, n.skill.element, n.skill.name), el('span', { text: n.skill.name })),
    el('small', { text: n.level > 0 ? t(S().nodeLevel, { level: n.level, max: n.skill.maxLevel }) : n.needs ? t(S().needs, { nodes: n.needs }) : '' }),
    el('small', { class: 'adventure-tree__desc', text: `${n.skill.cost} · ${n.skill.desc}` }),
    el(
      'div',
      { class: 'adventure-tree__buttons' },
      n.step ? actionButton(n.step, () => {
            // The card stays on the skill just opened (to upgrade or carry it), never slides to the next one that can open.
            c.show('tree', n.id);
            c.dispatch((w, x) => stepNode(w, { key, nodeId: n.id, roster }, x));
          }) : el('small', { text: S().maxed }),
      n.carry
        ? actionButton(n.carry, () => {
            const carried = c.v.nodes.filter((x) => x.carried).map((x) => NODES[x.id]!.skill);
            const skill = NODES[n.id]!.skill;
            const next = n.carried ? carried.filter((s) => s !== skill) : [...carried, skill];
            c.dispatch((ww, x) => setLoadout(ww, { key, skills: next, roster }, x));
          }, 'c-button--ghost')
        : null,
    ),
  );
}

function statsPage({ v, w, roster, now, dispatch }: SheetCtx): HTMLElement {
  const E = vi.adventure.engage.sheet;
  return el(
    'div',
    { class: 'adventure-sheet__page is-stats' },
    group(S().tabStats, '', el('dl', {}, ...v.stats.map((s) => el('div', {}, art(STAT_ART[s.key] ?? `ui_icon_stat_${s.key}`, 'adventure-sheet__stat-art'), el('dt', { text: s.name }), el('dd', { text: formatInt(s.value) }))))),
    growSection(w, v.key, roster, now, dispatch),
    group(
      E.honor,
      '',
      v.honors.some((h) => h.earned) ? null : el('p', { class: 'adventure-ui__note', text: E.honorNone }),
      el('ul', { class: 'adventure-sheet__honors' }, ...v.honors.map((h) => el('li', { class: `${h.earned ? 'is-earned' : 'is-locked'}${h.shown ? ' is-shown' : ''}`, attrs: { title: h.desc } }, el('b', { text: h.name }), el('small', { text: h.desc })))),
    ),
    group(E.feats, '', el('ul', { class: 'adventure-sheet__feats' }, ...v.feats.map((line) => el('li', {}, ...foeTextNodes(line))))),
  );
}

function skillsPage({ v, show }: SheetCtx): HTMLElement {
  const carried = v.nodes.filter((n) => n.carried);
  return el(
    'div',
    { class: 'adventure-sheet__page' },
    group(S().unique, '', el('ul', { class: 'adventure-sheet__skills' }, ...v.unique.map((s) => skillRow(s)))),
    group(S().ultimate, '', el('ul', { class: 'adventure-sheet__skills' }, skillRow(v.ultimate, 'is-ultimate'))),
    group(
      v.loadoutTitle,
      '',
      el('ul', { class: 'adventure-sheet__skills' }, ...carried.map((n) => skillRow(n.skill))),
      el('button', { class: 'c-button c-button--ghost adventure-sheet__to-tree', text: S().tabTree, attrs: { type: 'button' }, on: { click: () => show('tree') } }),
    ),
  );
}

function gearPage({ v, w, now, dispatch }: SheetCtx): HTMLElement {
  const { key } = v;
  const pieces = (slot: EquipmentSlot) => ITEM_IDS.filter((id) => EQUIPMENT_DEFS[id]?.slot === slot && (w.inventory.items[id] ?? 0) > 0);
  const card = (id: string, sub: string, label: string, run: AdventureRun, cls: string, variant = '') =>
    el('li', { class: `adventure-sheet__piece ${cls}`.trim() }, art(itemArtId(id as ItemId), 'adventure-sheet__piece-art', nameOfItem(id)), el('div', {}, el('b', { text: nameOfItem(id) }), el('small', { text: sub })), actionButton({ label, reason: errorText(probe(w, run, now)) }, () => dispatch(run), variant));
  return el(
    'div',
    { class: 'adventure-sheet__page' },
    ...EQUIPMENT_SLOTS.map((slot) => {
      const vm = v.slots.find((s) => s.slot === slot)!;
      const have = pieces(slot);
      return group(
        vm.label,
        'is-slot',
        el(
          'ul',
          { class: 'adventure-sheet__pieces' },
          vm.itemId
            ? card(vm.itemId, vm.bonus ?? '', vi.adventure.takeOff, (ww, c) => unequipSlotOf(ww, { key, slot }, c), 'is-worn', 'c-button--ghost')
            : el('li', { class: 'adventure-sheet__piece is-empty', text: have.length === 0 ? t(vi.adventure.noPieces, { slot: vm.label.toLowerCase() }) : vi.adventure.emptySlot }),
          ...have.map((id) => {
            const def = EQUIPMENT_DEFS[id]!;
            const level = def.levelReq > 1 ? ` · ${t(S().gearLevel, { level: def.levelReq })}` : '';
            return card(id, `${equipmentText(id)}${level} · ×${w.inventory.items[id] ?? 0}`, vi.adventure.putOn, (ww, c) => equipItem(ww, { key, itemId: id }, c), '');
          }),
        ),
      );
    }),
  );
}

function templePage({ v, roster, dispatch }: SheetCtx): HTMLElement {
  const { key } = v;
  return el(
    'div',
    { class: 'adventure-sheet__page' },
    group(
      S().tabTemple,
      'adventure-sheet__temple',
      el('p', { class: 'adventure-sheet__class' }, classIcon(v.classId), el('b', { text: t(S().classNow, { class: className(v.classId) }) })),
      v.temple.blocked ? el('p', { class: 'c-dialog__hint', text: v.temple.blocked }) : null,
      el('p', { class: 'c-dialog__hint', text: S().changeHint }),
      ...v.temple.classes.map((c) => el('div', { class: 'adventure-sheet__change' }, classIcon(c.classId), actionButton(c, () => dispatch((ww, x) => changeClass(ww, { key, classId: c.classId, roster }, x)), 'c-button--ghost'))),
      el('div', { class: 'adventure-sheet__change is-reset' }, actionButton(v.temple.reset, () => dispatch((ww, x) => resetTree(ww, { key, roster }, x)), 'c-button--ghost')),
    ),
  );
}

function page(c: SheetCtx): HTMLElement {
  const { v, roster } = c;
  if (c.tab === 'stats') return statsPage(c);
  if (c.tab === 'skills') return skillsPage(c);
  if (c.tab === 'gear') return gearPage(c);
  if (c.tab === 'temple') return templePage(c);
  return treeGraph(v, c.picked, (id) => c.show('tree', id), (n) => treeNode(n, c), v.scroll ? actionButton(v.scroll, () => c.dispatch((ww, x) => useScroll(ww, { key: v.key, roster }, x)), 'c-button--ghost') : null);
}

export function sheetBody(c: SheetCtx): HTMLElement {
  const { v } = c;
  return el(
    'div',
    { class: 'adventure-sheet' },
    el(
      'aside',
      { class: 'adventure-sheet__who' },
      art(v.art, 'adventure-sheet__art', v.title),
      el('p', { class: 'adventure-sheet__class' }, classIcon(v.classId), el('b', { text: className(v.classId) })),
      el('small', { text: v.elements }),
      el('span', { class: 'adventure-sheet__level', text: t(vi.adventure.card.level, { level: v.level }) }),
      el('button', { class: `adventure-sheet__points${v.sp > 0 ? ' has-points' : ''}`, attrs: { type: 'button' }, on: { click: () => c.show('tree') } }, el('b', { text: String(v.sp) }), el('span', { text: S().points })),
      el('div', { class: 'adventure-sheet__line' }, art(v.guardianArt, 'adventure-sheet__guardian', v.guardian), el('small', { text: v.guardian })),
    ),
    el(
      'div',
      { class: 'adventure-sheet__main' },
      el(
        'div',
        { class: 'adventure-sheet__tabs', attrs: { role: 'tablist' } },
        ...TABS.map((x) => el('button', { class: `c-button c-button--ghost${x === c.tab ? ' is-on' : ''}`, text: tabLabel(x), attrs: { type: 'button', role: 'tab', 'aria-selected': String(x === c.tab) }, on: { click: () => c.show(x) } })),
      ),
      page(c),
    ),
  );
}
