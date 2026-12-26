// The Aquarium's DOM layer (spec V2 §10; the owner's mock-up, decision 030): violet pills and square buttons over
// the scene, and a white bar with the tank's line and a card per action. It reads the world through the
// store and acts through the Aquarium's actions; the canvas (AquariumScene) only reports clicks to `pick`. Mounted by
// the app into the shell's overlay; the dialogs are aquariumDialogs.ts.
import type { PanelId } from '../../../ui/components/popup';
import { createSideMenu } from '../../../ui/components/sideMenu';
import { sideMenuItems } from '../../../ui/world/sideMenuVm';
import { AQUARIUM_LAYOUT } from '../../../core/config/areaLayout';
import { AREA_HUD_ART, DOCK_OPEN_ART, itemArtId } from '../../../core/config/assetIds';
import { createDockToggle } from '../../../ui/components/dockToggle';
import type { ControlInput } from '../../../ui/world/controlInput';
import { aquariumDockAlert } from './aquariumDockAlert';
import { FISH, tankCapacity } from '../logic/config/content';
import type { AquariumEvent } from '../logic/events';
import { areaDock, hudLevel, hudNav, hudPill, hudPills } from '../../../ui/components/areaHud';
import { art } from '../../../ui/components/icon';
import { el, patch } from '../../../ui/dom';
import { localOffsetMs } from '../../../ui/localDay';
import type { GameStore } from '../../../core/world/gameStore';
import type { WorldSave } from '../../../core/save/world';
import { vi } from '../../../i18n/vi';
import { cleanTank, treatAllFish } from '../logic/actions/care';
import { collectScales } from '../logic/actions/trade';
import { weatherNow } from '../../../systems/weather/live';
import { sceneState, type SceneState } from '../logic/derived';
import { aquariumOf, hasAquarium } from '../logic/save/lens';
import type { AquariumPick } from '../scene/AquariumScene';
import { BAR_ART, HUD_ART } from '../logic/art';
import { createAquariumDialogs } from './aquariumDialogs';
import { barVm, feedAllRun, hudVm, tankCount, type AquariumRun } from './aquariumVm';

export interface AquariumUiDeps {
  world: Pick<GameStore, 'getSnapshot' | 'subscribe' | 'dispatch'>;
  now: () => number;
  /** The shell's overlay over the world (appended to `.app__world`). */
  host: HTMLElement;
  leave: () => void;
  openPanel: (panel: PanelId) => void;
  /** Frame callback for the rod's marker (absent in DOM tests). */
  frame?: (fn: () => void) => () => void;
  /** The key layer: the "dock" control folds and unfolds the bar (absent in DOM tests). */
  input?: Pick<ControlInput, 'onPress'>;
  /** A panel or dialog sits on top of the world, so the dock key is left alone. */
  modalOpen?: () => boolean;
}

export interface AquariumUi {
  /** Shown while the player is in the Aquarium. */
  setActive(active: boolean): void;
  /** What the canvas needs to draw, null while the Aquarium is closed. */
  sceneState(): SceneState | null;
  /** A click on the canvas. */
  pick(pick: AquariumPick): void;
  isModalOpen(): boolean;
  /** Art of what the rod brought up since the last call (the scene shows each one leaping into the bag). */
  takeCatches(): string[];
  dispose(): void;
}

