// Free-placement editor of the farm and the plaza (DECISIONS AD-1): asset library → drag onto the scene → edit properties. The value
// is a draft of content/<farm|plaza>/layout.json, kept, tried and applied by layoutWorkshop.ts.
// Keyboard: arrows nudge (Shift ×10), Delete, Ctrl+D duplicate, Ctrl+Z / Ctrl+Y, Esc.
import plazaFile from '../../content/plaza/layout.json';
import { FARM_LAYOUT } from '../../src/areas/farm/scene/config/layout';
import { PLAZA_LAYOUT } from '../../src/areas/plaza/logic/config/content';
import { TROUGH_PROP_ID } from '../../src/core/config/assetIds';
import { SEASON_IDS, SEASON_LOOKS, type SeasonId } from '../../src/core/config/seasons';
import { parseSeason } from '../../src/core/engine/season';
import { layoutIssues } from '../../scripts/admin/rules';
import { esc } from './labels';
import { mountList } from './listKit';
import { byNumber, byText } from './listQuery';
import { add, duplicate, moveTo, patch, remove, reorder, type Design, type Placement } from './layoutModel';
import { hasSize, mountStage, preloadSizes, sizeOf } from './layoutStage';
import { bindWorkshopViewport, gridControl, layoutDraft, zoomControl, type LayoutOf } from './layoutWorkshop';
import { EditHistory } from './mapEditModel';
import { confirmDanger } from './modal';
import { openPicker } from './picker';
import { LAYER_LABEL, placementLabel, properties as propsForm, PLAZA_PORTALS as PORTALS, readProps as readPropsForm } from './layoutProps';
import { artUrl, json, state } from './store';

type SeasonFiles = Partial<Record<SeasonId, string>>;
type Manifest = Record<'props' | 'buildings' | 'environment', { id: string; seasons?: SeasonFiles }[]>;

/** Which layout the editor edits: the farm's, or the plaza's (GĐ3: its objects, its doors, where the character walks and appears). */
type Target = 'farm' | 'plaza';
const TITLE: Record<Target, string> = { farm: 'Farm · Bố cục trang trại', plaza: 'Sảnh · Cổng và cảnh quan' };
type PlazaMeta = Pick<LayoutOf<'plaza'>, 'walkArea' | 'spawn' | 'portalReach'>;
/** What one undo step holds: the placements, and the plaza's own numbers. */
interface Snapshot { list: Placement[]; meta: PlazaMeta | null }

let refocus = false;
let loading: Promise<void> | null = null;
const open = {
  farm: () => layoutDraft('farm', FARM_LAYOUT),
  plaza: () => layoutDraft('plaza', plazaFile as unknown as LayoutOf<'plaza'>),
};
const drafts: { farm: ReturnType<typeof open.farm> | null; plaza: ReturnType<typeof open.plaza> | null } = { farm: null, plaza: null };
const histories = { farm: new EditHistory<Snapshot>(), plaza: new EditHistory<Snapshot>() };
const ed = {
  target: null as Target | null,
  /** The plaza's walk area, spawn and door reach; null for the farm. */
  meta: null as PlazaMeta | null,
  loaded: false,
  design: { width: 1600, height: 900 } as Design,
  walk: { x: 0, y: 0, width: 1, height: 1 },
  list: [] as Placement[],
  sel: null as number | null,
  history: histories.farm,
  preview: false,
  showWalk: true,
  snap: 10,
  zoom: 100,
  showGrid: false,
  hiddenLayer: -1,
  lockedLayer: -1,
  /** Season preview (SE-1): the game draws the same layout with each season's art; null = default art. */
  season: null as SeasonId | null,
  seasons: new Map<string, SeasonFiles>(),
};
const SEASON_LABEL: Record<SeasonId, string> = { spring: '🌸 Xuân', summer: '☀️ Hạ', autumn: '🍂 Thu', winter: '❄️ Đông' };
export const SECTION_LABEL: Record<string, string> = { props: 'Đồ vật', buildings: 'Công trình', environment: 'Môi trường', ui: 'UI', fx: 'Hiệu ứng' };
/** Art of `id` as the game draws it in the previewed season (fallback: the default file). */
const urlOf = (id: string) => {
  const path = ed.season ? ed.seasons.get(id)?.[ed.season] : undefined;
  return path ? `/assets/${path}` : artUrl(id);
};
const issues = () =>
  layoutIssues(ed.list, { assetIds: new Set(state.art.map((a) => a.id)), troughId: TROUGH_PROP_ID, ...(ed.target === 'plaza' ? { plaza: { portals: PORTALS.map(([id]) => id) } } : {}) });

