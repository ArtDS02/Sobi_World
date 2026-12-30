// Admin "Cân bằng & tiến trình" (#/tuning/<tab>[/<table>]): the numbers the owner tunes, gathered by purpose from many content files —
// what opens when, prices, rewards, drops, recipes — with what follows from them worked out beside (tuningGroups.ts). One draft for all of
// it goes the way of the map tabs: keep in this browser → try in the game with a temporary save → apply (scripts/admin/tuningApi.ts), with
// a history. An edit changes the cells in place, so Tab moves on to the next field. Ctrl+Z / Ctrl+Y outside a field.
import type { z } from 'zod';
import { contentDef } from '../../scripts/admin/contentCatalog';
import { loadNames, nameOf as knownName } from './idNames';
import { esc } from './labels';
import { LayoutDraft, openPreview } from './layoutWorkshop';
import { EditHistory } from './mapEditModel';
import { post, state } from './store';
import { TUNING_FILES, changedKeys, isNumbers, rebase, settle, withNumbers, xpStepKey, type Files, type Numbers } from './tuningFields';
import { TABS, groupsOf, isNumber, labelsOf, numbersOf, type Cell, type Group, type NumberCell, type Row, type Tab } from './tuningGroups';
import { judge, type Verdict } from './tuningRules';
import { simulate } from './tuningSim';
import './tuning.css';

const RAW = import.meta.glob<unknown>('/content/{shared,farm,garden,aquarium,cloud,adventure}/*.json', { eager: true, import: 'default' });
const SCHEMAS = import.meta.glob<Record<string, unknown>>('/content/schemas/**/*.ts', { eager: true });
const ROAD = 'lo-trinh';
const PLACES = [['plaza', 'Sảnh'], ['farm', 'Farm'], ['garden', 'Garden'], ['aquarium', 'Aquarium'], ['cloud', 'Cloud'], ['adventure', 'Adventure']] as const;

const nameOf = (id: string) => knownName(id) ?? id;
function schemaOf(file: string): z.ZodType | null {
  const def = contentDef(file);
  const [path, name] = def?.schemaPath ? [def.schemaPath, def.exportName!] : file === 'shared/shop.json' ? ['/content/schemas/shared/shop.ts', 'shopFileSchema'] : ['', ''];
  return (SCHEMAS[path]?.[name] as z.ZodType | undefined) ?? null;
}

interface Page {
  files: Files;
  groups: Group[];
  labels: ReturnType<typeof labelsOf>;
  published: Numbers;
  draft: LayoutDraft<Numbers>;
  history: EditHistory<Numbers>;
  verdict: Verdict;
}
let page: Page | null = null;
const ui = { find: '', place: 'plaza', level: 10, coins: 5000, column: 0, percent: 110, from: 2, to: 100, simulating: false, message: '' };
/** The element the page is drawn in now; late answers go to this one. */
let shown: { root: HTMLElement; tab: Tab; group: string } | null = null;

export const tuningDirty = () => page?.draft.unsaved ?? false;

function trial(p: Page, value: Numbers) {
  const { errors } = verdictOf(p, value);
  if (errors.length) throw new Error('Sửa các số game không nhận trước khi chạy thử.');
  const next = withNumbers(p.files, p.published, value);
  const files = Object.fromEntries(Object.keys(next).filter((f) => next[f] !== p.files[f]).map((f) => [f, next[f]]));
  openPreview(`tuning:${ui.place}`, 'cân bằng', { files, level: ui.level, coins: ui.coins });
}
const verdictOf = (p: Pick<Page, 'files' | 'groups' | 'published'>, value: Numbers) => judge(p.files, p.groups, p.published, value, schemaOf, nameOf);

