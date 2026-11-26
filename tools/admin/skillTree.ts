// Admin "Dữ liệu chiến đấu" → "Cây kỹ năng" (#/combat-db/tree): every Adventure skill laid out where it lives — the four class trees as
// graphs (tier rows, lines to what each node needs), the nine lines as a path (Unique slots 1–4 by unlock level, then the Ultimate,
// with the species that swap a slot), and the monsters' skills by element. Filters (group, element, class, rank) dim the skills that
// do not match inside a tree, line or shelf, so it keeps its shape; a tree, line or shelf with nothing left folds away. Read-only; a node opens the skill's
// detail panel (data-skill, handled by combatDb.ts). Groups, ranks and the filter rule come from the game's own skillBookVm.
import { CLASS_LIST, LINEAGE_LIST, NODES, TREES, type ClassId } from '../../src/areas/adventure/logic/config/content';
import { treeLayout } from '../../src/areas/adventure/ui/sheetTree';
import {
  SKILL_GROUPS,
  SKILL_RANKS,
  countBy,
  elementPickOf,
  emptySkillFilter,
  matchesSkill,
  skillBookEntries,
  type SkillBookEntry,
  type SkillBookFilter,
  type SkillGroup,
  type SkillRank,
} from '../../src/areas/adventure/ui/skillBookVm';
import { ELEMENTS, type Element } from '../../src/systems/combat/types';
import { esc } from './labels';
import './skillTree.css';

export interface TreeArt {
  /** URL of a manifest picture, or null when it has none. */
  url(id: string): string | null;
  elementName(e: string | null): string;
  className(c: string): string;
  elementColor(e: string | null): string | null;
}

const GROUP_LABEL: Record<SkillGroup | 'all', string> = { all: 'Tất cả', unique: 'Kỹ năng dòng', ultimate: 'Tuyệt kỹ', class: 'Kỹ năng class', enemy: 'Kỹ năng quái' };
const RANK_LABEL: Record<SkillRank, string> = { support: 'Hỗ trợ', r1: 'Bậc 1', r2: 'Bậc 2', r3: 'Bậc 3', ultimate: 'Tuyệt kỹ' };
const RANK_HINT = 'Cấp bậc = sức mạnh một lần dùng (power × số đòn): Bậc 1 < 0,9 · Bậc 2 < 1,4 · Bậc 3 ≥ 1,4; Hỗ trợ không gây sát thương. Cùng ngưỡng với bậc lực của chuẩn animation.';

let cache: SkillBookEntry[] | null = null;
const entries = () => (cache ??= skillBookEntries());
const byId = () => new Map(entries().map((s) => [s.id, s]));

/** A chip click: `key:value`. Picking the chosen value again clears it (the group falls back to all). */
export function applyTreeChip(f: SkillBookFilter, token: string): SkillBookFilter {
  const [key, value = ''] = token.split(':') as [keyof SkillBookFilter, string];
  if (!(key in f)) return f;
  const same = (f[key] as string) === value;
  return { ...f, [key]: same ? (key === 'group' ? 'all' : '') : value } as SkillBookFilter;
}

export const emptyTreeFilter = emptySkillFilter;

function chipRow(title: string, chips: string[], hint = ''): string {
  return `<div class="stree-filter"${hint ? ` title="${esc(hint)}"` : ''}><span class="stree-filter__label">${esc(title)}</span><div class="stree-filter__chips">${chips.join('')}</div></div>`;
}

function chip(token: string, on: boolean, label: string, count: number, icon = '', cls = ''): string {
  return `<button type="button" class="stree-chip${on ? ' is-on' : ''}${count === 0 && !on ? ' is-empty' : ''} ${cls}" data-st="${esc(token)}" aria-pressed="${on}">${icon}<span>${esc(label)}</span><small>${count}</small></button>`;
}

