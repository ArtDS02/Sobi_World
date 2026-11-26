// The Garden's dialogs (plot, workshop, sprinkler, more plots): each body is rebuilt from the world while the dialog
// is open, so its numbers (time left, what the bag holds) stay true without being closed and reopened.
import { openDialog, useCozyFrame } from '../../../ui/components/dialog';
import { art } from '../../../ui/components/icon';
import { coinCost, costList, progressBar, upgradeCard } from '../../../ui/components/popupParts';
import { openRhythmDialog } from '../../../ui/components/rhythmDialog';
import { CONTENT } from '../../../core/config/content';
import { dressShopDialog, guardBuy, shopGrid } from '../../../ui/components/shopGrid';
import { el, patch } from '../../../ui/dom';
import type { UiIcon } from '../../../core/config/assetIds';
import type { WorldSave } from '../../../core/save/world';
import { formatInt, t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { applyZoneSkin, setZoneSkinAuto, buildWorkshop, buyPlots, collectCraft, startCraft, upgradeSprinkler, upgradeZone } from '../logic/actions/buildings';
import { tierUpgradeBody } from '../../../ui/components/tierUpgradeDialog';
import { gardenForgeBody } from './gardenForge';
import { fertilizePlots, harvestPlots, waterPlots } from '../logic/actions/plants';
import { buyShopItem } from '../logic/actions/shop';
import { GB, type BuildingId } from '../logic/config/content';
import { nextExpansion } from '../logic/derived';
import { gardenOf } from '../logic/save/lens';
import { expandVm, plotCardVm, sprinklerVm, workshopVm, type ButtonVm, type GardenRun, type RecipeVm } from './gardenVm';
import { gardenShopVm } from './gardenShopVm';
import { zoneRankVm } from './gardenRankVm';
import { createLabController } from '../../../ui/components/labView';
import { crossCrops } from '../logic/actions/lab';
import { gardenLabInput, gardenReveal } from './gardenLabVm';

/** A button that always says why it is off. */
export function actionButton(vm: ButtonVm, onClick: () => void, variant = ''): HTMLElement {
  const off = vm.reason !== null;
  return el(
    'span',
    { class: 'c-action' },
    el('button', {
      class: `c-button ${variant}`.trim(),
      text: vm.label,
      attrs: { type: 'button', ...(off ? { disabled: '', 'aria-disabled': 'true' } : {}) },
      on: { click: () => !off && onClick() },
    }),
    off ? el('span', { class: 'c-action__reason', text: vm.reason ?? '' }) : null,
  );
}

export interface GardenDialogsDeps {
  /** Where dialogs open (one at a time). */
  host: HTMLElement;
  world: () => WorldSave | null;
  now: () => number;
  dispatch: (run: GardenRun) => void;
  /** Runs an action and hands back its result (the lab reads what a try gave). */
  dispatchResult: (run: GardenRun) => Promise<ReturnType<GardenRun>>;
  /** Re-draws the whole UI (a choice inside a dialog changed). */
  refresh: () => void;
  /** The world action that forges a plot skin (decision 056); it lives in the world, not in the Garden. */
  forgeSkin: (skinId: string, pay: 'coins' | 'gems') => GardenRun;
}

export function createGardenDialogs(d: GardenDialogsDeps) {
  /** The open dialog's body renderer; re-run on every world change. */
  let live: { body: HTMLElement; render: (w: WorldSave) => HTMLElement | null } | null = null;

  function openLive(title: string, render: (w: WorldSave, close: () => void) => HTMLElement | null, dress?: (body: HTMLElement) => void, iconName?: UiIcon) {
    const w = d.world();
    if (!w) return;
    const handle = openDialog(d.host, title, vi.garden.close, iconName);
    dress?.(handle.body);
    const draw = (now: WorldSave) => render(now, handle.close);
    live = { body: handle.body, render: draw };
    patch(handle.body, draw(w));
  }

  const run = (action: GardenRun) => d.dispatch(action);

  /** The Garden's shop (decision 029). */
  function openShop() {
    const buy = guardBuy((itemId, count) => run((s, c) => buyShopItem(s, { itemId, count }, c)));
    openLive(
      vi.garden.shopTitle,
      (w) => shopGrid(vi.garden.shopIntro, gardenShopVm(w, d.now()), buy, { label: vi.areaHud.balance, value: formatInt(w.wallet.coins) }),
      (body) => dressShopDialog(body, 'garden'),
      'shop',
    );
  }

  function openExpand() {
    const now = d.world();
    const first = now ? nextExpansion(gardenOf(now)) : null;
    openLive(first?.zone != null ? vi.garden.expandZoneTitle : vi.garden.expandTitle, (w, close) => {
      const next = nextExpansion(gardenOf(w));
      if (!next) return el('p', { text: vi.garden.expandMax });
      const vm: ButtonVm = { label: t(vi.garden.buy, { gold: formatInt(next.price) }), reason: expandVm(w, next).reason };
      const count = next.plots - gardenOf(w).plots.length;
      const body =
        next.zone !== null
          ? t(vi.garden.expandZoneBody, { name: vi.garden.zoneNames[next.zone] ?? '', n: next.zone + 1, count, plots: next.plots })
          : t(vi.garden.expandBody, { count, plots: next.plots });
      return el(
        'div',
        { class: 'garden-dialog' },
        el('p', { class: 'c-note', text: body }),
        costList([coinCost(w.wallet.coins, next.price)]),
        actionButton(vm, () => {
          run((s, c) => buyPlots(s, c));
          close();
        }),
      );
    }, (dialogBody) => useCozyFrame(dialogBody, { closeOnly: true }), 'map');
  }

  function openSprinkler() {
    openLive(vi.garden.sprinklerTitle, (w) => {
      const vm = sprinklerVm(w);
      return el(
        'div',
        { class: 'garden-dialog' },
        el('p', { class: 'c-note', text: vm.text }),
        vm.next ? upgradeCard(vm.next.info, actionButton(vm.next, () => run((s, c) => upgradeSprinkler(s, c)))) : el('p', { class: 'c-dialog__hint', text: vi.garden.sprinklerMax }),
      );
    }, (body) => useCozyFrame(body, { closeOnly: true, picture: 'bld_sprinkler' }));
  }

  /** The rank upgrade of garden zone `group` (decision 056): before / after, the cost as have / need, and why the button is off. */
  function openRank(group: number) {
    openLive(vi.plotTier.upgradeTitle, (w, close) => tierUpgradeBody(zoneRankVm(w, group), () => (run((s, c) => upgradeZone(s, { group }, c)), close())), (body) => useCozyFrame(body, { closeOnly: true, size: 'm', picture: 'ui_btn_tier_up' })); // closes so the upgrade effect is seen (decision 057, B6)
  }

  /** The plot skin forge (decision 056): forge for coins or Gems, then dress the garden zone `group` on screen. */
  function openForge(group: number) {
    const buy = guardBuy((skinId, count) => run(d.forgeSkin(skinId, count === 2 ? 'gems' : 'coins')));
    const apply = (skinId: string | null) => run((s, c) => applyZoneSkin(s, { group, skinId }, c));
    openLive(vi.plotSkin.title, (w) => gardenForgeBody(w, group, d.now(), d.forgeSkin, buy, apply, (mode) => run((s, c) => setZoneSkinAuto(s, { group, mode }, c))), (body) => dressShopDialog(body, 'garden'), 'shop');
  }

  function openPlot(index: number) {
    const only = { plots: [index] };
    openLive(t(vi.garden.plotTitle, { n: index + 1 }), (w, close) => {
      const card = plotCardVm(w, index, d.now(), {
        water: (s, c) => waterPlots(s, only, c),
        fertilize: (s, c) => fertilizePlots(s, only, c),
        harvest: (s, c) => harvestPlots(s, only, c),
      });
      if (!card || card.stage === 'empty') return null;
      return el(
        'div',
        { class: 'garden-dialog' },
        card.art ? art(card.art, 'c-plot__art') : null,
        el('p', { class: 'c-dialog__ask', text: `${card.cropName ?? ''} · ${card.stageText}` }),
        el('p', { class: 'c-dialog__hint', text: card.rankLine }),
        card.percent === null ? null : progressBar(card.percent, card.lines[0] ?? ''),
        el('ul', { class: 'c-facts' }, ...card.lines.slice(card.percent === null ? 0 : 1).map((line) => el('li', { text: line }))),
        el(
          'div',
          { class: 'garden-dialog__actions c-actions' },
          card.water ? actionButton({ ...card.water, label: vi.rhythm.quick }, () => run((s, c) => waterPlots(s, only, c))) : null,
          // D8: the optional timing mini-game; its score becomes a tip, the quick button pays none.
          card.water ? actionButton({ ...card.water, label: vi.rhythm.open }, () => openRhythmDialog(d.host, vi.rhythm.title, { rules: CONTENT.minigame.rhythm, onDone: (score) => run((s, c) => waterPlots(s, { ...only, score }, c)) }), 'c-button--ghost') : null,
          card.fertilize ? actionButton(card.fertilize, () => run((s, c) => fertilizePlots(s, only, c)), 'c-button--ghost') : null,
          card.harvest
            ? actionButton(card.harvest, () => {
                run((s, c) => harvestPlots(s, only, c));
                close();
              }, 'c-button--go')
            : null,
        ),
      );
    }, (body) => useCozyFrame(body, { closeOnly: true }), 'growth');
  }

  function openWorkshop(building: BuildingId) {
    let batches = 1;
    let recipeId: string | null = null;
    const stepper = (label: string, change: number, max: number) =>
      el('button', {
        class: 'c-button c-button--ghost',
        text: label,
        attrs: { type: 'button', 'aria-label': label },
        on: {
          click: () => {
            batches = Math.max(1, Math.min(max, batches + change));
            d.refresh();
          },
        },
      });
    openLive(building === 'mill' ? vi.garden.mill : vi.garden.composter, (w) => {
      const vm = workshopVm(w, building, d.now());
      if (!vm.built) {
        return el(
          'div',
          { class: 'garden-dialog' },
          el('p', { class: 'c-note', text: vm.priceText }),
          costList([coinCost(w.wallet.coins, GB.buildings[building].price)]),
          actionButton({ label: t(vi.garden.build, { gold: formatInt(GB.buildings[building].price) }), reason: vm.buildReason }, () => run((s, c) => buildWorkshop(s, { building }, c))),
        );
      }
      if (vm.job) {
        const job = vm.job;
        const collect: ButtonVm = job.ready > 0 ? { label: t(vi.garden.collect, { count: job.ready }), reason: null } : { label: t(vi.garden.collect, { count: 0 }), reason: vi.garden.noneReady };
        return el(
          'div',
          { class: 'garden-dialog' },
          art(job.art, 'c-plot__art'),
          el('p', { class: 'c-dialog__ask', text: t(vi.garden.running, { name: job.name }) }),
          progressBar((job.done / Math.max(1, job.total)) * 100, t(vi.garden.batchesDone, { done: job.done, total: job.total }), job.nextIn === null ? 'ready' : undefined),
          el('p', { class: 'c-note', text: job.nextIn === null ? vi.garden.allDone : t(vi.garden.nextBatch, { time: job.nextIn }) }),
          el('p', { class: 'c-dialog__hint', text: vi.garden.busyHint }),
          actionButton(collect, () => run((s, c) => collectCraft(s, { building }, c)), 'c-button--go'),
        );
      }
      const chosen: RecipeVm = vm.recipes.find((r) => r.recipe.id === recipeId) ?? vm.recipes[0]!;
      recipeId = chosen.recipe.id;
      const most = Math.max(1, chosen.maxBatches);
      batches = Math.min(batches, most);
      const start: ButtonVm = chosen.locked ? { label: vi.garden.start, reason: chosen.locked } : chosen.maxBatches < 1 ? { label: vi.garden.start, reason: vi.garden.missing } : { label: t(vi.garden.startBatches, { count: batches }), reason: null };
      return el(
        'div',
        { class: 'garden-dialog' },
        el(
          'div',
          { class: 'garden-dialog__recipes', attrs: { role: 'radiogroup', 'aria-label': vi.garden.recipe } },
          ...vm.recipes.map((r) =>
            el(
              'button',
              {
                class: `garden-dialog__recipe${r === chosen ? ' is-selected' : ''}`,
                attrs: { type: 'button', role: 'radio', 'aria-checked': String(r === chosen) },
                on: {
                  click: () => {
                    recipeId = r.recipe.id;
                    batches = 1;
                    d.refresh();
                  },
                },
              },
              art(r.art, 'c-recipe__art'),
              el('b', { text: r.name }),
              el('small', { text: `${vi.garden.outputs}: ${r.outputs} · ${r.duration}` }),
            ),
          ),
        ),
        el('p', { class: 'c-dialog__hint', text: vi.garden.inputs }),
        costList(chosen.inputs.map((i) => ({ ...i, need: i.need * batches }))),
        el('div', { class: 'garden-dialog__stepper' }, el('span', { text: vi.garden.batches }), stepper('−', -1, most), el('b', { text: String(batches) }), stepper('+', 1, most)),
        actionButton(start, () => run((s, c) => startCraft(s, { building, recipeId: chosen.recipe.id, batches }, c))),
      );
    }, (body) => useCozyFrame(body, { closeOnly: true, picture: building === 'mill' ? 'bld_feed_mill' : 'bld_composter' }));
  }

  /** The crossing lab (decision 035); `start` pre-fills the two parents. */
  function openLab(start: readonly [string | null, string | null] = [null, null]) {
    const lab = createLabController(
      async (a, b) => gardenReveal(await d.dispatchResult((s, c) => crossCrops(s, { a, b }, c))),
      () => {
        const w = d.world();
        if (w && live) patch(live.body, live.render(w));
      },
      start,
    );
    openLive(vi.lab.gardenTitle, (w) => lab.render(gardenLabInput(w, d.now())), (body) => useCozyFrame(body, { closeOnly: true, size: 'm' }), 'breed');
  }

  return {
    openShop,
    openLab,
    openExpand,
    openRank,
    openForge,
    openSprinkler,
    openPlot,
    openWorkshop,
    /** The world changed: the open dialog follows it (and is forgotten once the player closed it). */
    follow(w: WorldSave) {
      if (!live) return;
      if (d.host.childElementCount === 0) live = null;
      else patch(live.body, live.render(w));
    },
    close() {
      live = null;
      d.host.replaceChildren();
    },
    isOpen: () => d.host.childElementCount > 0,
  };
}

export type GardenDialogs = ReturnType<typeof createGardenDialogs>;
