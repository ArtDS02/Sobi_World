// The Garden's DOM layer (spec §10): the shared Area HUD over the field (decision 031) — pills, the zone switcher,
// square buttons, and the bottom tray with the seed palette and the bulk actions. It reads the world
// through the store and acts through the Garden's actions; the canvas (GardenScene) only reports clicks to `pick`.
// Mounted by the app into the shell's overlay; the dialogs are gardenDialogs.ts.
import { AREA_HUD_ART, DOCK_OPEN_ART } from '../../../core/config/assetIds';
import { areaDock, hudLevel, hudNav, hudPill, hudPills } from '../../../ui/components/areaHud';
import { createDockToggle } from '../../../ui/components/dockToggle';
import type { ControlInput } from '../../../ui/world/controlInput';
import { gardenDockAlert } from './gardenDockAlert';
import type { PanelId } from '../../../ui/components/popup';
import { createSideMenu } from '../../../ui/components/sideMenu';
import { sideMenuItems, upgradeReason } from '../../../ui/world/sideMenuVm';
import { GARDEN_LAYOUT } from '../../../core/config/areaLayout';
import { el, patch } from '../../../ui/dom';
import type { GameStore } from '../../../core/world/gameStore';
import type { WorldSave } from '../../../core/save/world';
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { GARDEN_DOCK_ART } from '../logic/art';
import { fertilizePlots, harvestPlots, plantCrops, waterPlots } from '../logic/actions/plants';
import { gardenZoneLevel, nextExpansion, ownedZones, sceneState, type SceneState } from '../logic/derived';
import { hasGarden, gardenOf } from '../logic/save/lens';
import { localOffsetMs } from '../../../ui/localDay';
import type { GardenPick } from '../scene/GardenScene';
import { createGardenDialogs } from './gardenDialogs';
import { onViewedZone, setViewedZone, viewedZone } from '../viewedZone';
import { bulkVm, hudVm, paletteVm, type GardenRun } from './gardenVm';
import { GARDEN_HYBRIDS, GARDEN_TIERS, PLOTS_PER_ZONE } from '../logic/config/content';

/** The parents of the first recipe that gives `cropId`. */
const firstRecipe = (cropId: string): [string | null, string | null] => {
  const r = GARDEN_HYBRIDS.recipes.find((x) => x.result === cropId);
  return r ? [r.parents[0], r.parents[1]] : [null, null];
};
import { emptyIn, unfertilizedIn, zoneVm } from './gardenZoneVm';

export interface GardenUiDeps {
  world: Pick<GameStore, 'getSnapshot' | 'subscribe' | 'dispatch'>;
  now: () => number;
  /** The shell's overlay over the world (appended to `.app__world`). */
  host: HTMLElement;
  leave: () => void;
  openPanel: (panel: PanelId) => void;
  /** The world action that forges a plot skin (decision 056). */
  forgeSkin: (skinId: string, pay: 'coins' | 'gems') => GardenRun;
  /** The key layer: the "dock" control folds and unfolds the tray (absent in DOM tests). */
  input?: Pick<ControlInput, 'onPress'>;
  /** A panel or dialog sits on top of the world, so the dock key is left alone. */
  modalOpen?: () => boolean;
}

export interface GardenUi {
  /** Shown while the player is in the Garden. */
  setActive(active: boolean): void;
  /** What the canvas needs to draw, null while the Garden is closed. */
  sceneState(): SceneState | null;
  /** A click on the canvas. */
  pick(pick: GardenPick): void;
  isModalOpen(): boolean;
  dispose(): void;
}