function filters(f: SkillBookFilter, a: TreeArt): string {
  const all = entries();
  const img = (id: string) => {
    const u = a.url(id);
    return u ? `<img src="${esc(u)}" alt="" />` : '';
  };
  return `<div class="stree-filters">
    ${chipRow('Nhóm', (['all', ...SKILL_GROUPS] as const).map((g) => chip(`group:${g}`, f.group === g, GROUP_LABEL[g], countBy(all, f, 'group', g))))}
    ${chipRow('Nguyên tố', [...ELEMENTS.map((e) => chip(`element:${e}`, f.element === e, a.elementName(e), countBy(all, f, 'element', e), img(`ui_icon_elem_${e.toLowerCase()}`), 'is-el')), chip('element:NONE', f.element === 'NONE', 'Không hệ', countBy(all, f, 'element', 'NONE'))])}
    ${chipRow('Class', CLASS_LIST.map((c) => chip(`classId:${c.id}`, f.classId === c.id, a.className(c.id), countBy(all, f, 'classId', c.id), img(`ui_icon_class_${c.id}`))), 'Lọc class chỉ giữ kỹ năng trong cây class đó.')}
    ${chipRow('Cấp bậc', SKILL_RANKS.map((r) => chip(`rank:${r}`, f.rank === r, RANK_LABEL[r], countBy(all, f, 'rank', r), `<i class="stree-dot is-${r}"></i>`)), RANK_HINT)}
  </div>`;
}

/** One skill as a round node (trees) or a pill (lines, monsters). */
function skillPic(s: SkillBookEntry, a: TreeArt): string {
  const own = a.url(`ui_${s.id}`);
  const pick = elementPickOf(s.element);
  const fallback = pick === 'NONE' ? a.url('ui_icon_adv_skill') : a.url(`ui_icon_elem_${pick.toLowerCase()}`);
  const u = own ?? fallback;
  return u ? `<img class="stree-pic${own ? '' : ' is-fallback'}" src="${esc(u)}" alt="" loading="lazy" />` : '<span class="stree-pic is-empty">✨</span>';
}

const colorVar = (s: SkillBookEntry, a: TreeArt) => {
  const c = a.elementColor(elementPickOf(s.element) === 'NONE' ? null : (s.element as string));
  return c ? ` style="--el:${c}"` : '';
};

function pill(s: SkillBookEntry, f: SkillBookFilter, a: TreeArt, note = ''): string {
  const dim = !matchesSkill(s, f);
  return `<button type="button" class="stree-pill is-${s.rank}${dim ? ' is-dim' : ''}" data-skill="${esc(s.id)}" title="${esc(`${s.name} — ${s.desc}`)}"${colorVar(s, a)}>${skillPic(s, a)}<span class="stree-pill__text"><b>${esc(s.name)}</b><small>${esc(note || RANK_LABEL[s.rank])}</small></span></button>`;
}

// ---- class trees -------------------------------------------------------------------------------------------------------------

/** A tier row's height; a node (ring, name, cost line) takes the top ~84 px, its lines run in the gap below. */
const ROW = 136;
const NODE_H = 86;

