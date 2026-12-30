// Sobi World admin dashboard entry (admin.html, `npm run admin`; decisions A7-1, AD-1, 036). Hash routes:
// #/ overview · #/users[/<id>] · #/content[/<file>] · #/tuning/<tab>[/<table>] · #/pigs[?filters] · #/pigs/<ID> | #/pigs/new[?art=pig_x] · #/validation
// #/breeding · #/products · #/maps/<area>[/<tank level> | /<mapId>] (#/layout and #/area-layout lead there) · #/seasons · #/daynight · #/adventure · #/adventure-world · #/adventure-network · #/adventure-editor/<mapId> · #/adventure-assets · #/adventure-maps[/<mapId>] · #/diorama-lab · #/combat-db[/<tab>] · #/battle-lab · #/rig-lab · #/plant-lab · #/plot-lab · #/assets · #/library · #/desktop · #/guide[/<section>]
import { renderAssets } from './assets';
import { renderBalance } from './balance';
import { preloadChecks, problemCount, renderChecks } from './checks';
import { renderAdventure } from './adventure';
import { renderAdventureMaps } from './adventureMaps';
import { renderMapManage } from './mapManage';
import { watchRichSelects } from './richSelect';
import { renderMapNetwork } from './mapNetworkPage';
import { editorDirty, renderMapEditor } from './mapEditor';
import { renderMapAssets } from './mapAssetsPage';
import { renderBattleLab } from './battleLab';
import { renderDioramaLab } from './diorama/dioramaLab';
import { renderCombatDb } from './combatDb';
import { renderPlantLab } from './plantLab';
import { renderFishSwimLab } from './fishSwimLab';
import { renderPlotLab } from './plotLab';
import { adventureDirtyPage, adventureLayoutDirty, renderAdventureLayout } from './adventureLayout';
import { renderSpotLayout, spotLayoutDirty } from './areaLayout';
import { renderRigLab } from './rigLab';
import { breedingDirty, renderBreeding } from './breeding';
import { contentDirty, renderContent } from './contentPage';
import { renderTuning, tuningDirty } from './tuning';
import { renderDayNight } from './dayNight';
import { renderSeasons } from './seasons';
import { renderEditor } from './editor';
import { renderDesktop } from './desktop';
import { openGuide, renderGuide } from './guide';
import { esc } from './labels';
import { placementLayoutDirty, renderLayout } from './layout';
import { LAYOUT_AREAS } from './layoutWorkshop';
import { renderLibrary } from './library';
import { renderOverview } from './overview';
import { installRedrawGuard } from './redraw';
import { isFolded, readPrefs, setAll, toggleGroup, writePrefs } from './navState';
import { openQuickSearch, type SearchEntry } from './quickSearch';
import { dirtyChip, nextSaveStep, type DirtySource } from './dirty';
import { installShortcuts, saveButton } from './shortcuts';
import { applyQueryString } from './listKit';
import { renderPigList } from './pigList';
import { productsDirty, renderProducts } from './products';
import { discard, load, onChange, save, state } from './store';
import { renderUserDetail, userDirty } from './userDetail';
import { renderUsers } from './users';
import { renderValidation } from './validation';

