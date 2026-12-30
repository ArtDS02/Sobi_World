// Admin "Bản đồ › Adventure": the things of a painted area on its own picture (docs/maps/MAP_2D_STANDARD.md). Chests, resource spots, springs, travellers,
// lore stones, puzzles, shrines and free creatures are dragged tile by tile; what is painted into the ground stays (adventureSpots.ts says
// why). A draft per area is kept in this browser, tried in the game and applied to content/adventure/{maps,walk}.json (layoutWorkshop.ts).
// The ground is cut again round every moved thing (adventureGround.ts) and the rules run after each edit (adventureRules.ts).
// Keyboard: arrows move the chosen thing a tile (Shift ×5), Ctrl+Z / Ctrl+Y, Esc cancels a drag.
import { ADVENTURE_CONTENT, MAPS, MAP_LIST, ZONE_LIST, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import type { AreaGrid } from '../../src/areas/adventure/logic/ground';
import { recut } from './adventureGround';
import { PaintedArea, fixedThings, type StageLayers } from './adventurePack';
import { groundProblems, spotName, spotProblems } from './adventureRules';
import { SPOT_LISTS, isSpots, lockOf, movedKeys, sameThings, splitKey, spotsOf, withSpots, type SpotList, type Spots } from './adventureSpots';
import { esc } from './labels';
import { captureLayoutDrag } from './layoutDrag';
import { LayoutDraft, applyLayout, bindWorkshopViewport, gridControl, openPreview, versionUrl, zoomControl } from './layoutWorkshop';
import { EditHistory } from './mapEditModel';
import { objectName } from './mapIssues';
import { json, state } from './store';
import './adventureLayout.css';

const LIST_LABEL: Record<SpotList, string> = { chests: 'Rương', nodes: 'Điểm tài nguyên', springs: 'Suối hồi', npcs: 'Người lữ hành', lore: 'Bia lore', puzzles: 'Câu đố', shrine: 'Đền Guardian', groups: 'Quái' };
const FIXED_WHY = 'Phần này thuộc tranh nền và lưới đi, đổi bằng Map Editor.';
const LAYER_LABEL: Record<keyof StageLayers, string> = { pieces: 'Cảnh vật', covers: 'Tán che', objects: 'Vật tương tác', foes: 'Quái', light: 'Ánh sáng', walk: 'Vùng không đi được' };
const LAST = 'sobi-admin:adventure-layout:last';

interface Editor {
  map: AreaMap;
  draft: LayoutDraft<Spots>;
  history: EditHistory<Spots>;
  selected: string;
  /** The checks of `checked`; null while they run. */
  problems: string[] | null;
  checked: Spots | null;
}
const editors = new Map<string, Editor>();
const ed = { zoom: 100, showGrid: false, locked: false, layers: { pieces: true, covers: true, objects: true, foes: true, light: true, walk: false } as StageLayers };

/** The one painted area in memory, and what went wrong loading the last. */
let painted: PaintedArea | null = null;
let loading = '';
let failure = '';
/** The element the page is drawn in now: what comes in later (pictures, checks) redraws this one, not the one that asked. */
let shown: HTMLElement | null = null;
/** Areas with a draft in the Map Editor: publishing it would put its own positions back. */
let builderDrafts: Set<string> | null = null;

export const adventureLayoutDirty = () => [...editors.values()].some((e) => e.draft.unsaved);

/** The page with unsaved work for "Lưu tất cả": the area shown when it has some, else the first that does. */
export const adventureDirtyPage = () => {
  const ids = [...editors.values()].filter((e) => e.draft.unsaved).map((e) => e.map.id);
  return !ids.length || ids.includes(location.hash.split('/')[3] ?? '') ? 'maps/adventure' : `maps/adventure/${ids[0]!}`;
};

/** The draft's positions on the area's own things: one gone is left out, a new one stands where the game has it. */
function settle(published: Spots, value: unknown) {
  if (!isSpots(value)) return { success: false as const, error: { issues: [{ path: [], message: 'Bản nháp không đúng định dạng.' }] } };
  return { success: true as const, data: Object.fromEntries(Object.entries(published).map(([k, at]) => [k, value[k] ?? at])) as Spots };
}

const gridOf = (e: Editor, spots: Spots): AreaGrid => {
  const grid = ADVENTURE_CONTENT.walk.maps[e.map.id]!;
  return painted?.map === e.map ? recut(e.map, withSpots(e.map, spots), painted.pack, grid, painted.solid) : grid;
};

/** The walk grid needs the pictures of this very area. */
function groundFor(e: Editor, spots: Spots): AreaGrid {
  if (painted?.map !== e.map) throw new Error('Tranh của map chưa tải xong.');
  return gridOf(e, spots);
}

function editorOf(id: string): Editor {
  let e = editors.get(id);
  if (e) return e;
  const map = MAPS[id]!;
  const published = spotsOf(map);
  const made: Editor = {
    map, history: new EditHistory(), selected: Object.keys(published)[0] ?? '', problems: null, checked: null,
    draft: new LayoutDraft<Spots>({
      key: `adventure:${id}`,
      label: map.nameVi,
      backups: `adventure/layout/${id}.json`,
      version: (name) => versionUrl({ area: 'adventure', map: id, name }),
      apply: (base, value) => applyLayout({ area: 'adventure', map: id, base, value, ground: groundFor(made, value).rows }),
      preview: (value) => {
        const at = value[made.selected];
        openPreview('adventure', map.nameVi, { map: withSpots(map, value), ground: groundFor(made, value), near: at && painted ? painted.standAt(made.selected, at) : null });
      },
    }, published, (value) => settle(published, value)),
  };
  e = made;
  editors.set(id, e);
  return e;
}

/** Runs the checks for the positions shown now; the page is drawn again when they are in. */
function check(e: Editor, redraw: () => void) {
  const spots = e.draft.value;
  if (e.checked === spots) return;
  e.checked = spots;
  if (!e.draft.changed) {
    e.problems = [];
    return;
  }
  e.problems = null;
  window.setTimeout(() => {
    if (e.checked !== spots) return;
    const after = withSpots(e.map, spots);
    const list = spotProblems(e.map, after, MAP_LIST);
    if (!list.length) list.push(...groundProblems(e.map, ADVENTURE_CONTENT.walk.maps[e.map.id]!, after, gridOf(e, spots), MAP_LIST));
    e.problems = [...new Set(list)];
    redraw();
  }, 30);
}

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`;

function stageHtml(e: Editor, area: PaintedArea): string {
  const { pack, map } = area;
  const spots = e.draft.value;
  const things = [...area.looks].flatMap(([key, look]) => {
    const at = spots[key];
    if (!at || !ed.layers[key.startsWith('groups:') ? 'foes' : 'objects']) return [];
    const [x, y] = area.standAt(key, at);
    const why = lockOf(map, pack, key);
    const name = esc(spotName(map, key));
    return `<button type="button" class="av-spot${why ? ' is-locked' : ''}${e.selected === key ? ' is-sel' : ''}" data-pin="${esc(key)}" aria-label="${name}" title="${name}${why ? ` · ${esc(why)}` : ''}" aria-pressed="${e.selected === key}"
      style="left:${pct(x + look.dx, pack.width)};top:${pct(y + look.dy, pack.height)};width:${pct(look.w, pack.width)};height:${pct(look.h, pack.height)};z-index:${Math.round(y)}"></button>`;
  });
  const fixed = fixedThings(map).find((f) => f.key === e.selected);
  const at = spots[e.selected];
  const size = splitKey(e.selected)[0] === 'shrine' ? 2 : 1;
  const tile = fixed ?? (at && { x: at[0], y: at[1], w: size, h: size });
  return `<div class="al-stage av-stage" style="aspect-ratio:${pack.width}/${pack.height};--av-cols:${map.cols};--av-rows:${map.rows}">
    <canvas class="av-canvas" aria-label="Tranh ${esc(map.nameVi)}"></canvas>
    ${tile ? `<i class="av-tile${fixed ? ' is-fixed' : ''}" style="left:${pct(tile.x, map.cols)};top:${pct(tile.y, map.rows)};width:${pct(tile.w, map.cols)};height:${pct(tile.h, map.rows)}"></i>` : ''}
    ${things.join('')}</div>`;
}

function objectList(e: Editor, area: PaintedArea | null): string {
  const { map } = e;
  const spots = e.draft.value;
  const moved = new Set(movedKeys(e.draft.published, spots));
  const item = (key: string, name: string, why: string | null, note: string) => {
    const thumb = area?.thumb(key);
    return `<button type="button" class="workshop-object" data-spot-object="${esc(key)}" aria-pressed="${e.selected === key}">${thumb ? `<img src="${thumb}" alt="">` : ''}<span>${esc(name)}<small>${note}${why ? ' · cố định' : ''}${moved.has(key) ? ' · đã dời' : ''}</small></span></button>`;
  };
  const groups = SPOT_LISTS.map((list) => {
    const keys = Object.keys(spots).filter((k) => splitKey(k)[0] === list);
    if (!keys.length) return '';
    return `<details class="av-group" data-av-group="${list}"${openGroups.has(list) || splitKey(e.selected)[0] === list ? ' open' : ''}><summary>${LIST_LABEL[list]} <small>${keys.length}</small></summary>${keys.map((k) => item(k, spotName(map, k), area && lockOf(map, area.pack, k), `ô ${spots[k]!.join(', ')}`)).join('')}</details>`;
  });
  const fixed = fixedThings(map);
  const isFixed = fixed.some((f) => f.key === e.selected);
  return `${groups.join('')}<details class="av-group" data-av-group="fixed"${openGroups.has('fixed') || isFixed ? ' open' : ''}><summary>Cổng, lối ra, lớp che <small>${fixed.length}</small></summary>
    ${fixed.map((f) => { const [kind, id] = f.key.split(':') as [string, string]; return item(f.key, objectName(map, { kind: kind as 'gates', id }, (m) => MAPS[m]?.nameVi ?? m), FIXED_WHY, `ô ${f.x}, ${f.y}`); }).join('')}</details>`;
}
const openGroups = new Set<string>(['chests']);

function propsHtml(e: Editor, area: PaintedArea | null): string {
  const at = e.draft.value[e.selected];
  const why = at ? (area ? lockOf(e.map, area.pack, e.selected) : null) : FIXED_WHY;
  const [kind, id] = splitKey(e.selected);
  if (!at) {
    const f = fixedThings(e.map).find((x) => x.key === e.selected);
    return f ? `<h4>${esc(objectName(e.map, { kind, id } as never, (m) => MAPS[m]?.nameVi ?? m))}</h4><p>Ô ${f.x}, ${f.y} · ${f.w}×${f.h}</p><p class="av-note">${FIXED_WHY}</p>` : '';
  }
  const was = e.draft.published[e.selected]!;
  const field = (name: string, i: 0 | 1, max: number) => `<label class="field"><span>${name}</span><input type="number" min="0" max="${max}" step="1" value="${at[i]}" data-field="${i ? 'y' : 'x'}" ${why ? 'disabled' : ''} required></label>`;
  return `<h4>${esc(spotName(e.map, e.selected))}</h4><p class="muted">${LIST_LABEL[kind]} · ${esc(id)}</p>
    <div class="form-grid">${field('X (ô)', 0, e.map.cols - 1)}${field('Y (ô)', 1, e.map.rows - 1)}</div>
    <p class="muted">Mỗi ô ${e.map.tile} px. Trong game đang ở ô ${was[0]}, ${was[1]}.</p>
    ${why ? `<p class="av-note">${why}</p>` : ''}
    ${kind === 'groups' && area?.mixed(id) ? '<p class="muted">Nhóm này có thể ra nhiều loài. Hình ở đây là loài đã vẽ mẫu.</p>' : ''}
    ${!why && (at[0] !== was[0] || at[1] !== was[1]) ? '<button type="button" class="btn btn-small" data-av-home>Về chỗ cũ</button>' : ''}`;
}

function html(e: Editor, area: PaintedArea | null): string {
  const { draft, history, map } = e;
  const options = ZONE_LIST.map((z) => `<optgroup label="${esc(z.nameVi)}">${MAP_LIST.filter((m) => m.zoneId === z.id).map((m) => `<option value="${m.id}"${m === map ? ' selected' : ''}>${esc(m.nameVi)}${editors.get(m.id)?.draft.changed || localStorage.getItem(`sobi-admin:layout-draft:adventure:${m.id}:v1`) ? ' •' : ''}</option>`).join('')}</optgroup>`).join('');
  const issues = e.problems === null ? '<p class="muted" role="status" data-av-check="wait">Đang kiểm tra bố cục…</p>'
    : e.problems.length ? `<ul class="av-issues" data-av-check="bad">${e.problems.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`
      : `<p class="muted" data-av-check="ok">${draft.changed ? 'Mọi vật tới được, lối canh còn nguyên.' : 'Chưa dời vật nào.'}</p>`;
  return `${draft.controls()}${draft.notice()}
    ${builderDrafts?.has(map.id) ? '<p class="workshop-error">Map này còn một bản nháp trong Map Editor. Publish bản đó sẽ ghi đè vị trí chỉnh ở đây.</p>' : ''}
    <div class="savebar"${draft.busy ? ' inert' : ''}>
      <label class="field inline"><span>Map</span><select data-av-map>${options}</select></label>
      <button class="btn btn-small" data-workshop-panel="left" aria-expanded="true">Đối tượng</button>
      <button class="btn btn-small" data-workshop-panel="right" aria-expanded="true">Thuộc tính</button>
      <button class="btn btn-small" data-spot-undo ${history.canUndo ? '' : 'disabled'}>↶ Hoàn tác</button>
      <button class="btn btn-small" data-spot-redo ${history.canRedo ? '' : 'disabled'}>↷ Làm lại</button>
      ${zoomControl(ed.zoom)}${gridControl(ed.showGrid)}<span class="spacer"></span>
      ${draft.changed || draft.unsaved ? '<button class="btn btn-small" data-workshop-discard>Bỏ nháp</button>' : ''}
      ${draft.conflict ? '<button class="btn btn-small" data-workshop-rebase>Dùng bản nháp</button>' : ''}
    </div>
    <div class="workshop-grid"${draft.busy ? ' inert' : ''}>
      <aside class="panel" data-workshop-pane="left"><h3>Đối tượng</h3>${objectList(e, area)}
        <div class="workshop-layers"><h3>Lớp hiển thị</h3>
        ${(Object.keys(LAYER_LABEL) as (keyof StageLayers)[]).map((k) => `<label class="check"><input type="checkbox" data-av-layer="${k}" ${ed.layers[k] ? 'checked' : ''}> ${LAYER_LABEL[k]}</label>`).join('')}
        <label class="check"><input type="checkbox" data-spot-lock ${ed.locked ? 'checked' : ''}> Khóa trên bản đồ</label></div>
      </aside>
      <section class="layout-editor__center"><h3 class="workshop-canvas-title">Adventure · ${esc(map.nameVi)}</h3>
        <div class="workshop-viewport"><div class="workshop-frame${ed.showGrid ? ' show-workshop-grid' : ''}">${area ? stageHtml(e, area) : `<div class="av-wait" role="status">${failure ? esc(failure) : 'Đang tải tranh của map…'}</div>`}</div></div>
        <p class="workshop-caption">Kéo vật để dời theo ô. Vật nằm dưới tán cây: tắt lớp Tán che để thấy.${area?.missing.length ? ` Thiếu ${area.missing.length} ảnh.` : ''}</p>
      </section>
      <aside class="panel" data-workshop-pane="right"><h3>Thuộc tính</h3>${propsHtml(e, area)}
        <div class="workshop-layers"><h3>Kiểm tra</h3>${issues}</div>
        <div class="workshop-layers av-links"><h3>Công cụ khác</h3><a href="#/adventure-editor/${map.id}">Map Editor</a><a href="#/adventure-world">Quản lý map</a></div>
      </aside>
    </div>`;
}

/** The area to open: the one asked for, one with unsaved work, the last one, the first. */
function pick(asked: string): string {
  const unsaved = [...editors.values()].find((e) => e.draft.unsaved)?.map.id;
  return [asked, unsaved, localStorage.getItem(LAST)].find((id): id is string => !!id && Object.hasOwn(MAPS, id)) ?? MAP_LIST[0]!.id;
}

export function renderAdventureLayout(content: HTMLElement, asked = '') {
  const e = editorOf(pick(asked));
  const { map } = e;
  localStorage.setItem(LAST, map.id);
  if (asked !== map.id) window.history.replaceState(null, '', `#/maps/adventure/${map.id}`);
  shown = content;
  content.dataset.avMap = map.id;
  const rerender = () => { if (shown?.isConnected && shown.dataset.avMap === map.id) renderAdventureLayout(shown, map.id); };
  if (painted && painted.map !== map) {
    painted.close();
    painted = null;
  }
  if (!painted && loading !== map.id) {
    loading = map.id;
    failure = '';
    PaintedArea.load(map).then((area) => {
      if (loading !== map.id) return area.close(); // another area was opened meanwhile
      painted = area;
    }, (err: Error) => { if (loading === map.id) failure = err.message; }).finally(() => {
      if (loading === map.id && painted) loading = '';
      rerender();
    });
  }
  if (!builderDrafts && state.apiOnline) {
    builderDrafts = new Set();
    void json<{ drafts: Record<string, unknown> }>('/__admin/adventure/maps').then(({ drafts }) => { builderDrafts = new Set(Object.keys(drafts)); if (builderDrafts.has(map.id)) rerender(); }, () => undefined);
  }
  const area = painted;
  if (area) check(e, rerender);
  e.draft.blocked = !area || e.problems === null || e.problems.length > 0;
  content.innerHTML = html(e, area);

  const spots = () => e.draft.value;
  const set = (value: Spots) => {
    if (!sameThings(value, spots()) || !movedKeys(spots(), value).length) return;
    e.history.record(spots());
    e.draft.value = value;
  };
  const canvas = content.querySelector<HTMLCanvasElement>('.av-canvas');
  const paint = (value: Spots) => { if (canvas && area) area.draw(canvas, value, ed.layers, ed.layers.walk ? gridOf(e, value) : null); };
  paint(spots());
  const focus = (key: string) => content.querySelector<HTMLElement>(`[data-pin="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
  const undo = (redo = false) => {
    const next = redo ? e.history.redo(spots()) : e.history.undo(spots());
    if (next) {
      e.selected = movedKeys(spots(), next)[0] ?? e.selected;
      e.draft.value = next;
    }
    rerender();
  };
  /** `at` kept inside the area; a locked thing stays. */
  const moveTo = (key: string, x: number, y: number): Spots => {
    const at = spots()[key];
    if (!at || !area || lockOf(map, area.pack, key)) return spots();
    const size = splitKey(key)[0] === 'shrine' ? 2 : 1;
    const inside = (n: number, max: number) => Math.min(Math.max(Math.round(n), 0), max - size);
    return { ...spots(), [key]: [inside(x, map.cols), inside(y, map.rows)] };
  };
  const each = <T extends HTMLElement>(selector: string, bind: (el: T) => void) => content.querySelectorAll<T>(selector).forEach(bind);

  e.draft.bind(content, rerender, set);
  bindWorkshopViewport(content, ed.zoom, (zoom) => { ed.zoom = zoom; rerender(); });
  each<HTMLSelectElement>('[data-av-map]', (s) => (s.onchange = () => { location.hash = `#/maps/adventure/${s.value}`; }));
  each<HTMLElement>('[data-spot-undo]', (b) => (b.onclick = () => undo()));
  each<HTMLElement>('[data-spot-redo]', (b) => (b.onclick = () => undo(true)));
  each<HTMLDetailsElement>('[data-av-group]', (d) => (d.ontoggle = () => { if (d.open) openGroups.add(d.dataset.avGroup!); else openGroups.delete(d.dataset.avGroup!); }));
  each<HTMLElement>('[data-spot-object]', (b) => (b.onclick = () => {
    e.selected = b.dataset.spotObject!;
    rerender();
    content.querySelector('.av-tile')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }));
  each<HTMLInputElement>('[data-field]', (input) => (input.onchange = () => {
    const at = spots()[e.selected]!;
    if (input.value !== '') set(input.dataset.field === 'x' ? moveTo(e.selected, input.valueAsNumber, at[1]) : moveTo(e.selected, at[0], input.valueAsNumber));
    rerender();
  }));
  each<HTMLElement>('[data-av-home]', (b) => (b.onclick = () => { set({ ...spots(), [e.selected]: e.draft.published[e.selected]! }); rerender(); }));
  each<HTMLInputElement>('[data-workshop-grid]', (box) => (box.onchange = () => { ed.showGrid = box.checked; rerender(); }));
  each<HTMLInputElement>('[data-av-layer]', (box) => (box.onchange = () => { ed.layers[box.dataset.avLayer as keyof StageLayers] = box.checked; rerender(); }));
  each<HTMLInputElement>('[data-spot-lock]', (box) => (box.onchange = () => { ed.locked = box.checked; rerender(); }));

  const stage = content.querySelector<HTMLElement>('.av-stage');
  if (!stage || !area) return;
  const tileAt = (p: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    return { x: ((p.clientX - r.left) / r.width) * map.cols, y: ((p.clientY - r.top) / r.height) * map.rows };
  };
  stage.onpointerdown = (down) => {
    const pin = (down.target as HTMLElement).closest<HTMLElement>('[data-pin]');
    if (!pin || down.button !== 0 || !down.isPrimary) return;
    down.preventDefault();
    pin.focus({ preventScroll: true });
    const key = pin.dataset.pin!;
    e.selected = key;
    if (ed.locked || lockOf(map, area.pack, key)) { rerender(); focus(key); return; }
    const origin = spots()[key]!;
    const start = tileAt(down);
    const look = area.looks.get(key)!;
    let next = spots();
    let frame = 0;
    captureLayoutDrag(stage, down, (move) => {
      const now = tileAt(move);
      next = moveTo(key, origin[0] + now.x - start.x, origin[1] + now.y - start.y);
      const [x, y] = area.standAt(key, next[key]!);
      pin.style.left = pct(x + look.dx, area.pack.width);
      pin.style.top = pct(y + look.dy, area.pack.height);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => paint(next));
    }, (commit) => {
      cancelAnimationFrame(frame);
      if (commit) set(next);
      rerender();
      focus(key);
    });
  };
  stage.onkeydown = (press) => {
    const key = (press.target as HTMLElement).dataset.pin;
    if (!key) return;
    const k = press.key.toLowerCase();
    if ((press.ctrlKey || press.metaKey) && (k === 'z' || k === 'y')) {
      press.preventDefault();
      undo(k === 'y' || press.shiftKey);
      focus(key);
      return;
    }
    if (press.key === 'Enter' || press.key === ' ') { press.preventDefault(); e.selected = key; rerender(); focus(key); return; }
    const step = press.shiftKey ? 5 : 1;
    const dir: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const delta = dir[press.key];
    if (!delta || ed.locked) return;
    press.preventDefault();
    e.selected = key;
    const at = spots()[key]!;
    set(moveTo(key, at[0] + delta[0], at[1] + delta[1]));
    rerender();
    focus(key);
  };
}
