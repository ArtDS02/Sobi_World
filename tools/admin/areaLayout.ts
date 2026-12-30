// Admin "Bản đồ" for the Areas whose scene has fixed spots (decision 057, B5): Garden, Aquarium and Cloud. The things of the scene
// (the plot field, the buildings, the fishing spot, the eggs…) are drawn on the Area's own backdrop with the game's pictures and
// sizes, and dragged; the value is a draft of content/<area>/layout.json (layoutWorkshop.ts keeps, tries and applies it).
// Positions only: art, depths and motion are code. The farm and the plaza place things freely (layout.ts); the Adventure has its map builder.
// Keyboard: arrows nudge the chosen spot (Shift ×10), Ctrl+Z / Ctrl+Y, Esc cancels a drag.
import type { AreaLayoutFile, LayoutSpot } from '../../content/schemas/shared/areaLayout';
import { AQUARIUM_PLACES, AQUARIUM_VIEW, eggSpot } from '../../src/areas/aquarium/scene/aquariumView';
import { CLOUD_BACKDROP_ART, CLOUD_BUILDING_ART, CLOUD_DRESSING_ART, CLOUD_PLOT_ART } from '../../src/areas/cloud/logic/art';
import { PLOTS_PER_TIER } from '../../src/areas/cloud/logic/config/content';
import { CLOUD_VIEW } from '../../src/areas/cloud/scene/cloudView';
import { GARDEN_BACKDROP_ART, PLOT_ART, SPRINKLER_ART } from '../../src/areas/garden/logic/art';
import { GB, PLOTS_PER_ZONE } from '../../src/areas/garden/logic/config/content';
import { GARDEN_VIEW } from '../../src/areas/garden/scene/gardenView';
import { AQUARIUM_LAYOUT, CLOUD_LAYOUT, GARDEN_LAYOUT } from '../../src/core/config/areaLayout';
import { vi } from '../../src/i18n/vi';
import { esc } from './labels';
import { captureLayoutDrag } from './layoutDrag';
import { preloadSizes, sizeOf } from './layoutStage';
import { bindWorkshopViewport, gridControl, layoutDraft, zoomControl, type LayoutDraft } from './layoutWorkshop';
import { EditHistory } from './mapEditModel';
import { changedView, gridCells, moveSpot, nudgeSpot, patchSpot, sameLayout, toDesign, withMenuTop, type SpotField } from './areaLayoutModel';
import { artUrl } from './store';
import './areaLayout.css';

export type SpotArea = 'garden' | 'aquarium' | 'cloud';
type Point = { x: number; y: number };

/** How a spot is drawn on the stage: the game's picture at the game's size, or a plain shape for a place without a picture. */
interface SpotLook {
  art?: string;
  /** Design px, from the picture's own size. */
  size: (spot: LayoutSpot, natural: { w: number; h: number }) => { w: number; h: number };
  /** The spot is the foot of the picture (else its centre). */
  foot: boolean;
  flip?: boolean;
  /** The points it is drawn at (default: the spot itself). */
  cells?: (spot: LayoutSpot) => Point[];
  /** What x / y is, in the owner's words. */
  anchor: string;
}

interface AreaDef {
  label: string;
  published: AreaLayoutFile;
  /** The backdrop art of view `i`. */
  backdrop: (view: number) => string;
  viewLabel: (view: number) => string;
  /** The spots of view `i`, back to front. */
  looks: (view: number) => Record<string, SpotLook>;
  hint: string;
}

const scaled = (art: string, anchor = 'Chân công trình'): SpotLook => ({ art, size: (s, n) => ({ w: n.w * (s.scale ?? 1), h: n.h * (s.scale ?? 1) }), foot: true, anchor });
/** A picture drawn `width` px wide. */
const wide = (art: string, width: number, anchor: string): SpotLook => ({ art, size: (_s, n) => ({ w: width, h: (n.h * width) / n.w }), foot: true, anchor });
const beds = (art: string, scale: number, columns: number, plots: number): SpotLook => ({
  art, size: (_s, n) => ({ w: n.w * scale, h: n.h * scale }), foot: false, cells: (s) => gridCells(s, columns, plots / columns), anchor: 'Tâm ô trồng đầu tiên',
});

/** Eggs shown on the stage, so the row they grow into is visible. */
const EGGS_SHOWN = 3;