type NavItem = readonly [page: string, icon: string, label: string, help: string];
const NAV: readonly (readonly [group: string | null, items: readonly NavItem[]])[] = [
  [null, [['', '⌂', 'Tổng quan', 'overview'], ['maps', '◇', 'Bản đồ', 'layout'], ['content', '▤', 'Nội dung & cân bằng', 'content'], ['tuning', '⇅', 'Cân bằng & tiến trình', 'tuning'],
    ['daynight', '☼', 'Thế giới', 'daynight'], ['users', '♙', 'Người chơi', 'users'], ['checks', '✓', 'Kiểm tra', 'checks']]],
  ['Dữ liệu Farm', [
    ['balance', '⚖️', 'So sánh cân bằng', 'content'],
    ['pigs', '🐷', 'Giống heo', 'pigs'],
    ['validation', '🩺', 'Kiểm tra dữ liệu heo', 'pigs'],
    ['breeding', '🧬', 'Phối giống heo', 'breeding'],
    ['products', '🛒', 'Cửa hàng Farm', 'shop'],
  ]],
  ['Hiệu ứng thế giới', [['seasons', '🍂', 'Mùa & hiệu ứng', 'seasons']]],
  ['Phiêu lưu', [
    ['combat-db', '📖', 'Dữ liệu chiến đấu', 'combat-db'],
    ['adventure', '⚔️', 'Mô phỏng trận', 'battle-sim'],
    ['adventure-world', '🧭', 'Quản lý map', 'map-manage'],
    ['adventure-network', '🕸️', 'Mạng map', 'map-network'],
    ['adventure-editor', '✏️', 'Map Editor', 'map-editor'],
    ['adventure-assets', '🌲', 'Asset bản đồ', 'map-assets'],
    ['adventure-maps', '🗺️', 'Bản đồ khu', 'adventure-maps'],
    ['adventure-review', '🔎', 'Duyệt Adventure', 'adventure-maps'],
    ['diorama-lab', '🏞️', 'Diorama map', 'adventure-maps'],
  ]],
  // Plan 8.3: each Area has its own group; its pages are the content files that belong to it (shortcuts into "Nội dung game").
  ['Sobi Garden', [['content/garden%2Fcrops.json', '🌱', 'Cây trồng', 'content'], ['content/garden%2Fhybrids.json', '🧪', 'Công thức lai', 'content'], ['content/garden%2Fbalance.json', '⚙️', 'Cân bằng Garden', 'content'], ['content/garden%2Farea.json', '🚪', 'Mở khu Garden', 'content']]],
  ['Sobi Aquarium', [['content/aquarium%2Ffish.json', '🐟', 'Loài cá', 'content'], ['content/aquarium%2Fhybrids.json', '🧪', 'Cặp lai cá', 'content'], ['content/aquarium%2Fbalance.json', '⚙️', 'Cân bằng Aquarium', 'content'], ['content/aquarium%2Farea.json', '🚪', 'Mở khu Aquarium', 'content']]],
  ['Sobi Cloud', [['content/cloud%2Fflowers.json', '🌸', 'Loài hoa', 'content'], ['content/cloud%2Fhybrids.json', '🧪', 'Công thức lai hoa', 'content'], ['content/cloud%2Fbalance.json', '⚙️', 'Cân bằng Cloud', 'content'], ['content/cloud%2Farea.json', '🚪', 'Mở khu Cloud', 'content']]],
  ['Xưởng hoạt họa', [['battle-lab', '✨', 'Animation trận', 'battle-lab'], ['rig-lab', '🦴', 'Rig sinh vật', 'battle-lab'], ['fish-swim-lab', '🐟', 'Cá bơi', 'fish-swim-lab'], ['plant-lab', '🌿', 'Cây đung đưa', 'plant-lab'], ['plot-lab', '🧱', 'Khuông & cảnh bậc', 'plant-lab']]],
  ['Asset', [['assets', '📥', 'Asset nguồn', 'asset-source'], ['library', '🖼️', 'Thư viện asset', 'asset-library']]],
  ['Hệ thống', [['desktop', '🎮', 'Bản desktop', 'desktop'], ['guide', '📘', 'Hướng dẫn', 'overview']]],
];
const ALL = NAV.flatMap(([, items]) => items);
const NAV_GROUPS = NAV.flatMap(([group]) => group ? [group] : []);
const navPrefs = () => readPrefs(undefined, NAV_GROUPS);
/** The world / adventure / animation pages share one design (worldUi.css, `.wpage`). The Map Editor is a full-screen tool with its own dark theme. */
const WORLD_PAGES = new Set(['daynight', 'combat-db', 'adventure', 'adventure-world', 'adventure-network', 'adventure-assets', 'adventure-maps', 'diorama-lab', 'battle-lab', 'rig-lab', 'fish-swim-lab', 'plant-lab', 'plot-lab']);
/** Pages that edit the species draft: the header save belongs to them. */
const SPECIES_PAGES = new Set(['pigs', 'validation']);
/** `#/<page>?key=value` links (overview cards) preset that page's list filters. */
const LIST_OF: Record<string, string> = { pigs: 'pigs', assets: 'asset-source', library: 'asset-library', products: 'products', breeding: 'breeding', users: 'users' };
/** Old routes that moved. */
const MOVED: Record<string, string> = { numbers: '#/content' };