export function createGardenUi(d: GardenUiDeps): GardenUi {
  const hud = el('div', { class: 'garden-ui__hud a-hud' });
  const bottom = el('div', { class: 'garden-ui__bottom a-hud__bottom' });
  const dialogHost = el('div', { class: 'app__dialogs' });
  d.host.classList.add('garden-ui');
  // The right-hand menu (decision 057, B1) has its own host: the HUD redraws every second, the menu only when it changes.
  const side = el('div', { class: 'garden-ui__side' });
  d.host.append(hud, bottom, side, dialogHost);
  const menu = createSideMenu(side);
  // The dock folds away (ui-update-01): its toggle owns the bottom host; every visit starts closed.
  const dockToggle = createDockToggle(bottom);
  let active = false;
  let selected = 'crop_wheat';
  let sceneCache: { world: WorldSave; now: number; state: SceneState } | null = null;
  /** Owned zones at the last refresh: a newly opened zone is shown at once. */
  let zonesSeen = 0;

  const world = (): WorldSave | null => {
    const s = d.world.getSnapshot();
    return s.status === 'ready' && s.save && hasGarden(s.save) ? s.save : null;
  };
  const dispatch = (run: GardenRun) => void d.world.dispatch(run);
  const dialogs = createGardenDialogs({ host: dialogHost, world, now: d.now, dispatch, dispatchResult: (run) => d.world.dispatch(run), refresh: () => refresh(), forgeSkin: d.forgeSkin });

  const runs = {
    water: (w: WorldSave, c: Parameters<GardenRun>[1]) => waterPlots(w, {}, c),
    harvest: (w: WorldSave, c: Parameters<GardenRun>[1]) => harvestPlots(w, {}, c),
    plantAll: (w: WorldSave, c: Parameters<GardenRun>[1]) => plantCrops(w, { cropId: selected, plots: emptyIn(w, zone()) }, c),
    fertilizeAll: (w: WorldSave, c: Parameters<GardenRun>[1]) => fertilizePlots(w, { plots: unfertilizedIn(w, zone()) }, c),
  };
  const zone = () => Math.max(0, viewedZone());

  /** Keeps the zone on screen valid: first look and a newly opened zone go to the highest owned one. */
  function settleZone(w: WorldSave) {
    const owned = ownedZones(gardenOf(w));
    const viewable = zoneVm(w, 0).viewable;
    if (viewedZone() < 0 || viewedZone() >= viewable || (zonesSeen > 0 && owned > zonesSeen)) setViewedZone(owned - 1);
    zonesSeen = owned;
  }

  function renderZones(w: WorldSave): HTMLElement {
    const z = zone();
    const v = zoneVm(w, z);
    const arrow = (dir: -1 | 1) =>
      el('button', {
        class: `garden-ui__zone-arrow garden-ui__zone-arrow--${dir < 0 ? 'prev' : 'next'}`,
        text: dir < 0 ? '‹' : '›',
        attrs: { type: 'button', 'aria-label': dir < 0 ? vi.garden.zonePrev : vi.garden.zoneNext, ...(z + dir < 0 || z + dir >= v.viewable ? { disabled: '' } : {}) },
        on: { click: () => setViewedZone(z + dir) },
      });
    return el(
      'div',
      { class: `garden-ui__zones${v.locked ? ' is-locked' : ''}`, attrs: { title: v.locked ?? v.title } },
      arrow(-1),
      el('span', { class: 'garden-ui__zone-title', text: v.title }),
      arrow(1),
    );
  }

  function renderHud(w: WorldSave): HTMLElement {
    const v = hudVm(w);
    return el(
      'div',
      { class: 'garden-ui__inner' },
      hudPills(hudPill(AREA_HUD_ART.coin, v.coins, vi.garden.coins), hudLevel(v)),
      renderZones(w),
      hudNav(vi.garden.title, [
        { icon: AREA_HUD_ART.plaza, label: vi.garden.plaza, onClick: d.leave },
        { icon: AREA_HUD_ART.menu, label: vi.garden.menu, onClick: () => d.openPanel('menu') },
      ]),
    );
  }

  /** One row (decision 031): the seeds, then care, harvest & sow, and opening more ground last and quieter. */
  function renderBottom(w: WorldSave): HTMLElement {
    const bulk = bulkVm(w, d.now(), selected, zone(), runs);
    const seeds = paletteVm(w, selected);
    const chosen = seeds.find((s) => s.selected);
    return areaDock({
      prefix: 'garden-ui',
      toggle: { control: dockToggle, vm: { art: DOCK_OPEN_ART.garden, label: vi.dock.open, alert: gardenDockAlert(bulk) } },
      seeds: seeds.map((s) => ({ id: s.cropId, name: s.name, art: s.art, price: s.price, owned: s.owned, title: s.locked ? `${s.name} · ${vi.lab.lockedSeed}` : `${s.name} · ${s.growsIn}`, selected: s.selected, ...(s.locked ? { locked: vi.lab.lockedSeed } : {}) })),
      onPick: (id) => {
        // A locked hybrid opens the lab on its first recipe instead (decision 035).
        if (seeds.find((s) => s.cropId === id)?.locked) return dialogs.openLab(firstRecipe(id));
        selected = id;
        refresh();
      },
      strings: { palette: vi.garden.palette, owned: (count) => t(vi.areaHud.owned, { count }), coins: vi.garden.coins },
      groups: [
        {
          label: vi.areaHud.groupCare,
          actions: [
            { ...bulk.water, art: GARDEN_DOCK_ART.water, onClick: () => dispatch(runs.water) },
            { ...bulk.fertilizeAll, art: GARDEN_DOCK_ART.fertilize, onClick: () => dispatch(runs.fertilizeAll) },
          ],
        },
        {
          label: vi.areaHud.groupHarvest,
          actions: [
            { ...bulk.harvest, art: GARDEN_DOCK_ART.harvest, tone: 'main', onClick: () => dispatch(runs.harvest) },
            { ...bulk.plantAll, label: vi.garden.plantAll, art: chosen?.art ?? GARDEN_DOCK_ART.harvest, tone: 'main', onClick: () => dispatch(runs.plantAll) },
          ],
        },
        { label: vi.lab.group, actions: [{ label: vi.lab.open, reason: null, art: GARDEN_DOCK_ART.lab, tone: 'main', onClick: () => dialogs.openLab() }] },
      ],
    });
  }

  /** Expand, upgrade, forge, shop, bag: moved here from the dock, the top buttons and the stall on the lawn (decision 057, B1). */
  function renderMenu(w: WorldSave) {
    const g = gardenOf(w);
    const z = zone();
    menu.render(
      sideMenuItems('garden', {
        expand: { reason: nextExpansion(g) ? null : vi.garden.expandMax, onClick: () => dialogs.openExpand(), icon: GARDEN_DOCK_ART.expand },
        upgrade: { reason: upgradeReason({ plotsOwned: g.plots.length, plotsPerGroup: PLOTS_PER_ZONE, group: z, atTop: gardenZoneLevel(g, z) >= GARDEN_TIERS.ids.length }), onClick: () => dialogs.openRank(z) },
        forge: { reason: null, onClick: () => dialogs.openForge(z) },
        shop: { reason: null, onClick: () => dialogs.openShop() },
        bag: { reason: null, onClick: () => d.openPanel('inventory') },
      }),
      GARDEN_LAYOUT.sideMenu,
    );
  }

  function refresh() {
    const w = world();
    sceneCache = null;
    if (!w) {
      patch(hud, null);
      dockToggle.render(null, { art: DOCK_OPEN_ART.garden, label: vi.dock.open, alert: false });
      menu.render(null);
      return;
    }
    renderMenu(w);
    settleZone(w);
    patch(hud, renderHud(w));
    renderBottom(w);
    dialogs.follow(w);
  }
  const off = d.world.subscribe(refresh);
  const offKey = d.input?.onPress('dock', () => active && !dialogs.isOpen() && !d.modalOpen?.() && dockToggle.toggle());
  const offZone = onViewedZone(() => refresh());
  refresh();

  function pick(p: GardenPick) {
    const w = world();
    if (!w || !active) return;
    if (p.kind === 'locked') return dialogs.openExpand();
    if (p.kind === 'building') return p.building === 'sprinkler' ? dialogs.openSprinkler() : dialogs.openWorkshop(p.building);
    if (p.kind !== 'plot') return;
    const plot = gardenOf(w).plots[p.index];
    if (!plot) return;
    if (plot.cropId === null) dispatch((s, c) => plantCrops(s, { cropId: selected, plots: [p.index] }, c));
    else if (plot.ripeAt !== null) dispatch((s, c) => harvestPlots(s, { plots: [p.index] }, c));
    else dialogs.openPlot(p.index);
  }

  return {
    setActive(next) {
      active = next;
      d.host.classList.toggle('is-active', next);
      if (!next) dialogs.close();
      if (!next) menu.close();
      if (!next) dockToggle.set(false, true);
      refresh();
    },
    sceneState() {
      const w = world();
      if (!w) return null;
      const now = d.now();
      if (!sceneCache || sceneCache.world !== w || now - sceneCache.now > 1000) sceneCache = { world: w, now, state: sceneState(gardenOf(w), now, localOffsetMs(now), w.cosmetics.plotSkins) };
      return sceneCache.state;
    },
    pick,
    isModalOpen: () => dialogs.isOpen(),
    dispose: () => {
      off();
      offKey?.();
      offZone();
      menu.dispose();
      dockToggle.dispose();
      dialogs.close();
    },
  };
}