function aquariumLooks(view: number): Record<string, SpotLook> {
  const place = AQUARIUM_PLACES[Math.min(view, AQUARIUM_PLACES.length - 1)]!;
  const v = AQUARIUM_VIEW;
  return {
    // The click box covers the rod in the scene: it lies under it here so both can be picked.
    dock: { size: (s) => ({ w: s.width ?? 0, h: s.height ?? 0 }), foot: false, anchor: 'Tâm vùng bấm' },
    shop: wide(place.shop.art, v.shop.width, 'Chân quầy'),
    eggs: { ...wide(v.egg.art, v.egg.width, 'Chân quả trứng đầu tiên'), cells: (s) => Array.from({ length: EGGS_SHOWN }, (_, i) => eggSpot({ ...place, eggs: s }, i)) },
    scales: wide(v.scalePile.art, v.scalePile.width, 'Chân đống vảy'),
    // The scene draws the rod mirrored, leaning over the water.
    rod: { ...scaled(v.rod.art, 'Gốc cán cần câu'), flip: true },
    bite: { size: () => ({ w: 56, h: 56 }), foot: false, anchor: 'Tâm vòng nước khi cá cắn câu' },
  };
}

const AREAS: Record<SpotArea, AreaDef> = {
  garden: {
    label: 'Garden',
    published: GARDEN_LAYOUT,
    backdrop: () => GARDEN_BACKDROP_ART,
    viewLabel: () => 'Cánh đồng',
    looks: () => ({
      field: beds(PLOT_ART.soil, GARDEN_VIEW.plotScale, GARDEN_VIEW.columns, PLOTS_PER_ZONE),
      mill: scaled(GB.buildings.mill.art),
      composter: scaled(GB.buildings.composter.art),
      sprinkler: scaled(SPRINKLER_ART),
    }),
    hint: 'Kéo công trình để di chuyển. Kéo một ô để dời cả cụm ô trồng.',
  },
  aquarium: {
    label: 'Aquarium',
    published: AQUARIUM_LAYOUT,
    backdrop: (view) => AQUARIUM_PLACES[Math.min(view, AQUARIUM_PLACES.length - 1)]!.art,
    viewLabel: (view) => `Bể cấp ${view + 1}`,
    looks: aquariumLooks,
    hint: 'Mỗi cấp bể có bố cục riêng. Khung vàng là vùng bấm để câu cá. Trứng tiếp theo xếp dần sang phải.',
  },
  cloud: {
    label: 'Cloud',
    published: CLOUD_LAYOUT,
    backdrop: () => CLOUD_BACKDROP_ART,
    viewLabel: () => 'Đảo mây',
    looks: () => ({
      field: beds(CLOUD_PLOT_ART, CLOUD_VIEW.plotScale, CLOUD_VIEW.columns, PLOTS_PER_TIER),
      spring: scaled(CLOUD_BUILDING_ART.spring),
      cauldron: scaled(CLOUD_BUILDING_ART.cauldron),
      bird: { art: CLOUD_DRESSING_ART.bird, size: () => ({ w: CLOUD_VIEW.bird.size, h: (CLOUD_VIEW.bird.size * 150) / 180 }), foot: false, anchor: 'Tâm chỗ đậu' },
    }),
    hint: 'Mọi tầng mây dùng chung bố cục này. Kéo một ô để dời cả cụm ô trồng.',
  },
};

/** What each spot is, in the owner's words. */
const SPOT_LABEL: Record<string, string> = {
  field: 'Cụm ô trồng',
  spring: vi.cloud.spring,
  cauldron: vi.cloud.cauldron,
  bird: 'Chỗ đậu của chim mây',
  mill: vi.garden.mill,
  composter: vi.garden.composter,
  sprinkler: vi.garden.sprinkler,
  eggs: 'Trứng cá',
  scales: 'Đống vảy',
  shop: 'Quầy cửa hàng',
  rod: 'Cần câu',
  bite: 'Chỗ cá cắn câu',
  dock: 'Vùng bấm chỗ câu',
};
const FIELD_LABEL: Record<SpotField, string> = { x: 'X (px)', y: 'Y (px)', scale: 'Tỉ lệ', stepX: 'Bước ngang (px)', stepY: 'Bước dọc (px)', width: 'Rộng (px)', height: 'Cao (px)' };
const FIELD_ORDER: readonly SpotField[] = ['x', 'y', 'scale', 'stepX', 'stepY', 'width', 'height'];