function open(): Page {
  if (page) return page;
  const files: Files = Object.fromEntries(TUNING_FILES.map((f) => [f, RAW[`/content/${f}`]]));
  const groups = groupsOf(files, nameOf);
  const published = numbersOf(files, groups);
  const draft = new LayoutDraft<Numbers>({
    key: 'tuning', label: 'Cân bằng & tiến trình', what: 'số cân bằng', backups: 'tuning/numbers.json', settle: rebase,
    version: (name) => `/__admin/tuning/version?${new URLSearchParams({ name }).toString()}`,
    apply: (base, value) => post('/__admin/tuning/apply', { base, value }),
    preview: (value) => trial(page!, value),
  }, published, (value) => (isNumbers(value)
    ? { success: true, data: settle(published, value) }
    : { success: false, error: { issues: [{ path: [], message: 'Bản nháp không đúng định dạng.' }] } }));
  page = { files, groups, labels: labelsOf(groups), published, draft, history: new EditHistory(100), verdict: { errors: [], warnings: [] } };
  return page;
}

const show = (n: number | null, digits = 0) => (n === null || !Number.isFinite(n) ? '–' : n.toLocaleString('vi-VN', { maximumFractionDigits: digits }));
/** What is typed for a number, and back. */
const typed = (c: NumberCell, v: number) => (c.share ? Number((v * 100).toFixed(4)) : v);
const kept = (c: NumberCell, v: number) => (c.share ? Number((v / 100).toFixed(6)) : v);
const said = (c: NumberCell, v: number) => `${show(typed(c, v), 4)}${c.share ? '%' : ''}`;

function change(edit: (value: Numbers) => void) {
  const p = open();
  const next = { ...p.draft.value };
  edit(next);
  if (!changedKeys(p.draft.value, next).length) return refresh();
  p.history.record(p.draft.value);
  p.draft.value = next;
  p.draft.error = '';
  refresh();
}
function step(way: 'undo' | 'redo') {
  const p = open();
  const next = p.history[way](p.draft.value);
  if (next) p.draft.value = next;
  refresh();
}

/** A number multiplied: whole ones stay whole, and one that was there never drops to nothing. */
const scaled = (c: NumberCell, v: number, factor: number) => (c.real ? Number((v * factor).toFixed(c.share ? 6 : 4)) : Math.max(v > 0 ? 1 : 0, Math.round(v * factor)));

const findText = (s: string) => s.toLocaleLowerCase('vi');
/** The tables on screen: the chosen one, or every row of the tab that matches the search. */
function tables(tab: Tab, group: string): Group[] {
  const mine = open().groups.filter((g) => g.tab === tab);
  const q = findText(ui.find.trim());
  if (!q) return mine.filter((g) => g.id === group);
  return mine.flatMap((g) => {
    const rows = g.rows.filter((r) => findText(`${r.name} ${r.note ?? ''} ${g.title}`).includes(q));
    return rows.length ? [{ ...g, rows }] : [];
  });
}

const cellHtml = (c: Cell, row: Row, col: string) => {
  if (!c) return '<td></td>';
  if (!isNumber(c)) return '<td data-work></td>';
  return `<td data-key="${esc(c.key)}"><input type="number" min="0" ${c.share ? 'max="100" ' : ''}step="${c.real ? 'any' : '1'}" aria-label="${esc(`${row.name}${row.note ? ` ${row.note}` : ''}: ${col}`)}">${c.share ? '%' : ''}</td>`;
};
const tableHtml = (g: Group) => `<section data-table="${g.id}"><h3>${esc(g.title)}</h3>${g.note ? `<p class="muted">${esc(g.note)}</p>` : ''}
  ${g.levels ? '<div data-curve></div>' : ''}
  <table><thead><tr><th scope="col">Tên</th>${g.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
  <tbody>${g.rows.map((r) => `<tr${r.head ? ' class="is-head"' : ''}><td>${esc(r.name)}${r.note ? `<small>${esc(r.note)}</small>` : ''}</td>${r.cells.map((c, i) => cellHtml(c, r, g.cols[i]!)).join('')}</tr>`).join('')}</tbody></table></section>`;