/** The art the editor measures now: what the layout places. (Loading the whole library here cost 6,700 pictures.) */
const placedArt = () => ed.list.flatMap((p) => [urlOf(p.id), artUrl(p.id)]);

async function load() {
  if (ed.loaded) return preloadSizes(placedArt());
  const m = await json<Manifest>(`/assets/manifest/assets.json?t=${Date.now()}`);
  ed.seasons = new Map([...m.props, ...m.buildings, ...m.environment].filter((r) => r.seasons).map((r) => [r.id, r.seasons!]));
  await preloadSizes(placedArt());
  ed.loaded = true;
}

/** Shows a draft value in the editor. */
function show(target: Target, value: LayoutOf<'farm'> | LayoutOf<'plaza'>) {
  ed.target = target;
  ed.design = value.designSize;
  ed.walk = value.walkArea;
  ed.list = [...value.placements];
  ed.meta = 'spawn' in value ? { walkArea: value.walkArea, spawn: value.spawn, portalReach: value.portalReach } : null;
  ed.history = histories[target];
  ed.sel = null;
}

const snapshot = (): Snapshot => ({ list: ed.list, meta: ed.meta });
function change(next: Placement[], sel = ed.sel, meta = ed.meta) {
  ed.history.record(snapshot());
  ed.list = next;
  ed.meta = meta;
  ed.sel = sel !== null && sel < next.length ? sel : null;
}
function step(redo = false) {
  const at = redo ? ed.history.redo(snapshot()) : ed.history.undo(snapshot());
  if (at) Object.assign(ed, at);
}

/** The draft of `target` holding what the editor shows. */
function syncDraft(target: Target) {
  const value = { placements: ed.list, ...ed.meta };
  if (target === 'farm') {
    const draft = drafts.farm!;
    draft.value = { ...draft.value, ...value } as LayoutOf<'farm'>;
    return draft;
  }
  const draft = drafts.plaza!;
  draft.value = { ...draft.value, ...value } as LayoutOf<'plaza'>;
  return draft;
}