function classTree(classId: ClassId, f: SkillBookFilter, a: TreeArt): string {
  const nodes = TREES[classId] ?? [];
  const skills = byId();
  const at = treeLayout(nodes);
  const rows = Math.max(1, ...[...at.values()].map((p) => p.row + 1));
  const height = (rows - 1) * ROW + NODE_H;
  const lines = nodes
    .flatMap((n) => {
      const to = at.get(n.id)!;
      return (NODES[n.id]?.requires ?? []).map((r) => {
        const from = at.get(r.node);
        if (!from) return '';
        const y1 = from.row * ROW + NODE_H;
        const y2 = to.row * ROW + 2;
        const mid = (y1 + y2) / 2;
        const lit = matchesSkill(skills.get(n.skill)!, f) && matchesSkill(skills.get(NODES[r.node]!.skill)!, f);
        return `<path d="M ${from.x * 100} ${y1} C ${from.x * 100} ${mid}, ${to.x * 100} ${mid}, ${to.x * 100} ${y2}" class="${lit ? 'is-lit' : ''}" vector-effect="non-scaling-stroke"><title>Cần ${esc(skills.get(NODES[r.node]!.skill)?.name ?? r.node)} cấp ${r.level}</title></path>`;
      });
    })
    .join('');
  const dots = nodes
    .map((n) => {
      const p = at.get(n.id)!;
      const s = skills.get(n.skill);
      if (!s) return '';
      const dim = !matchesSkill(s, f);
      const sub = n.starter ? '★ Có sẵn' : `Mở ${n.unlockCost} SP`;
      return `<button type="button" class="stree-node is-${s.rank}${dim ? ' is-dim' : ''}" data-skill="${esc(s.id)}" style="left:${p.x * 100}%;top:${p.row * ROW}px" title="${esc(`${s.name} — ${s.desc}`)}">
        <span class="stree-node__ring">${skillPic(s, a)}</span><b>${esc(s.name)}</b><small>${sub} · ${n.upgradeCost.length} cấp</small></button>`;
    })
    .join('');
  const tiers = Array.from({ length: rows }, (_, i) => `<span class="stree-tier" style="top:${i * ROW + 12}px">Tầng ${i + 1}</span>`).join('');
  const icon = a.url(`ui_icon_class_${classId}`);
  const hits = nodes.filter((n) => skills.get(n.skill) && matchesSkill(skills.get(n.skill)!, f)).length;
  if (hits === 0) return '';
  return `<article class="stree-card">
    <header class="stree-card__head">${icon ? `<img src="${esc(icon)}" alt="" />` : ''}<b>${esc(a.className(classId))}</b><small>${hits}/${nodes.length} khớp</small></header>
    <div class="stree-graph" style="height:${height}px">${tiers}<svg class="stree-lines" viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>${dots}</div>
  </article>`;
}

// ---- lines -------------------------------------------------------------------------------------------------------------------

/** A species that swaps the slot: its name, then its own skill. */
const swap = (s: SkillBookEntry, f: SkillBookFilter, a: TreeArt, owners: ReadonlyMap<string, string>) =>
  `<div class="stree-swap"><span>↳ ${esc(owners.get(s.id) ?? 'Riêng một loài')}</span>${pill(s, f, a)}</div>`;

function lineRows(f: SkillBookFilter, a: TreeArt, owners: ReadonlyMap<string, string>): string {
  const skills = byId();
  return LINEAGE_LIST.map((l) => {
    const color = a.elementColor(l.element);
    const icon = a.url(`ui_icon_elem_${l.element.toLowerCase()}`);
    const swaps = entries().filter((s) => s.ownSpecies && s.lineage === l.id);
    const slots = l.unique
      .map((id, i) => {
        const s = skills.get(id);
        const extra = swaps.filter((w) => w.slot === i);
        return `<div class="stree-slot"><span class="stree-slot__head">Ô ${i + 1} · cấp ${s?.opensAt ?? '—'}</span>${s ? pill(s, f, a) : '—'}${extra.map((w) => swap(w, f, a, owners)).join('')}</div>`;
      })
      .join('<span class="stree-arrow" aria-hidden="true">›</span>');
    const ult = skills.get(l.ultimate);
    const ownUlts = swaps.filter((w) => w.slot === null);
    const hits = [...l.unique, l.ultimate, ...swaps.map((w) => w.id)].filter((id) => skills.get(id) && matchesSkill(skills.get(id)!, f)).length;
    if (hits === 0) return '';
    return `<div class="stree-line"${color ? ` style="--el:${color}"` : ''}>
      <div class="stree-line__name">${icon ? `<img src="${esc(icon)}" alt="" />` : ''}<span><b>${esc(l.nameVi)}</b><small>${esc(a.elementName(l.element))} · ${esc(l.guardianVi)}</small></span></div>
      <div class="stree-line__path">${slots}<span class="stree-arrow is-ult" aria-hidden="true">»</span><div class="stree-slot is-ult"><span class="stree-slot__head">Tuyệt kỹ</span>${ult ? pill(ult, f, a) : '—'}${ownUlts.map((w) => swap(w, f, a, owners)).join('')}</div></div>
    </div>`;
  }).join('');
}