interface Editor {
  draft: LayoutDraft<AreaLayoutFile>;
  history: EditHistory<AreaLayoutFile>;
  view: number;
  selected: string;
  sizes: Promise<void> | null;
}
const editors: Partial<Record<SpotArea, Editor>> = {};
/** How the stage is shown, the same in every Area. */
const ed = { snap: 5, zoom: 100, showGrid: false, show: true, locked: false };

export const spotLayoutDirty = (area: SpotArea) => editors[area]?.draft.unsaved ?? false;

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`;
const label = (key: string) => esc(SPOT_LABEL[key] ?? key);
const cellsOf = (look: SpotLook, spot: LayoutSpot): Point[] => look.cells?.(spot) ?? [spot];

function stageHtml(area: SpotArea, e: Editor): string {
  const file = e.draft.value;
  const d = file.designSize;
  const spots = file.views[e.view]!.spots;
  const url = artUrl(AREAS[area].backdrop(e.view));
  const objects = Object.entries(AREAS[area].looks(e.view)).flatMap(([key, look]) => {
    const spot = spots[key];
    if (!spot) return [];
    const art = look.art ? artUrl(look.art) : null;
    const { w, h } = look.size(spot, sizeOf(art));
    return cellsOf(look, spot).map((cell, i) => `<button type="button" class="al-spot${look.foot ? ' al-spot--foot' : ''}${art ? '' : ` al-spot--shape al-spot--${esc(key)}`}${e.selected === key ? ' is-sel' : ''}"
      data-pin="${esc(key)}" aria-label="${label(key)}${i ? ` ${i + 1}` : ''}" title="${label(key)}" ${i ? 'tabindex="-1"' : ''} aria-pressed="${e.selected === key}"
      style="left:${pct(cell.x, d.width)};top:${pct(cell.y, d.height)};width:${pct(w, d.width)};height:${pct(h, d.height)}">${art ? `<img src="${esc(art)}" alt="" draggable="false"${look.flip ? ' class="is-flipped"' : ''}>` : ''}</button>`);
  });
  return `<div class="al-stage" style="aspect-ratio:${d.width}/${d.height}">
    ${url ? `<img class="al-bg" src="${esc(url)}" alt="" draggable="false">` : '<p class="muted al-nobg">Chưa có ảnh nền cho màn này.</p>'}
    ${ed.show ? objects.join('') : ''}
    <i class="al-menu" style="top:${file.sideMenu.top}%" title="Nút menu bên phải (${file.sideMenu.top}% từ trên)">⋮</i>
  </div>`;
}

function html(area: SpotArea, e: Editor): string {
  const a = AREAS[area];
  const { draft, history } = e;
  const { views, sideMenu } = draft.value;
  const spots = views[e.view]!.spots;
  const looks = a.looks(e.view);
  const spot = spots[e.selected];
  const fields = spot ? FIELD_ORDER.filter((f) => spot[f] !== undefined).map((f) =>
    `<label class="field"><span>${FIELD_LABEL[f]}</span><input type="number" step="${f === 'scale' ? 0.05 : 1}" value="${spot[f]}" data-field="${f}" required></label>`).join('') : '';
  return `${draft.controls()}${draft.notice()}
    <div class="savebar"${draft.busy ? ' inert' : ''}>
      <button class="btn btn-small" data-workshop-panel="left" aria-expanded="true">Đối tượng</button>
      <button class="btn btn-small" data-workshop-panel="right" aria-expanded="true">Thuộc tính</button>
      <button class="btn btn-small" data-spot-undo ${history.canUndo ? '' : 'disabled'}>↶ Hoàn tác</button>
      <button class="btn btn-small" data-spot-redo ${history.canRedo ? '' : 'disabled'}>↷ Làm lại</button>
      <label class="field inline"><span>Bắt lưới</span><select data-snap>${[1, 5, 10, 20].map((n) => `<option value="${n}"${n === ed.snap ? ' selected' : ''}>${n === 1 ? 'Tắt' : `${n} px`}</option>`).join('')}</select></label>
      ${zoomControl(ed.zoom)}${gridControl(ed.showGrid)}<span class="spacer"></span>
      ${draft.changed || draft.unsaved ? '<button class="btn btn-small" data-workshop-discard>Bỏ nháp</button>' : ''}
      ${draft.conflict ? '<button class="btn btn-small" data-workshop-rebase>Dùng bản nháp</button>' : ''}
    </div>
    <div class="workshop-grid"${draft.busy ? ' inert' : ''}>
      <aside class="panel" data-workshop-pane="left">
        ${views.length > 1 ? `<h3>Cấp bể</h3><div class="workshop-views">${views.map((_, i) => `<button type="button" class="btn btn-small" data-view="${i}" aria-pressed="${i === e.view}" aria-label="${esc(a.viewLabel(i))}">${i + 1}</button>`).join('')}</div>` : ''}
        <h3>Đối tượng</h3>
        ${Object.entries(looks).filter(([key]) => spots[key]).map(([key, look]) => {
          const url = look.art ? artUrl(look.art) : null;
          return `<button type="button" class="workshop-object" data-spot-object="${esc(key)}" aria-pressed="${e.selected === key}">${url ? `<img src="${esc(url)}" alt="">` : ''}<span>${label(key)}<small>${esc(key)}</small></span></button>`;
        }).join('')}
        <div class="workshop-layers"><h3>Lớp hiển thị</h3>
        <label class="check"><input type="checkbox" data-spot-show ${ed.show ? 'checked' : ''}> Đối tượng</label>
        <label class="check"><input type="checkbox" data-spot-lock ${ed.locked ? 'checked' : ''}> Khóa trên bản đồ</label></div>
      </aside>
      <section class="layout-editor__center"><h3 class="workshop-canvas-title">${a.label} · ${esc(a.viewLabel(e.view))}</h3>
        <div class="workshop-viewport"><div class="workshop-frame${ed.showGrid ? ' show-workshop-grid' : ''}">${stageHtml(area, e)}</div></div>
        <p class="workshop-caption">${a.hint}</p>
      </section>
      <aside class="panel" data-workshop-pane="right"><h3>Thuộc tính</h3>
        ${spot ? `<h4>${label(e.selected)}</h4><div class="form-grid">${fields}</div><p class="muted">Điểm neo · ${looks[e.selected]?.anchor ?? ''}</p>` : ''}
        <div class="workshop-layers"><label class="field"><span>Nút menu cách mép trên (%)</span><input type="number" min="0" max="90" step="1" value="${sideMenu.top}" data-menu-top></label></div>
      </aside>
    </div>`;
}

/** `view`: the screen asked for by the address (the Aquarium's tank level, from 0). */
export function renderSpotLayout(content: HTMLElement, area: SpotArea, view?: number) {
  const a = AREAS[area];
  const e = (editors[area] ??= { draft: layoutDraft(area, a.published), history: new EditHistory(), view: 0, selected: Object.keys(a.looks(0)).find((key) => key !== 'dock')!, sizes: null });
  const file = () => e.draft.value;
  const spots = () => file().views[e.view]!.spots;
  const goView = (next: number) => {
    e.view = Math.min(Math.max(next, 0), file().views.length - 1);
    if (!spots()[e.selected]) e.selected = Object.keys(spots())[0]!;
    // The address keeps the tank level, so a reload opens the same one.
    if (file().views.length > 1) window.history.replaceState(null, '', `#/maps/${area}/${e.view + 1}`);
  };
  if (view !== e.view && (view !== undefined || e.view > 0)) goView(view ?? e.view);
  const rerender = () => { if (content.isConnected) renderSpotLayout(content, area); };
  if (!e.sizes) {
    e.sizes = preloadSizes(file().views.flatMap((_, i) => Object.values(a.looks(i)).map((look) => (look.art ? artUrl(look.art) : null))));
    void e.sizes.then(rerender);
  }
  content.innerHTML = html(area, e);

  const set = (value: AreaLayoutFile) => {
    if (sameLayout(file(), value)) return;
    e.history.record(file());
    e.draft.value = value;
  };
  const focus = (key: string) => content.querySelector<HTMLElement>(`[data-pin="${key}"]`)?.focus({ preventScroll: true });
  const undo = (redo = false) => {
    const before = file();
    const next = redo ? e.history.redo(before) : e.history.undo(before);
    if (next) {
      e.draft.value = next;
      goView(changedView(before, next) ?? e.view); // show the screen the step changed
    }
    rerender();
  };
  const each = <T extends HTMLElement>(selector: string, bind: (el: T) => void) => content.querySelectorAll<T>(selector).forEach(bind);

  e.draft.bind(content, rerender, set, e.view);
  bindWorkshopViewport(content, ed.zoom, (zoom) => { ed.zoom = zoom; rerender(); });
  each<HTMLElement>('[data-spot-undo]', (b) => (b.onclick = () => undo()));
  each<HTMLElement>('[data-spot-redo]', (b) => (b.onclick = () => undo(true)));
  each<HTMLElement>('[data-view]', (b) => (b.onclick = () => { goView(Number(b.dataset.view)); rerender(); }));
  each<HTMLElement>('[data-spot-object]', (b) => (b.onclick = () => { e.selected = b.dataset.spotObject!; rerender(); }));
  each<HTMLInputElement>('[data-field]', (input) => (input.onchange = () => {
    if (input.value !== '') set(patchSpot(file(), e.view, e.selected, input.dataset.field as SpotField, input.valueAsNumber));
    rerender();
  }));
  each<HTMLInputElement>('[data-menu-top]', (input) => (input.onchange = () => { set(withMenuTop(file(), input.valueAsNumber)); rerender(); }));
  each<HTMLSelectElement>('[data-snap]', (select) => (select.onchange = () => { ed.snap = Number(select.value); }));
  each<HTMLInputElement>('[data-workshop-grid]', (box) => (box.onchange = () => { ed.showGrid = box.checked; rerender(); }));
  each<HTMLInputElement>('[data-spot-show]', (box) => (box.onchange = () => { ed.show = box.checked; rerender(); }));
  each<HTMLInputElement>('[data-spot-lock]', (box) => (box.onchange = () => { ed.locked = box.checked; rerender(); }));

  const stage = content.querySelector<HTMLElement>('.al-stage')!;
  stage.onpointerdown = (down) => {
    const pin = (down.target as HTMLElement).closest<HTMLElement>('[data-pin]');
    if (!pin || down.button !== 0 || !down.isPrimary) return;
    down.preventDefault();
    pin.focus({ preventScroll: true });
    const key = pin.dataset.pin!;
    e.selected = key;
    if (ed.locked) { rerender(); focus(key); return; }
    const before = file();
    const origin = spots()[key]!;
    const look = a.looks(e.view)[key]!;
    const start = toDesign(before, stage.getBoundingClientRect(), down.clientX, down.clientY);
    const drawn = [...stage.querySelectorAll<HTMLElement>(`[data-pin="${key}"]`)];
    let next = before;
    captureLayoutDrag(stage, down, (move) => {
      const now = toDesign(before, stage.getBoundingClientRect(), move.clientX, move.clientY);
      next = moveSpot(before, e.view, key, origin.x + now.x - start.x, origin.y + now.y - start.y, ed.snap);
      const cells = cellsOf(look, next.views[e.view]!.spots[key]!);
      drawn.forEach((el, i) => {
        el.style.left = pct(cells[i]!.x, before.designSize.width);
        el.style.top = pct(cells[i]!.y, before.designSize.height);
      });
    }, (commit) => {
      if (commit) set(next);
      rerender();
      focus(key);
    });
  };
  stage.onkeydown = (press) => {
    const key = (press.target as HTMLElement).dataset.pin;
    if (!key) return;
    const mod = press.ctrlKey || press.metaKey;
    const k = press.key.toLowerCase();
    if (mod && (k === 'z' || k === 'y')) {
      press.preventDefault();
      undo(k === 'y' || press.shiftKey);
      focus(key);
      return;
    }
    if (press.key === 'Enter' || press.key === ' ') { press.preventDefault(); e.selected = key; rerender(); focus(key); return; }
    const px = press.shiftKey ? 10 : 1;
    const dir: Record<string, [number, number]> = { ArrowLeft: [-px, 0], ArrowRight: [px, 0], ArrowUp: [0, -px], ArrowDown: [0, px] };
    const delta = dir[press.key];
    if (delta && !ed.locked) {
      press.preventDefault();
      e.selected = key;
      set(nudgeSpot(file(), e.view, key, ...delta));
      rerender();
      focus(key);
    }
  };
}