const app = document.getElementById('admin')!;
let appliedHash = '';
let lastHash = location.hash;

function route() {
  const [path = '', query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [page = '', id = null, sub = ''] = path.split('/');
  return { page, id: id ? decodeURIComponent(id) : null, sub, query };
}

const go = (hash: string) => {
  location.hash = hash;
};

const MAP_DIRTY: DirtySource[] = [
  { page: 'maps/plaza', label: 'Bố cục Sảnh', dirty: () => placementLayoutDirty('plaza') },
  { page: 'maps/farm', label: 'Bố cục Farm', dirty: () => placementLayoutDirty('farm') },
  { page: 'maps/garden', label: 'Bố cục Garden', dirty: () => spotLayoutDirty('garden') },
  { page: 'maps/aquarium', label: 'Bố cục Aquarium', dirty: () => spotLayoutDirty('aquarium') },
  { page: 'maps/cloud', label: 'Bố cục Cloud', dirty: () => spotLayoutDirty('cloud') },
  { get page() { return adventureDirtyPage(); }, label: 'Bố cục Adventure', dirty: adventureLayoutDirty },
];
/** Every page that can hold unsaved work (plan step 7.1): one list for the header chip, "Lưu tất cả" and the leave warning. */
const DIRTY: DirtySource[] = [
  { page: 'pigs', label: 'Giống heo', dirty: () => state.dirty },
  { page: 'products', label: 'Cửa hàng', dirty: productsDirty },
  { page: 'breeding', label: 'Phối giống', dirty: breedingDirty },
  ...MAP_DIRTY,
  { page: 'users', label: 'Người chơi', dirty: userDirty },
  { page: 'content', label: 'Nội dung', dirty: contentDirty },
  { page: 'tuning', label: 'Cân bằng & tiến trình', dirty: tuningDirty },
  { page: 'adventure-editor', label: 'Map Editor', dirty: editorDirty },
];
const anyDirty = () => DIRTY.some((d) => d.dirty());

const dirtySlot = () => (dirtyChip(DIRTY) ? `<span class="badge status-warn" title="Bản nháp chưa lưu nằm ở các trang này">${esc(dirtyChip(DIRTY)!)}</span><button type="button" class="btn" data-save-all>💾 Lưu tất cả</button>` : '');
/** Editing does not redraw the shell: the chip follows the page's own dirty flags a moment after each edit. */
let chipTimer = 0;
const refreshChip = () => {
  window.clearTimeout(chipTimer);
  chipTimer = window.setTimeout(() => {
    const slot = app.querySelector('[data-dirty-slot]');
    const html = dirtySlot();
    if (slot && slot.innerHTML !== html) slot.innerHTML = html;
  }, 500);
};

function shell() {
  const { page } = route();
  const errors = state.issues.filter((i) => i.level === 'error').length;
  const dirtyOf: Record<string, () => boolean> = {
    pigs: () => state.dirty, products: productsDirty, breeding: breedingDirty, maps: () => MAP_DIRTY.some((d) => d.dirty()), users: userDirty, content: contentDirty, tuning: tuningDirty,
  };
  const prefs = navPrefs();
  const hash = location.hash.slice(2).split('?')[0];
  const onShortcut = ALL.some((n) => n[0].includes('/') && n[0] === hash);
  const mapPages = ['maps', 'adventure-world', 'adventure-editor'];
  const active = (p: string) => p === 'maps' ? mapPages.includes(page) : (p.includes('/') ? hash === p : page === p && !(p === 'content' && onShortcut));
  const item = ([p, icon, label]: NavItem) => `<a href="#/${p}" class="nav__item${active(p) ? ' is-active' : ''}" ${active(p) ? 'aria-current="page"' : ''} title="${esc(label)}">
      <span class="nav__icon">${icon}</span><span class="nav__label">${label}</span>
      ${p === 'validation' && errors ? `<span class="nav__count">${errors}</span>` : ''}${p === 'checks' && problemCount() ? `<span class="nav__count">${problemCount()}</span>` : ''}${dirtyOf[p]?.() ? '<span class="dot-warn" title="Có thay đổi chưa lưu"></span>' : ''}</a>`;
  const nav = NAV.map(([group, items]) => {
    const rows = items.map(item).join('');
    if (!group) return `<div class="nav__sec">${rows}</div>`;
    const folded = isFolded(group, prefs, items.some((n) => active(n[0])));
    return `<div class="nav__sec${folded ? ' is-folded' : ''}" data-group="${esc(group)}"><button type="button" class="nav__group" data-nav-group aria-expanded="${!folded}"><span class="nav__chev">▾</span><span class="nav__gtext">${esc(group)}</span></button><div class="nav__items">${rows}</div></div>`;
  }).join('');
  const tools = `<div class="nav__tools"><button type="button" class="nav__tool" data-quick-search title="Tìm nhanh (Ctrl+K)">🔍<span class="nav__label"> Tìm nhanh</span></button><button type="button" class="nav__tool" data-nav-all="fold" title="Thu tất cả nhóm">⮝</button><button type="button" class="nav__tool" data-nav-all="open" title="Mở tất cả nhóm">⮟</button><button type="button" class="nav__tool" data-nav-icons title="Thanh bên chỉ có biểu tượng">▤</button></div>`;
  const current = ALL.find((n) => n[0] === page) ?? (mapPages.includes(page) ? ALL[1]! : ALL[0]!);
  const species = SPECIES_PAGES.has(page);
  const msg = state.message
    ? `<div class="toast ${state.message.kind}"><pre>${esc(state.message.text)}</pre><button class="icon-btn" data-dismiss aria-label="Đóng">✕</button></div>`
    : '';
  app.innerHTML = `
    <div class="layout${prefs.icons ? ' nav-icons' : ''}" data-admin-view="${page === 'maps' ? 'maps' : page === '' ? 'overview' : 'standard'}">
      <aside class="sidebar">
        <a class="brand" href="#/"><span class="brand__logo" aria-hidden="true">✿</span><span><b>Sobi World</b><small>Quản trị game</small></span></a>
        ${tools}<nav class="nav">${nav}</nav>
        <p class="sidebar__foot"><span class="api-dot ${state.apiOnline ? 'is-on' : ''}"></span>${state.apiOnline ? 'Đang nối dữ liệu game' : 'Chỉ đọc — chạy npm run admin'}</p>
      </aside>
      <main class="main">
        <header class="header">
          <h1>${page === 'maps' ? 'Chỉnh bản đồ' : esc(current[2])}</h1>
          <div class="header__actions">
            <span data-dirty-slot>${dirtySlot()}</span>
            ${page !== 'guide' ? `<button type="button" class="help-link" data-guide="${current[3]}">❔ Hướng dẫn</button>` : ''}
            ${species && state.dirty ? '<span class="badge status-warn">● Chưa lưu</span><button class="btn" data-discard>↺ Huỷ thay đổi</button>' : ''}
            ${species ? `<button class="btn btn-primary" data-save ${!state.dirty || state.saving || !state.apiOnline || errors > 0 ? 'disabled' : ''}
              title="${errors ? 'Sửa hết lỗi trước khi lưu' : 'Ghi vào content/farm/species.json + manifest'}">
              ${state.saving ? 'Đang lưu…' : '💾 Lưu giống heo'}</button>` : ''}
          </div>
        </header>
        ${msg}
        <div class="content${WORLD_PAGES.has(page) ? ' wpage' : ''}"></div>
      </main>
    </div>
    <div class="drawer-host"></div>`;
  app.querySelector('[data-save]')?.addEventListener('click', () => void save());
  // The guide opens over the page (no navigation: the work on the page stays).
  app.querySelector<HTMLButtonElement>('[data-guide]')?.addEventListener('click', (e) => openGuide((e.currentTarget as HTMLButtonElement).dataset.guide!));
  app.querySelector('[data-discard]')?.addEventListener('click', discard);
  app.querySelector('[data-dismiss]')?.addEventListener('click', () => {
    state.message = null;
    render();
  });
}

/** "Lưu tất cả": the species draft saves in place; any other page is opened (or its save button pressed) one at a time. */
function saveAll() {
  const { page, id } = route();
  const activePage = page === 'maps' && id ? `${page}/${id}` : page;
  const step = nextSaveStep(DIRTY, activePage, state.dirty);
  if (!step) return;
  if (step.kind === 'species') void save();
  else if (step.kind === 'click') saveButton(app)?.click();
  else go(`#/${step.page}`);
}

/** Sidebar clicks change the nav in place (no page redraw): fold a group, fold / open all, icon-only mode, quick search. */
function wireNav() {
  const pages: SearchEntry[] = ALL.map(([p, icon, label]) => ({ label: `${icon} ${label}`, sub: 'Trang', href: `#/${p}`, kind: 'page' }));
  const openSearch = () => void openQuickSearch(pages);
  installShortcuts({ openSearch, root: app });
  app.addEventListener('click', (e) => {
    const t = e.target instanceof Element ? e.target : null;
    const fold = (g: string, on: boolean) => app.querySelectorAll<HTMLElement>('.nav__sec[data-group]').forEach((el) => {
      if (el.dataset.group !== g) return;
      el.classList.toggle('is-folded', on);
      el.querySelector('[data-nav-group]')?.setAttribute('aria-expanded', String(!on));
    });
    if (t?.closest('[data-save-all]')) return saveAll();
    if (t?.closest('[data-quick-search]')) return openSearch();
    const one = t?.closest<HTMLElement>('[data-nav-group]')?.parentElement?.dataset.group;
    if (one) {
      const prefs = navPrefs();
      const collapsed = t!.closest('.nav__sec')!.classList.contains('is-folded');
      const next = toggleGroup({ ...prefs, collapsed: [...prefs.collapsed.filter((g) => g !== one), ...(collapsed ? [one] : [])] }, one);
      writePrefs(next);
      return fold(one, next.collapsed.includes(one));
    }
    const all = t?.closest<HTMLElement>('[data-nav-all]')?.dataset.navAll;
    if (all) {
      writePrefs(setAll(navPrefs(), NAV_GROUPS, all === 'fold'));
      for (const g of NAV_GROUPS) fold(g, all === 'fold');
      return;
    }
    if (t?.closest('[data-nav-icons]')) {
      const prefs = navPrefs();
      const next = { ...prefs, icons: !prefs.icons };
      writePrefs(next);
      app.querySelector('.layout')?.classList.toggle('nav-icons', next.icons);
    }
  });
}

function render() {
  const { page, id, sub, query } = route();
  if (MOVED[page]) return void location.replace(MOVED[page]);
  if (page === 'layout') return void location.replace(`#/maps/${id === 'plaza' ? 'plaza' : 'farm'}`);
  if (page === 'area-layout') return void location.replace(`#/maps/${id === 'aquarium' || id === 'garden' ? id : 'cloud'}`);
  if (page === 'maps' && !LAYOUT_AREAS.some(([key]) => key === id)) return void location.replace('#/maps/farm');
  const scroll = document.scrollingElement?.scrollTop ?? 0;
  // The page is rebuilt: hold its height meanwhile so the browser does not clamp the scroll to the top.
  // The same page redrawn only grows its box (a shorter table must not pull the scroll up); another page starts fresh.
  const samePage = location.hash === lastHash;
  app.style.minHeight = `${Math.max(samePage ? parseFloat(app.style.minHeight) || 0 : 0, app.offsetHeight)}px`;
  shell();
  const content = app.querySelector<HTMLElement>('.content')!;
  const open = (pigId: string | null) => go(`#/pigs/${pigId ? encodeURIComponent(pigId) : 'new'}`);
  const showMaps = () => {
    const tabs = LAYOUT_AREAS.map(([key, label]) =>
      `<a class="workshop-tab" href="#/maps/${key}" ${key === id ? 'aria-current="page"' : ''}>${label}</a>`).join('');
    content.innerHTML = `<nav class="workshop-tabs" aria-label="Khu bản đồ">${tabs}</nav><div data-map-workspace></div>`;
    const workspace = content.querySelector<HTMLElement>('[data-map-workspace]')!;
    if (id === 'farm' || id === 'plaza') {
      const redraw = () => { if (workspace.isConnected) renderLayout(workspace, redraw, id); };
      return redraw();
    }
    if (id === 'garden' || id === 'aquarium' || id === 'cloud') return renderSpotLayout(workspace, id, /^[1-9]$/.test(sub) ? Number(sub) - 1 : undefined);
    renderAdventureLayout(workspace, sub);
  };
  const pages: Record<string, () => void> = {
    pigs: () => renderPigList(content, open),
    validation: () => renderValidation(content, (pigId) => open(pigId)),
    assets: () => renderAssets(content),
    library: () => renderLibrary(content),
    daynight: () => renderDayNight(content, state.apiOnline),
    seasons: () => renderSeasons(content, render),
    content: () => renderContent(content, id, state.apiOnline, render),
    users: () => (id ? renderUserDetail(content, id, render) : renderUsers(content, render)),
    products: () => renderProducts(content, render),
    breeding: () => renderBreeding(content, render),
    adventure: () => renderAdventure(content),
    'adventure-world': () => renderMapManage(content),
    'adventure-network': () => renderMapNetwork(content),
    'adventure-editor': () => renderMapEditor(content, id),
    'adventure-assets': () => renderMapAssets(content),
    'adventure-maps': () => renderAdventureMaps(content, id),
    'combat-db': () => renderCombatDb(content, id),
    'adventure-review': () => void import('./adventureReview/review').then(({ review }) => { if (content.isConnected) void review(content); }),
    'battle-lab': () => renderBattleLab(content),
    'diorama-lab': () => renderDioramaLab(content),
    'rig-lab': () => renderRigLab(content),
    'fish-swim-lab': () => void renderFishSwimLab(content, id),
    'plant-lab': () => renderPlantLab(content),
    'plot-lab': () => renderPlotLab(content),
    maps: showMaps,
    balance: () => renderBalance(content, render),
    tuning: () => void renderTuning(content, id, sub),
    checks: () => renderChecks(content, render),
    desktop: () => renderDesktop(content),
    guide: () => renderGuide(content, id),
  };
  if (query && !id && LIST_OF[page] && location.hash !== appliedHash) applyQueryString(LIST_OF[page], query);
  appliedHash = location.hash;
  (pages[page] ?? (() => renderOverview(content, render, dirtyChip(DIRTY))))();
  // Same page redrawn (an edit): keep the scroll; another page starts at the top.
  if (location.hash === lastHash && page !== 'guide') document.scrollingElement?.scrollTo({ top: scroll });
  else window.scrollTo({ top: 0 });
  lastHash = location.hash;
  requestAnimationFrame(() => {
    if (location.hash === lastHash && page !== 'guide') document.scrollingElement?.scrollTo({ top: scroll });
    if (!samePage) app.style.minHeight = '';
  });
  if (page === 'pigs' && id) {
    const art = new URLSearchParams(query).get('art') ?? undefined;
    renderEditor(app.querySelector<HTMLElement>('.drawer-host')!, id === 'new' ? null : id, () => go('#/pigs'), art);
  }
}

installRedrawGuard(app); // every page's own `innerHTML = …` redraw keeps scroll and focus (step 2)
wireNav();
app.addEventListener('input', refreshChip);
app.addEventListener('change', refreshChip);
app.addEventListener('click', refreshChip);
app.addEventListener('pointerup', refreshChip);
app.addEventListener('keyup', refreshChip);
window.addEventListener('hashchange', render);
window.addEventListener('beforeunload', (e) => {
  if (anyDirty()) e.preventDefault();
});
onChange(render);
watchRichSelects();
app.innerHTML = '<p class="loading">Đang tải dữ liệu Sobi World… 🌍</p>';
load().then(() => preloadChecks(render)).catch((e: unknown) => {
  app.innerHTML = `<p class="empty">Không tải được manifest: ${esc((e as Error).message)}</p>`;
});