// ---- monsters ----------------------------------------------------------------------------------------------------------------

function monsterShelves(f: SkillBookFilter, a: TreeArt): string {
  const foes = entries().filter((s) => s.group === 'enemy');
  const shelves: [Element | 'NONE', SkillBookEntry[]][] = [...ELEMENTS.map((e) => [e, foes.filter((s) => elementPickOf(s.element) === e)] as [Element, SkillBookEntry[]]), ['NONE', foes.filter((s) => elementPickOf(s.element) === 'NONE')]];
  return shelves
    .filter(([, list]) => list.length > 0)
    .map(([e, list]) => {
      const icon = e === 'NONE' ? null : a.url(`ui_icon_elem_${e.toLowerCase()}`);
      const color = e === 'NONE' ? null : a.elementColor(e);
      const hits = list.filter((s) => matchesSkill(s, f)).length;
      if (hits === 0) return '';
      return `<div class="stree-shelf"${color ? ` style="--el:${color}"` : ''}><h4>${icon ? `<img src="${esc(icon)}" alt="" />` : ''}${esc(e === 'NONE' ? 'Không hệ' : a.elementName(e))}<small>${list.length}</small></h4><div class="stree-shelf__list">${list.map((s) => pill(s, f, a, s.users.length ? `${RANK_LABEL[s.rank]} · ${s.users.length} quái` : RANK_LABEL[s.rank])).join('')}</div></div>`;
    })
    .join('');
}

/** The whole tab. `owners`: a species-only skill id → the names of the species that have it (from the combat database). */
export function skillTreeTab(f: SkillBookFilter, a: TreeArt, owners: ReadonlyMap<string, string>): string {
  const all = entries();
  const shown = all.filter((s) => matchesSkill(s, f)).length;
  const any = (g: SkillGroup[]) => all.some((s) => g.includes(s.group) && matchesSkill(s, f));
  const active = f.group !== 'all' || !!f.element || !!f.classId || !!f.rank;
  const section = (title: string, sub: string, body: string, show: boolean) => (show ? `<section class="stree-section"><h3>${esc(title)}<small>${esc(sub)}</small></h3>${body}</section>` : '');
  const sections = [
    section('Cây class', '4 cây · 3 tầng · nút sáng là nút khớp bộ lọc; đường nối = điều kiện mở', `<div class="stree-cards">${CLASS_LIST.map((c) => classTree(c.id, f, a)).join('')}</div>`, any(['class'])),
    section('Dòng nguyên tố', '9 dòng · ô 1–4 mở theo cấp, rồi Tuyệt kỹ; ↳ = loài thay kỹ năng của ô đó', `<div class="stree-lines-list">${lineRows(f, a, owners)}</div>`, any(['unique', 'ultimate'])),
    section('Kỹ năng quái', 'Theo nguyên tố; số quái dùng trong chú thích', `<div class="stree-shelves">${monsterShelves(f, a)}</div>`, any(['enemy'])),
  ].join('');
  return `<div class="stree">
    ${filters(f, a)}
    <div class="stree-status"><span>Khớp <b>${shown}</b> / ${all.length} kỹ năng</span><button type="button" class="btn btn-small" data-st-clear ${active ? '' : 'disabled'}>✕ Xoá bộ lọc</button></div>
    ${sections || '<p class="stree-empty">Không có kỹ năng nào khớp bộ lọc.</p>'}
  </div>`;
}