/** Everything of the progression tab that waits for a level, in the order the player meets it. */
function roadHtml(p: Page): string {
  const at = (k: string) => p.draft.value[k]!;
  const steps = p.groups.filter((g) => g.tab === 'tien-trinh').flatMap((g) => {
    const col = g.cols.findIndex((c) => c === 'Cấp Sobi World' || c === 'Cấp cần');
    return col < 0 ? [] : g.rows.flatMap((r) => {
      const c = r.cells[col] ?? null;
      return isNumber(c) ? [{ level: at(c.key), was: p.published[c.key]!, name: r.name, group: g }] : [];
    });
  });
  const levels = [...new Set(steps.map((s) => s.level))].sort((a, b) => a - b);
  const xp = (level: number, of: Numbers) => { let t = 0; for (let l = 2; l <= level; l += 1) t += of[xpStepKey(l)] ?? 0; return t; };
  return `<section data-table="${ROAD}"><h3>Lộ trình mở khóa</h3><p class="muted">Những gì người chơi mở được ở từng cấp Sobi World, theo số trong bản nháp.</p>
    <table><thead><tr><th>Cấp</th><th>Mở được</th><th>Tổng KN</th></tr></thead><tbody>${levels.map((l) => {
      const [now, was] = [xp(l, p.draft.value), xp(l, p.published)];
      return `<tr><td>Cấp ${l}</td><td class="tuning__road">${p.groups.flatMap((g) => {
        const here = steps.filter((s) => s.level === l && s.group === g);
        return here.length ? [`<a href="#/tuning/tien-trinh/${g.id}">${esc(g.title)}</a> ${here.map((s) => `${esc(s.name)}${s.was === l ? '' : ` <b>(trước: cấp ${s.was})</b>`}`).join(', ')}`] : [];
      }).join('<br>')}</td><td class="${now === was ? '' : 'is-changed'}">${now === was ? '' : `<s>${show(was)}</s>`}${show(now)}</td></tr>`;
    }).join('')}</tbody></table></section>`;
}

/** Total XP by level: the game's curve and the draft's. */
function curveHtml(p: Page): string {
  const totals = (of: Numbers) => { let t = 0; const out = [0]; for (let l = 2; of[xpStepKey(l)] !== undefined; l += 1) out.push(t += of[xpStepKey(l)]!); return out; };
  const [was, now] = [totals(p.published), totals(p.draft.value)];
  const top = Math.max(was.at(-1)!, now.at(-1)!);
  const line = (list: number[]) => `<polyline points="${list.map((v, i) => `${((i / (list.length - 1)) * 600).toFixed(1)},${(148 - (v / top) * 144).toFixed(1)}`).join(' ')}"/>`;
  return `<svg class="tuning__curve" viewBox="0 0 600 150" preserveAspectRatio="none" role="img" aria-label="Tổng KN theo cấp">${line(was)}${line(now)}</svg>
    <p class="tuning__key"><span>Cấp ${was.length}: ${show(was.at(-1)!)} KN trong game</span><b>${show(now.at(-1)!)} KN trong bản nháp</b></p>`;
}