export function createAquariumUi(d: AquariumUiDeps): AquariumUi {
  const hud = el('div', { class: 'aquarium-ui__hud a-hud' });
  const bottom = el('div', { class: 'aquarium-ui__bottom a-hud__bottom' });
  const dialogHost = el('div', { class: 'app__dialogs' });
  d.host.classList.add('aquarium-ui');
  // The right-hand menu (decision 057, B1): the tank upgrade (more room for fish), the shop and the bag.
  const side = el('div', { class: 'aquarium-ui__side' });
  d.host.append(hud, bottom, side, dialogHost);
  const menu = createSideMenu(side);
  // The dock folds away (ui-update-01): its toggle owns the bottom host; every visit starts closed.
  const dockToggle = createDockToggle(bottom);
  let active = false;
  let sceneCache: { world: WorldSave; now: number; state: SceneState } | null = null;

  const world = (): WorldSave | null => {
    const s = d.world.getSnapshot();
    return s.status === 'ready' && s.save && hasAquarium(s.save) ? s.save : null;
  };
  let catches: string[] = [];
  const dispatch = async (run: AquariumRun) => {
    const r = await d.world.dispatch(run);
    for (const e of r.ok ? (r.events ?? []) : []) {
      if (e.type !== 'AQUARIUM_CAST') continue;
      const cast = e as Extract<AquariumEvent, { type: 'AQUARIUM_CAST' }>;
      if (cast.itemId) catches.push(cast.speciesId ? (FISH[cast.speciesId]?.art ?? itemArtId(cast.itemId)) : itemArtId(cast.itemId));
    }
    return r;
  };
  const dialogs = createAquariumDialogs({ host: dialogHost, world, now: d.now, dispatch, ...(d.frame ? { frame: d.frame } : {}) });

  function renderHud(w: WorldSave): HTMLElement {
    const v = hudVm(w);
    return el(
      'div',
      { class: 'aquarium-ui__inner' },
      hudPills(hudPill(AREA_HUD_ART.coin, v.coins, vi.aquarium.coins), hudPill(HUD_ART.water, v.waterText, vi.aquarium.hud.waterLabel), hudLevel(v)),
      // The place's name (one per tank level) at the top centre, where the Garden shows its zone; it opens the tank card.
      el('button', { class: 'aquarium-ui__place', attrs: { type: 'button', title: vi.aquarium.tankTitle }, on: { click: () => dialogs.openTank() } }, el('small', { text: v.placeLevel }), el('b', { text: v.placeName })),
      hudNav(vi.aquarium.title, [
        { icon: HUD_ART.plaza, label: vi.aquarium.plaza, onClick: d.leave },
        { icon: HUD_ART.menu, label: vi.aquarium.menu, onClick: () => d.openPanel('menu') },
      ]),
    );
  }

  /** The tank's line, then the care cards and the tank's own (decision 030, grouped by decision 031). */
  function renderBottom(w: WorldSave): HTMLElement {
    const bar = barVm(w, d.now(), localOffsetMs(d.now()));
    const v = hudVm(w);
    const status = el(
      'div',
      { class: 'aquarium-ui__status', attrs: { title: vi.aquarium.hud.waterLabel } },
      el('span', { class: 'aquarium-ui__status-icon' }, art(HUD_ART.water, 'c-icon')),
      el(
        'span',
        { class: 'aquarium-ui__status-body' },
        el('span', { class: 'aquarium-ui__status-row' }, el('b', { text: v.fishCount }), v.eggs ? el('small', { text: v.eggs }) : null, el('small', { text: v.waterText })),
        el('span', { class: 'c-bar aquarium-ui__water', attrs: { role: 'progressbar', 'aria-valuenow': String(v.water), 'aria-label': vi.aquarium.hud.waterLabel } }, el('span', { class: 'c-bar__fill', attrs: { style: `width: ${v.water}%` } })),
      ),
    );
    const a = aquariumOf(w);
    return areaDock({
      prefix: 'aquarium-ui',
      toggle: { control: dockToggle, vm: { art: DOCK_OPEN_ART.aquarium, label: vi.dock.open, alert: aquariumDockAlert({ fish: a.fish, water: a.tank.water, scales: a.tank.scales }), badge: tankCount(a.fish.length, tankCapacity(a.tank.level)) } },
      lead: status,
      groups: [
        {
          label: vi.areaHud.groupCare,
          actions: [
            { ...bar.fish, art: BAR_ART.fish, tone: 'main', onClick: () => dialogs.openFishing() },
            { ...bar.feedAll, art: BAR_ART.feedAll, onClick: () => void dispatch(feedAllRun(w)) },
            { ...bar.water, art: BAR_ART.water, onClick: () => void dispatch((s, c) => cleanTank(s, {}, c)) },
            ...(bar.treatAll ? [{ ...bar.treatAll, art: BAR_ART.treatAll, onClick: () => void dispatch((s, c) => treatAllFish(s, {}, c)) }] : []),
            { ...bar.scales, art: BAR_ART.scales, onClick: () => void dispatch((s, c) => collectScales(s, {}, c)) },
          ],
        },
        {
          label: vi.areaHud.groupTank,
          actions: [
            { ...bar.bag, art: BAR_ART.bag, onClick: () => dialogs.openBag() },
            { ...bar.breed, art: BAR_ART.breed, onClick: () => dialogs.openBreed() },
          ],
        },
      ],
    });
  }

  function refresh() {
    const w = world();
    sceneCache = null;
    if (!w) {
      patch(hud, null);
      dockToggle.render(null, { art: DOCK_OPEN_ART.aquarium, label: vi.dock.open, alert: false });
      return;
    }
    patch(hud, renderHud(w));
    renderBottom(w);
    menu.render(
      sideMenuItems('aquarium', {
        expand: { reason: null, onClick: () => dialogs.openTank(), icon: BAR_ART.tank },
        shop: { reason: null, onClick: () => dialogs.openShop() },
        bag: { reason: null, onClick: () => d.openPanel('inventory') },
      }),
      AQUARIUM_LAYOUT.sideMenu,
    );
    dialogs.follow(w);
  }
  const off = d.world.subscribe(refresh);
  const offKey = d.input?.onPress('dock', () => active && !dialogs.isOpen() && !d.modalOpen?.() && dockToggle.toggle());
  refresh();

  function pick(p: AquariumPick) {
    const w = world();
    if (!w || !active) return;
    if (p.kind === 'fish') return dialogs.openFish(p.id);
    if (p.kind === 'dock') return dialogs.openFishing();
    if (p.kind === 'shop') return dialogs.openShop();
    if (p.kind === 'scales') return void dispatch((s, c) => collectScales(s, {}, c));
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
      if (!sceneCache || sceneCache.world !== w || now - sceneCache.now > 1000) {
        sceneCache = { world: w, now, state: sceneState(aquariumOf(w), now, localOffsetMs(now), weatherNow(w, now, localOffsetMs(now))) };
      }
      return sceneCache.state;
    },
    pick,
    isModalOpen: () => dialogs.isOpen(),
    takeCatches: () => {
      const out = catches;
      catches = [];
      return out;
    },
    dispose: () => {
      off();
      offKey?.();
      menu.dispose();
      dockToggle.dispose();
      dialogs.close();
    },
  };
}