export function renderLayout(root: HTMLElement, rerender: () => void, target: Target = 'farm') {
  if (target === 'farm') drafts.farm ??= open.farm();
  else drafts.plaza ??= open.plaza();
  if (ed.target !== target) show(target, drafts[target]!.value);
  const portals = target === 'plaza' ? PORTALS : undefined;
  if (!ed.loaded || !placedArt().every(hasSize)) {
    root.innerHTML = '<p class="loading">Đang tải layout… 🐷</p>';
    loading ??= load().finally(() => { loading = null; });
    void loading.then(() => { if (root.isConnected) rerender(); }, (e: unknown) => {
      if (root.isConnected) root.innerHTML = `<p class="empty">${esc((e as Error).message)}</p>`;
    });
    return;
  }
  const draft = syncDraft(target);
  if (ed.meta) ed.walk = ed.meta.walkArea;
  if (ed.sel !== null && !ed.list[ed.sel]) ed.sel = null;
  const all = issues();
  const errors = all.filter((x) => x.level === 'error');
  root.innerHTML = `
    ${draft.controls()}${draft.notice()}
    <div class="savebar"${draft.busy ? ' inert' : ''}>
      <button class="btn btn-small" data-workshop-panel="left" aria-expanded="true">Đối tượng</button><button class="btn btn-small" data-workshop-panel="right" aria-expanded="true">Thuộc tính</button>
      <button class="btn btn-small" data-undo ${ed.history.canUndo ? '' : 'disabled'}>↶ Hoàn tác</button>
      <button class="btn btn-small" data-redo ${ed.history.canRedo ? '' : 'disabled'}>↷ Làm lại</button>
      <label class="check"><input type="checkbox" data-opt="preview" ${ed.preview ? 'checked' : ''} /> Xem cảnh tĩnh</label>
      <label class="check"><input type="checkbox" data-opt="walk" ${ed.showWalk ? 'checked' : ''} /> ${portals ? 'Vùng đi và điểm xuất hiện' : 'Vùng heo đi'}</label>
      <label class="field inline"><span>Bắt lưới</span><select data-snap>${[1, 5, 10, 20].map((g) => `<option value="${g}"${g === ed.snap ? ' selected' : ''}>${g === 1 ? 'Tắt' : `${g} px`}</option>`).join('')}</select></label>
      <label class="field inline"><span>Mùa</span><select data-season><option value="">Mặc định</option>${SEASON_IDS.map((s) => `<option value="${s}"${s === ed.season ? ' selected' : ''}>${SEASON_LABEL[s]}</option>`).join('')}</select></label>
      ${zoomControl(ed.zoom)}${gridControl(ed.showGrid)}
      <span class="spacer"></span>
      ${target === 'farm' ? '<button class="btn btn-small" data-reset>Về bố cục mặc định</button>' : ''}
      ${draft.changed || draft.unsaved ? '<button class="btn btn-small" data-workshop-discard>Bỏ nháp</button>' : ''}
      ${draft.conflict ? '<button class="btn btn-small" data-workshop-rebase>Dùng bản nháp</button>' : ''}
    </div>
    ${all.filter((x) => x.level !== 'info').length ? `<ul class="issues">${all.filter((x) => x.level !== 'info').map((x) => `<li class="issue ${x.level}">${esc(x.speciesId ?? 'Layout')} — ${esc(x.text)}</li>`).join('')}</ul>` : ''}
    <div class="layout-editor workshop-grid"${draft.busy ? ' inert' : ''}>
      <aside class="panel lib" data-workshop-pane="left"><h3>Đối tượng</h3><div data-placements></div>
        ${portals ? '' : `<div class="workshop-layers">
          <label class="field"><span>Ẩn lớp trên canvas</span><select data-viewport-layer="hiddenLayer"><option value="-1">Hiện mọi lớp</option>${layerOptions(ed.hiddenLayer)}</select></label>
          <label class="field"><span>Khóa lớp trên canvas</span><select data-viewport-layer="lockedLayer"><option value="-1">Mở mọi lớp</option>${layerOptions(ed.lockedLayer)}</select></label>
        </div>`}<h3>Thư viện asset</h3><div data-lib></div></aside>
      <section class="layout-editor__center"><h3 class="workshop-canvas-title">${TITLE[target]}</h3><div class="workshop-viewport"><div class="workshop-frame${ed.showGrid && !ed.preview ? ' show-workshop-grid' : ''}" data-stage></div></div><p class="workshop-caption">Kéo đối tượng hoặc nhập X/Y. Dùng phím mũi tên để dịch từng px.</p></section>
      <aside class="panel" data-workshop-pane="right"><h3>Thuộc tính</h3><div data-props-host>${propsForm(ed.list, ed.sel, ed.design, portals)}</div>${ed.meta ? plazaMetaForm(ed.meta) : ''}</aside>
    </div>`;

  const replace = (value: LayoutOf<'farm'> | LayoutOf<'plaza'>) => {
    if (!root.isConnected || ed.target !== target) return;
    const before = JSON.stringify([ed.design, target === 'farm' ? ed.walk : null]);
    const past = snapshot();
    show(target, value);
    // Undo only steps over placements and the plaza's numbers: another frame starts a new history.
    if (before === JSON.stringify([ed.design, target === 'farm' ? ed.walk : null])) ed.history.record(past);
    else ed.history = histories[target] = new EditHistory<Snapshot>();
  };
  if (target === 'farm') drafts.farm!.bind(root, rerender, (value) => { drafts.farm!.value = value; replace(value); });
  else drafts.plaza!.bind(root, rerender, (value) => { drafts.plaza!.value = value; replace(value); });
  if (errors.length) root.querySelector<HTMLButtonElement>('[data-workshop-apply]')!.disabled = true;
  bindWorkshopViewport(root, ed.zoom, (zoom) => { ed.zoom = zoom; rerender(); });
  root.querySelector<HTMLInputElement>('[data-workshop-grid]')!.onchange = (e) => { ed.showGrid = (e.currentTarget as HTMLInputElement).checked; rerender(); };
  root.querySelectorAll<HTMLSelectElement>('[data-viewport-layer]').forEach((input) => input.onchange = () => {
    const key = input.dataset.viewportLayer === 'hiddenLayer' ? 'hiddenLayer' : 'lockedLayer';
    ed[key] = Number(input.value);
    rerender();
  });

  const scenery = target === 'plaza' ? PLAZA_LAYOUT.backdrop : undefined;
  const sceneryUrl = scenery && urlOf(scenery.art);
  /** Adds library art at a design px point (`centred`: the point is its middle, not its foot). */
  const place = async (id: string, x: number, y: number, centred = false) => {
    await preloadSizes([urlOf(id)]);
    if (!root.isConnected || ed.target !== target) return;
    const nat = sizeOf(urlOf(id));
    change(add(ed.list, id, x, y + (centred ? nat.h / 2 : 0), ed.design, 4, Math.min(nat.w, 300)), ed.list.length);
    rerender();
  };
  const stage = mountStage(root.querySelector<HTMLElement>('[data-stage]')!, ed.design, {
    list: () => ed.list,
    selected: () => ed.sel,
    select: (i) => {
      ed.sel = i;
      stage.draw();
      root.querySelectorAll<HTMLElement>('[data-pick]').forEach((row) => {
        row.setAttribute('aria-pressed', String(Number(row.dataset.pick) === i));
      });
      root.querySelector<HTMLElement>('[data-props-host]')!.innerHTML = propsForm(ed.list, ed.sel, ed.design, portals);
      bindProps();
    },
    commit: (i, next) => {
      if (next && JSON.stringify(next) !== JSON.stringify(ed.list[i])) change(ed.list.map((p, k) => k === i ? next : p));
      refocus = true;
      rerender();
    },
    drop: (id, x, y) => void place(id, x, y, true),
    urlOf,
    options: () => ({ preview: ed.preview, walk: ed.showWalk, snap: ed.snap, ...(portals ? {} : { hidden: ed.hiddenLayer, locked: ed.lockedLayer }) }),
    walkArea: ed.walk,
    ...(ed.meta ? { plaza: { spawn: ed.meta.spawn, backdrop: sceneryUrl ? { url: sceneryUrl, ...(scenery.at ?? { x: 0, y: 0, ...ed.design }) } : null } } : {}),
    ...(ed.season ? { palette: SEASON_LOOKS[ed.season].backdrop } : {}),
  });

  const act = (fn: () => void) => () => {
    fn();
    rerender();
  };
  function bindProps() {
    const f = root.querySelector<HTMLFormElement>('[data-props]');
    if (!f || ed.sel === null) return;
    f.addEventListener('submit', (e) => e.preventDefault());
    const i = ed.sel;
    f.querySelector<HTMLElement>('[data-goto]')?.addEventListener('click', (e) => stage.select(Number((e.currentTarget as HTMLElement).dataset.goto)));
    f.addEventListener('change', act(() => {
      const next = readPropsForm(f, ed.design, ed.target === 'plaza');
      const p = ed.list[i]!;
      // Keep the stored fraction when the shown pixel did not change (no drift from rounding).
      const W = ed.design.width;
      const H = ed.design.height;
      next.x = Math.round(p.x * W) === Math.round(next.x! * W) ? p.x : Math.round(next.x! * 10000) / 10000;
      next.y = Math.round(p.y * H) === Math.round(next.y! * H) ? p.y : Math.round(next.y! * 10000) / 10000;
      change(patch(ed.list, i, next));
    }));
    f.querySelector('[data-picker="id"]')?.addEventListener('click', () =>
      openPicker({
        title: 'Thay asset',
        current: ed.list[i]!.id,
        items: state.art.filter((a) => a.url && SECTION_LABEL[a.section] && a.section !== 'ui' && a.section !== 'fx').map((a) => ({
          id: a.id, label: a.nameVi ?? a.id, url: a.url, group: SECTION_LABEL[a.section]!,
          note: ed.list.some((p) => p.id === a.id) ? `${a.id} · đang có trong layout` : a.id,
        })),
        onPick: (id) => {
          change(patch(ed.list, i, { id }));
          rerender();
        },
      }),
    );
    f.querySelectorAll<HTMLElement>('[data-quick]').forEach((b) =>
      b.addEventListener('click', act(() => {
        const q = b.dataset.quick;
        const p = ed.list[i]!;
        if (q === 'native') change(patch(ed.list, i, { width: undefined, height: undefined }));
        else if (q === 'ratio') change(patch(ed.list, i, { height: undefined, width: p.width ?? sizeOf(urlOf(p.id)).w }));
        else change(patch(ed.list, i, { x: 0.5 }));
      })),
    );
    f.querySelectorAll<HTMLElement>('[data-order]').forEach((b) =>
      b.addEventListener('click', act(() => {
        const r = reorder(ed.list, i, b.dataset.order as 'up');
        change(r.list, r.index);
      })),
    );
    f.querySelectorAll<HTMLElement>('[data-scale]').forEach((b) =>
      b.addEventListener('click', act(() => {
        const p = ed.list[i]!;
        const k = Number(b.dataset.scale);
        const base = p.width ?? sizeOf(urlOf(p.id)).w;
        change(patch(ed.list, i, { width: Math.round(base * k), ...(p.height ? { height: Math.round(p.height * k) } : {}) }));
      })),
    );
    f.querySelector('[data-dup]')?.addEventListener('click', act(() => change(duplicate(ed.list, i), i + 1)));
    f.querySelector('[data-del]')?.addEventListener('click', () =>
      confirmDanger('Xoá khỏi layout', `Xoá ${ed.list[i]!.label ?? ed.list[i]!.id} khỏi bố cục? (Ảnh vẫn còn trong thư viện.)`, 'Xoá', act(() => change(remove(ed.list, i), null))),
    );
  }
  bindProps();

  mountList(root.querySelector<HTMLElement>('[data-lib]')!, {
    id: 'layout-lib',
    items: () => state.art.filter((a) => a.url && a.section !== 'ui' && a.section !== 'fx'),
    text: (a) => [a.id, a.nameVi, SECTION_LABEL[a.section]],
    filters: [
      { key: 'section', label: 'Mọi loại', options: ['props', 'buildings', 'environment'].map((s) => [s, SECTION_LABEL[s]!] as const), test: (a, v) => a.section === v },
      { key: 'used', label: 'Đang dùng / chưa', options: [['used', 'Đang có trong layout'], ['unused', 'Chưa dùng']], test: (a, v) => (v === 'used') === ed.list.some((p) => p.id === a.id) },
    ],
    sorts: [{ key: 'az', label: 'Tên A-Z', compare: byText((a) => a.id) }],
    pageSize: 40,
    placeholder: 'Tìm asset…',
    noun: 'asset',
    resultsClass: 'lib__grid',
    render: (rows) => rows.map((a) => `<button type="button" class="lib__item" draggable="true" data-asset="${esc(a.id)}" title="Kéo vào khung hoặc bấm để thêm">
      <img src="${esc(a.url!)}" alt="" draggable="false" /><small>${esc(a.id)}</small></button>`).join(''),
    bind: (el) =>
      el.querySelectorAll<HTMLElement>('[data-asset]').forEach((b) => {
        b.addEventListener('dragstart', (e) => e.dataTransfer?.setData('text/x-unin-asset', b.dataset.asset!));
        b.addEventListener('click', () => void place(b.dataset.asset!, ed.design.width / 2, ed.design.height * 0.75));
      }),
  });

  mountList(root.querySelector<HTMLElement>('[data-placements]')!, {
    id: 'layout-placements',
    items: () => ed.list.map((p, i) => ({ p, i })),
    text: ({ p }) => [p.id, placementLabel(p, portals), p.action, p.role, p.portal, p.sign, p.station],
    filters: [
      ...(portals ? [] : [{ key: 'layer', label: 'Mọi lớp', options: LAYER_LABEL.map((l, k) => [String(k), l] as const), test: ({ p }: { p: Placement }, v: string) => p.layer === Number(v) }]),
      { key: 'vis', label: 'Hiện / ẩn', options: [['on', 'Đang hiện'], ['off', 'Đang ẩn'], ['locked', 'Đang khoá']], test: ({ p }, v) => (v === 'locked' ? !!p.locked : (v === 'on') === (p.visible !== false)) },
      { key: 'action', label: 'Mọi tương tác', options: [['yes', 'Bấm được'], ['no', 'Trang trí']], test: ({ p }, v) => (v === 'yes') === !!(p.action ?? p.portal ?? p.sign ?? p.station) },
    ],
    sorts: [
      { key: 'list', label: 'Thứ tự trong data', compare: byNumber(({ i }) => i) },
      { key: 'layer', label: 'Theo lớp', compare: byNumber(({ p }) => p.layer) },
      { key: 'az', label: 'Tên A-Z', compare: byText(({ p }) => p.label ?? p.id) },
    ],
    pageSize: 50,
    placeholder: 'Tìm vật trong layout…',
    noun: 'vật',
    resultsClass: 'table-wrap',
    render: (rows) => rows.map(({ p, i }) => `<button type="button" class="workshop-object" data-pick="${i}" aria-pressed="${i === ed.sel}">
      ${urlOf(p.id) ? `<img src="${esc(urlOf(p.id)!)}" alt="" loading="lazy">` : ''}<span>${esc(placementLabel(p, portals))}<small>${portals ? `#${i + 1}` : `Lớp ${p.layer}`}${p.locked ? ' · Khóa' : ''}${p.visible === false ? ' · Ẩn' : ''}${portals && p.paintedGround ? ' · Tranh nền đã vẽ sẵn' : ''}</small></span></button>`).join(''),
    bind: (el) => el.querySelectorAll<HTMLElement>('[data-pick]').forEach((r) => r.addEventListener('click', act(() => (ed.sel = Number(r.dataset.pick))))),
  });

  const bar = (sel: string, fn: () => void) => root.querySelector(sel)?.addEventListener('click', act(fn));
  bar('[data-undo]', () => step());
  bar('[data-redo]', () => step(true));
  root.querySelector('[data-reset]')?.addEventListener('click', () =>
    confirmDanger('Về layout mặc định', 'Thay toàn bộ layout bằng bản mặc định (vẫn hoàn tác được, chưa ghi tới khi bấm Lưu).', 'Dùng layout mặc định', async () => {
      const r = await json<{ placements: Placement[] }>('/__admin/layout-default');
      if (!root.isConnected || ed.target !== target) return;
      change(r.placements, null);
      rerender();
    }),
  );
  root.querySelectorAll<HTMLInputElement>('[data-opt]').forEach((c) =>
    c.addEventListener('change', act(() => (c.dataset.opt === 'preview' ? (ed.preview = c.checked) : (ed.showWalk = c.checked)))),
  );
  root.querySelectorAll<HTMLInputElement>('[data-meta]').forEach((input) =>
    input.addEventListener('change', act(() => setMeta(input.dataset.meta!, input.valueAsNumber))),
  );
  root.querySelector<HTMLSelectElement>('[data-snap]')?.addEventListener('change', (e) => (ed.snap = Number((e.target as HTMLSelectElement).value)));
  root.querySelector<HTMLSelectElement>('[data-season]')?.addEventListener('change', (e) => {
    ed.season = parseSeason((e.target as HTMLSelectElement).value);
    rerender();
  });
  stage.stage.addEventListener('keydown', (e) => onKey(e, rerender));
  if (refocus) stage.stage.focus({ preventScroll: true });
  refocus = false;
}

function onKey(e: KeyboardEvent, rerender: () => void) {
  const i = ed.sel;
  const ctrl = e.ctrlKey || e.metaKey;
  const done = () => {
    e.preventDefault();
    refocus = true;
    rerender();
  };
  if (ed.preview) return;
  if (ctrl && e.key.toLowerCase() === 'z') return void (step(e.shiftKey), done());
  if (ctrl && e.key.toLowerCase() === 'y') return void (step(true), done());
  if (i === null) return;
  const p = ed.list[i]!;
  if (e.key === 'Escape') return void ((ed.sel = null), done());
  if (ctrl && e.key.toLowerCase() === 'd') return void (change(duplicate(ed.list, i), i + 1), done());
  if (e.key === 'Delete') return void (change(remove(ed.list, i), null), done());
  const px = e.shiftKey ? 10 : 1;
  const dir: Record<string, [number, number]> = { ArrowLeft: [-px, 0], ArrowRight: [px, 0], ArrowUp: [0, -px], ArrowDown: [0, px] };
  const v = dir[e.key];
  if (v && !p.locked && !(ed.target === 'farm' && p.layer === ed.lockedLayer)) {
    change(moveTo(ed.list, i, p.x * ed.design.width + v[0], p.y * ed.design.height + v[1], ed.design));
    done();
  }
}

const layerOptions = (current: number) => LAYER_LABEL.map((label, i) =>
  `<option value="${i}"${i === current ? ' selected' : ''}>${esc(label)}</option>`).join('');

/** Walk area, spawn and door reach of the plaza as pixels in the form; stored as fractions of the frame. */
function plazaMetaForm(meta: PlazaMeta): string {
  const { width: W, height: H } = ed.design;
  const f = (label: string, key: string, value: number) =>
    `<label class="field"><span>${label}</span><input type="number" data-meta="${key}" value="${Math.round(value)}" required /></label>`;
  const w = meta.walkArea;
  return `<div class="workshop-layers" data-plaza-meta><h3>Vùng đi của Sảnh (px)</h3><div class="form-grid">
    ${f('X', 'walk.x', w.x * W)}${f('Y', 'walk.y', w.y * H)}${f('Rộng', 'walk.width', w.width * W)}${f('Cao', 'walk.height', w.height * H)}
    ${f('Xuất hiện X', 'spawn.x', meta.spawn.x * W)}${f('Xuất hiện Y', 'spawn.y', meta.spawn.y * H)}${f('Tầm với cổng', 'reach', meta.portalReach)}</div>
    <p class="muted">Sảnh hiện chưa có nhân vật đi lại, người chơi bấm thẳng vào cổng. Các số này được lưu trong bố cục nhưng chưa đổi gì trong game.</p></div>`;
}

function setMeta(key: string, value: number) {
  const { width: W, height: H } = ed.design;
  if (!ed.meta || !Number.isFinite(value)) return;
  const [group, field] = key.split('.') as [string, 'x' | 'y' | 'width' | 'height'];
  const part = Math.min(1, Math.max(0, Math.round((value / (field === 'x' || field === 'width' ? W : H)) * 10000) / 10000));
  const meta = key === 'reach' ? { ...ed.meta, portalReach: Math.max(1, Math.round(value)) }
    : group === 'walk' ? { ...ed.meta, walkArea: { ...ed.meta.walkArea, [field]: part } }
      : { ...ed.meta, spawn: { ...ed.meta.spawn, [field]: part } };
  change(ed.list, ed.sel, meta);
}

export const placementLayoutDirty = (target: Target) => drafts[target]?.unsaved ?? false;