/** What changed since the last draw, put into the page as it stands. */
function refresh() {
  if (!shown?.root.isConnected) return;
  const { root, tab, group } = shown;
  const p = open();
  const { draft, published } = p;
  p.verdict = verdictOf(p, draft.value);
  draft.blocked = p.verdict.errors.length > 0;
  const changed = changedKeys(published, draft.value);
  const at = (k: string) => draft.value[k]!;
  const was = (k: string) => published[k]!;

  const top = root.querySelector<HTMLElement>('[data-t-draft]')!;
  top.innerHTML = `${draft.controls()}${draft.notice()}
    ${p.verdict.errors.length ? `<p class="workshop-error" role="alert" data-t-errors>${esc(p.verdict.errors.slice(0, 8).join('\n'))}${p.verdict.errors.length > 8 ? `\n… và ${p.verdict.errors.length - 8} lỗi nữa` : ''}</p>` : ''}
    ${p.verdict.warnings.length ? `<p class="tuning__warn" data-t-warnings>${esc(p.verdict.warnings.slice(0, 6).join('\n'))}</p>` : ''}
    ${draft.conflict ? '<p><button type="button" class="btn" data-workshop-rebase>Dùng bản nháp</button></p>' : ''}`;
  root.querySelectorAll<HTMLButtonElement>('[data-t-step]').forEach((b) => { b.disabled = draft.busy || !(b.dataset.tStep === 'undo' ? p.history.canUndo : p.history.canRedo); });

  const list = tables(tab, group);
  const cells = list.flatMap((g) => g.rows.flatMap((r) => r.cells));
  const tds = root.querySelectorAll<HTMLElement>('[data-t-tables] section[data-table]:not([data-table="lo-trinh"]) tbody td:not(:first-child)');
  cells.forEach((c, i) => {
    const td = tds[i];
    if (!c || !td) return;
    if (isNumber(c)) {
      const input = td.querySelector('input')!;
      const v = String(typed(c, at(c.key)));
      if (input.value !== v) input.value = v;
      input.disabled = draft.busy;
      td.classList.toggle('is-changed', at(c.key) !== was(c.key));
      td.title = at(c.key) !== was(c.key) ? `Trong game: ${said(c, was(c.key))}` : '';
      return;
    }
    const [now, before] = [c.work(at), c.work(was)];
    const text = (n: number | null) => n === null ? '' : `${show(n, c.digits)}${c.unit ? (c.unit === '%' ? '%' : ` ${c.unit}`) : ''}`;
    td.classList.toggle('is-changed', text(now) !== text(before));
    td.innerHTML = text(now) !== text(before) ? `<s>${text(before)}</s>${text(now)}` : text(now);
  });
  const curve = root.querySelector('[data-curve]');
  if (curve) curve.innerHTML = curveHtml(p);
  const road = root.querySelector('[data-table="lo-trinh"]');
  if (road) road.outerHTML = roadHtml(p);

  const counts = new Map<string, number>();
  for (const k of changed) { const g = p.labels.get(k)!.group; counts.set(g.id, (counts.get(g.id) ?? 0) + 1); }
  root.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => { el.textContent = counts.has(el.dataset.count!) ? String(counts.get(el.dataset.count!)) : ''; });
  root.querySelector('[data-t-changes]')!.innerHTML = `<h3>Đã đổi ${changed.length} số</h3>${changed.length
    ? `<ul class="tuning__changes">${changed.slice(0, 200).map((k) => {
      const l = p.labels.get(k)!;
      return `<li><a href="#/tuning/${l.group.tab}/${l.group.id}">${esc(l.text)}<b>${said(l.cell, was(k))} → ${said(l.cell, at(k))}</b></a><button type="button" class="icon-btn" data-revert="${esc(k)}" title="Về số trong game" aria-label="Về số trong game: ${esc(l.text)}">↺</button></li>`;
    }).join('')}</ul>${changed.length > 200 ? `<p class="muted">Và ${changed.length - 200} số nữa.</p>` : ''}<button type="button" class="btn" data-workshop-discard ${draft.busy ? 'disabled' : ''}>Bỏ nháp</button>`
    : '<p class="muted">Bản nháp đang giống game.</p>'}`;
  const sim = root.querySelector<HTMLButtonElement>('[data-t-sim]')!;
  sim.disabled = ui.simulating || !changed.length || draft.blocked || draft.conflict || !state.apiOnline;
  sim.textContent = ui.simulating ? 'Đang mô phỏng…' : 'Mô phỏng 30 ngày';
  root.querySelector('[data-t-message]')!.textContent = ui.message;

  root.querySelectorAll<HTMLElement>('[data-revert]').forEach((b) => b.addEventListener('click', () => change((v) => { v[b.dataset.revert!] = was(b.dataset.revert!); })));
  draft.bind(root, refresh, (value) => { p.history.record(draft.value); draft.value = value; });
}

function sideHtml(g: Group | undefined): string {
  const cols = g ? g.cols.flatMap((c, i) => (g.rows.some((r) => isNumber(r.cells[i] ?? null)) ? [[i, c] as const] : [])) : [];
  if (!cols.some(([i]) => i === ui.column)) ui.column = cols[0]?.[0] ?? 0;
  return `<div data-t-changes></div>
    ${g && !ui.find.trim() ? `<h3>Đổi cả bảng</h3>
      <label class="field"><span>Cột</span><select data-t-column>${cols.map(([i, c]) => `<option value="${i}"${i === ui.column ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      ${g.levels ? `<div class="pair"><label class="field"><span>Từ cấp</span><input type="number" min="2" max="100" value="${ui.from}" data-t-ui="from"></label><label class="field"><span>Đến cấp</span><input type="number" min="2" max="100" value="${ui.to}" data-t-ui="to"></label></div>` : ''}
      <label class="field"><span>Bằng bao nhiêu % số đang có</span><input type="number" min="1" max="1000" value="${ui.percent}" data-t-ui="percent"></label>
      <button type="button" class="btn" data-t-bulk>Đổi cả cột</button>` : ''}
    <h3>Chạy thử</h3>
    <label class="field"><span>Mở ở</span><select data-t-place>${PLACES.map(([id, name]) => `<option value="${id}"${id === ui.place ? ' selected' : ''}>${name}</option>`).join('')}</select></label>
    <div class="pair"><label class="field"><span>Cấp bắt đầu</span><input type="number" min="1" max="100" value="${ui.level}" data-t-ui="level"></label><label class="field"><span>Xu</span><input type="number" min="0" max="10000000" value="${ui.coins}" data-t-ui="coins"></label></div>
    <p class="muted">Dùng save tạm. Khu chưa mở ở cấp này thì vào Sảnh.</p>
    <button type="button" class="btn" data-t-sim></button><p class="muted" role="status" data-t-message></p>`;
}

function draw() {
  if (!shown?.root.isConnected) return;
  const { root, tab, group } = shown;
  const p = open();
  const mine = p.groups.filter((g) => g.tab === tab);
  const list = tables(tab, group);
  const link = (id: string, title: string) => `<a href="#/tuning/${tab}/${id}" ${id === group && !ui.find.trim() ? 'aria-current="page"' : ''}>${esc(title)}<small data-count="${id}"></small></a>`;
  root.querySelector('[data-t-groups]')!.innerHTML = `${tab === 'tien-trinh' ? link(ROAD, 'Lộ trình mở khóa') : ''}${mine.map((g) => link(g.id, g.title)).join('')}`;
  root.querySelector('[data-t-tables]')!.innerHTML = list.map(tableHtml).join('') || (group === ROAD && !ui.find.trim() ? roadHtml(p) : '<p class="empty">Không có dòng nào khớp.</p>');
  root.querySelector('[data-t-side]')!.innerHTML = sideHtml(list.length === 1 ? list[0] : undefined);
  bindSide(root);
  refresh();
}

function bindSide(root: HTMLElement) {
  root.querySelector<HTMLSelectElement>('[data-t-place]')!.addEventListener('change', (e) => { ui.place = (e.currentTarget as HTMLSelectElement).value; });
  root.querySelector<HTMLSelectElement>('[data-t-column]')?.addEventListener('change', (e) => { ui.column = Number((e.currentTarget as HTMLSelectElement).value); });
  root.querySelectorAll<HTMLInputElement>('[data-t-ui]').forEach((el) => el.addEventListener('change', () => {
    const v = Math.round(Number(el.value));
    const [low, high] = [Number(el.min), Number(el.max)];
    ui[el.dataset.tUi as 'level'] = Number.isFinite(v) && el.value !== '' ? Math.min(high, Math.max(low, v)) : low;
    el.value = String(ui[el.dataset.tUi as 'level']);
  }));
  root.querySelector('[data-t-bulk]')?.addEventListener('click', () => {
    const [g] = tables(shown!.tab, shown!.group);
    if (!g) return;
    change((v) => {
      for (const r of g.rows) {
        const c = r.cells[ui.column] ?? null;
        if (isNumber(c) && !(g.levels && (Number(r.id) < ui.from || Number(r.id) > ui.to))) v[c.key] = scaled(c, v[c.key]!, ui.percent / 100);
      }
    });
  });
  root.querySelector('[data-t-sim]')!.addEventListener('click', () => {
    const p = open();
    ui.simulating = true;
    ui.message = 'Bot đang chơi 6 lượt, khoảng nửa phút.';
    refresh();
    void simulate(p.published, p.draft.value, (id) => nameOf(id).replace(/^sobi_(.)/, (_, c: string) => c.toUpperCase()))
      .then(() => { ui.message = ''; }, (e: Error) => { ui.message = e.message; })
      .finally(() => { ui.simulating = false; refresh(); });
  });
}

/** Ctrl+Z / Ctrl+Y anywhere on the page but in a field, where they belong to the text. */
document.addEventListener('keydown', (e) => {
  if (!shown?.root.isConnected || !(e.ctrlKey || e.metaKey) || e.target instanceof HTMLInputElement || document.querySelector('dialog[open], .modal-host')) return;
  const key = e.key.toLowerCase();
  if (key !== 'z' && key !== 'y') return;
  e.preventDefault();
  step(key === 'y' || e.shiftKey ? 'redo' : 'undo');
});

export async function renderTuning(root: HTMLElement, tabId: string | null, groupId: string) {
  if (!page) {
    root.innerHTML = '<p class="loading">Đang đọc số liệu…</p>';
    await loadNames(); // the rows are named once, when the page is first made
    if (!root.isConnected) return;
  }
  const p = open();
  const tab = TABS.find(([id]) => id === tabId)?.[0] ?? 'tien-trinh';
  const mine = p.groups.filter((g) => g.tab === tab);
  const group = mine.some((g) => g.id === groupId) ? groupId : tab === 'tien-trinh' ? ROAD : mine[0]!.id;
  if (shown?.tab !== tab || shown.group !== group) ui.find = '';
  shown = { root, tab, group };
  root.innerHTML = `<div class="tuning">
    <nav class="workshop-tabs" aria-label="Nhóm số liệu">${TABS.map(([id, label]) => `<a class="workshop-tab" href="#/tuning/${id}" ${id === tab ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <div data-t-draft></div>
    <div class="tuning__bar"><input type="search" placeholder="Tìm trong ${esc(TABS.find(([id]) => id === tab)![1])}" aria-label="Tìm dòng" value="${esc(ui.find)}" data-t-find>
      <button type="button" class="btn" data-t-step="undo">Hoàn tác</button><button type="button" class="btn" data-t-step="redo">Làm lại</button></div>
    <div class="workshop-grid"><nav class="panel tuning__groups" aria-label="Bảng" data-t-groups></nav><div class="panel tuning__tables" data-t-tables></div><aside class="panel tuning__side" aria-label="Bản nháp" data-t-side></aside></div>
  </div>`;
  root.querySelector<HTMLInputElement>('[data-t-find]')!.addEventListener('input', (e) => { ui.find = (e.currentTarget as HTMLInputElement).value; draw(); });
  root.querySelectorAll<HTMLElement>('[data-t-step]').forEach((b) => b.addEventListener('click', () => step(b.dataset.tStep as 'undo')));
  root.querySelector('[data-t-tables]')!.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    const key = input.closest<HTMLElement>('[data-key]')?.dataset.key;
    if (!key) return;
    const v = Number(input.value);
    if (input.value === '' || !Number.isFinite(v)) return refresh(); // nothing typed: back to the number it had
    change((value) => { value[key] = kept(p.labels.get(key)!.cell, v); });
  });
  draw();
}
