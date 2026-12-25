// The Cloud's dialogs (plot, spring, cauldron, more plots): each body is rebuilt from the world while the dialog is open,
// so its numbers (time left, what the bag holds) stay true without being closed and reopened.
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
import { applyTierSkin, setTierSkinAuto, buildCauldron, buyPlots, collectBrew, collectWater, startBrew, upgradeSpring, upgradeTier } from '../logic/actions/buildings';
import { tierUpgradeBody } from '../../../ui/components/tierUpgradeDialog';
import { fertilizePlots, harvestFlowers, waterPlots } from '../logic/actions/plants';
import { buyShopItem } from '../logic/actions/shop';
import { CB } from '../logic/config/content';
import { nextExpansion } from '../logic/derived';
import { cloudOf } from '../logic/save/lens';
import { cauldronVm, expandVm, plotCardVm, springVm, type ButtonVm, type CloudRun, type RecipeVm } from './cloudVm';
import { createLabController } from '../../../ui/components/labView';
import { crossFlowers } from '../logic/actions/lab';
import { cloudLabInput, cloudReveal } from './cloudLabVm';
import { cloudShopVm } from './cloudShopVm';
import { plotRankLine, tierRankVm } from './cloudRankVm';
import { cloudForgeBody } from './cloudForge';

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

export interface CloudDialogsDeps {
  /** Where dialogs open (one at a time). */
  host: HTMLElement;
  world: () => WorldSave | null;
  now: () => number;
  dayOffsetMs: () => number;
  dispatch: (run: CloudRun) => void;
  /** Runs an action and hands back its result (the lab reads what a try gave). */
  dispatchResult: (run: CloudRun) => Promise<ReturnType<CloudRun>>;
  /** Re-draws the whole UI (a choice inside a dialog changed). */
  refresh: () => void;
  /** The world action that forges a plot skin (decision 056); it lives in the world, not in the Cloud. */
  forgeSkin: (skinId: string, pay: 'coins' | 'gems') => CloudRun;
}

export function createCloudDialogs(d: CloudDialogsDeps) {
  /** The open dialog's body renderer; re-run on every world change. */
  let live: { body: HTMLElement; render: (w: WorldSave) => HTMLElement | null } | null = null;

  function openLive(title: string, render: (w: WorldSave, close: () => void) => HTMLElement | null, dress?: (body: HTMLElement) => void, iconName?: UiIcon) {
    const w = d.world();
    if (!w) return;
    const handle = openDialog(d.host, title, vi.cloud.close, iconName);
    dress?.(handle.body);
    const draw = (now: WorldSave) => render(now, handle.close);
    live = { body: handle.body, render: draw };
    patch(handle.body, draw(w));
  }

  const run = (action: CloudRun) => d.dispatch(action);

  /** The Cloud's shop (decision 029). */
  function openShop() {
    const buy = guardBuy((itemId, count) => run((s, c) => buyShopItem(s, { itemId, count }, c)));
    openLive(
      vi.cloud.shopTitle,
      (w) => shopGrid(vi.cloud.shopIntro, cloudShopVm(w, d.now()), buy, { label: vi.areaHud.balance, value: formatInt(w.wallet.coins) }),
      (body) => dressShopDialog(body, 'cloud'),
      'shop',
    );
  }

  function openExpand() {
    const now = d.world();
    const first = now ? nextExpansion(cloudOf(now)) : null;
    openLive(first?.tier != null ? vi.cloud.expandTierTitle : vi.cloud.expandTitle, (w, close) => {
      const next = nextExpansion(cloudOf(w));
      if (!next) return el('p', { text: vi.cloud.expandMax });
      const vm: ButtonVm = { label: t(vi.cloud.buy, { gold: formatInt(next.price) }), reason: expandVm(w, next).reason };
      const count = next.plots - cloudOf(w).plots.length;
      const body =
        next.tier !== null
          ? t(vi.cloud.expandTierBody, { name: vi.cloud.tierNames[next.tier] ?? '', n: next.tier + 1, count, plots: next.plots })
          : t(vi.cloud.expandBody, { count, plots: next.plots });
      return el(
        'div',
        { class: 'cloud-dialog' },
        el('p', { class: 'c-note', text: body }),
        costList([coinCost(w.wallet.coins, next.price)]),
        actionButton(vm, () => {
          run((s, c) => buyPlots(s, c));
          close();
        }),
      );
    }, (dialogBody) => useCozyFrame(dialogBody, { closeOnly: true }), 'map');
  }

  function openSpring() {
    openLive(vi.cloud.springTitle, (w) => {
      const vm = springVm(w, d.now());
      return el(
        'div',
        { class: 'cloud-dialog' },
        progressBar(vm.percent, vm.stock, vm.percent >= 100 ? 'ready' : undefined),
        el('div', { class: 'c-note' }, el('p', { text: vm.levelText }), el('p', { text: vm.flow })),
        actionButton(vm.collect, () => run((s, c) => collectWater(s, c)), 'c-button--go'),
        vm.next ? upgradeCard(vm.next.info, actionButton(vm.next, () => run((s, c) => upgradeSpring(s, c)), 'c-button--ghost')) : el('p', { class: 'c-dialog__hint', text: vi.cloud.springMax }),
      );
    }, (body) => useCozyFrame(body, { closeOnly: true, picture: 'bld_cloud_spring' }));
  }

  /** The rank upgrade of cloud tier `group` (decision 056): before / after, the cost as have / need, and why the button is off. */
  function openRank(group: number) {
    openLive(vi.plotTier.upgradeTitle, (w, close) => tierUpgradeBody(tierRankVm(w, group), () => (run((s, c) => upgradeTier(s, { group }, c)), close())), (body) => useCozyFrame(body, { closeOnly: true, size: 'm', picture: 'ui_btn_tier_up' })); // closes so the upgrade effect is seen (decision 057, B6)
  }

  /** The plot skin forge (decision 056): forge for coins or Gems, then dress the cloud tier `group` on screen. */
  function openForge(group: number) {
    const buy = guardBuy((skinId, count) => run(d.forgeSkin(skinId, count === 2 ? 'gems' : 'coins')));
    openLive(vi.plotSkin.title, (w) => cloudForgeBody(w, group, d.now(), d.forgeSkin, buy, (skinId) => run((s2, c) => applyTierSkin(s2, { group, skinId }, c)), (mode) => run((s2, c) => setTierSkinAuto(s2, { group, mode }, c))), (body) => dressShopDialog(body, 'cloud'), 'shop');
  }

  function openPlot(index: number) {
    const only = { plots: [index] };
    openLive(t(vi.cloud.plotTitle, { n: index + 1 }), (w, close) => {
      const card = plotCardVm(w, index, d.now(), d.dayOffsetMs(), {
        water: (s, c) => waterPlots(s, only, c),
        fertilize: (s, c) => fertilizePlots(s, only, c),
        harvest: (s, c) => harvestFlowers(s, only, c),
      });
      if (!card || card.stage === 'empty') return null;
      return el(
        'div',
        { class: 'cloud-dialog' },
        card.art ? art(card.art, 'c-plot__art') : null,
        el('p', { class: 'c-dialog__ask', text: `${card.flowerName ?? ''} · ${card.stageText}` }),
        el('p', { class: 'c-dialog__hint', text: plotRankLine(cloudOf(w), index) }),
        card.percent === null ? null : progressBar(card.percent, card.lines[0] ?? ''),
        el('ul', { class: 'c-facts' }, ...card.lines.slice(card.percent === null ? 0 : 1).map((line) => el('li', { text: line }))),
        el(
          'div',
          { class: 'cloud-dialog__actions c-actions' },
          card.water ? actionButton({ ...card.water, label: vi.rhythm.quick }, () => run((s, c) => waterPlots(s, only, c))) : null,
          // D8: the optional timing mini-game; its score becomes a tip, the quick button pays none.
          card.water ? actionButton({ ...card.water, label: vi.rhythm.open }, () => openRhythmDialog(d.host, vi.rhythm.title, { rules: CONTENT.minigame.rhythm, onDone: (score) => run((s, c) => waterPlots(s, { ...only, score }, c)) }), 'c-button--ghost') : null,
          card.fertilize ? actionButton(card.fertilize, () => run((s, c) => fertilizePlots(s, only, c)), 'c-button--ghost') : null,
          card.harvest
            ? actionButton(card.harvest, () => {
                run((s, c) => harvestFlowers(s, only, c));
                close();
              }, 'c-button--go')
            : null,
        ),
      );
    }, (body) => useCozyFrame(body, { closeOnly: true }), 'growth');
  }

  function openCauldron() {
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
    openLive(vi.cloud.cauldron, (w) => {
      const vm = cauldronVm(w, d.now());
      if (!vm.built) {
        return el(
          'div',
          { class: 'cloud-dialog' },
          el('p', { class: 'c-note', text: vm.priceText }),
          costList([coinCost(w.wallet.coins, CB.cauldron.price)]),
          actionButton({ label: t(vi.cloud.build, { gold: formatInt(CB.cauldron.price) }), reason: vm.buildReason }, () => run((s, c) => buildCauldron(s, c))),
        );
      }
      if (vm.job) {
        const job = vm.job;
        const collect: ButtonVm = job.ready > 0 ? { label: t(vi.cloud.collect, { count: job.ready }), reason: null } : { label: t(vi.cloud.collect, { count: 0 }), reason: vi.cloud.noneReady };
        return el(
          'div',
          { class: 'cloud-dialog' },
          art(job.art, 'c-plot__art'),
          el('p', { class: 'c-dialog__ask', text: t(vi.cloud.running, { name: job.name }) }),
          progressBar((job.done / Math.max(1, job.total)) * 100, t(vi.cloud.batchesDone, { done: job.done, total: job.total }), job.nextIn === null ? 'ready' : undefined),
          el('p', { class: 'c-note', text: job.nextIn === null ? vi.cloud.allDone : t(vi.cloud.nextBatch, { time: job.nextIn }) }),
          el('p', { class: 'c-dialog__hint', text: vi.cloud.busyHint }),
          actionButton(collect, () => run((s, c) => collectBrew(s, c)), 'c-button--go'),
        );
      }
      const chosen: RecipeVm = vm.recipes.find((r) => r.recipe.id === recipeId) ?? vm.recipes[0]!;
      recipeId = chosen.recipe.id;
      const most = Math.max(1, chosen.maxBatches);
      batches = Math.min(batches, most);
      const start: ButtonVm = chosen.locked ? { label: vi.cloud.start, reason: chosen.locked } : chosen.maxBatches < 1 ? { label: vi.cloud.start, reason: vi.cloud.missing } : { label: t(vi.cloud.startBatches, { count: batches }), reason: null };
      return el(
        'div',
        { class: 'cloud-dialog' },
        el(
          'div',
          { class: 'cloud-dialog__recipes', attrs: { role: 'radiogroup', 'aria-label': vi.cloud.recipe } },
          ...vm.recipes.map((r) =>
            el(
              'button',
              {
                class: `cloud-dialog__recipe${r === chosen ? ' is-selected' : ''}`,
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
              el('small', { text: `${vi.cloud.outputs}: ${r.outputs} · ${r.duration}` }),
            ),
          ),
        ),
        el('p', { class: 'c-dialog__hint', text: vi.cloud.inputs }),
        costList(chosen.inputs.map((i) => ({ ...i, need: i.need * batches }))),
        el('div', { class: 'cloud-dialog__stepper' }, el('span', { text: vi.cloud.batches }), stepper('−', -1, most), el('b', { text: String(batches) }), stepper('+', 1, most)),
        actionButton(start, () => run((s, c) => startBrew(s, { recipeId: chosen.recipe.id, batches }, c))),
      );
    }, (body) => useCozyFrame(body, { closeOnly: true, picture: 'bld_cauldron' }));
  }

  /** The crossing lab (decision 035); `start` pre-fills the two parents. */
  function openLab(start: readonly [string | null, string | null] = [null, null]) {
    const lab = createLabController(
      async (a, b) => cloudReveal(await d.dispatchResult((s, c) => crossFlowers(s, { a, b }, c))),
      () => {
        const w = d.world();
        if (w && live) patch(live.body, live.render(w));
      },
      start,
    );
    openLive(vi.lab.cloudTitle, (w) => lab.render(cloudLabInput(w, d.now())), (body) => (useCozyFrame(body, { closeOnly: true, size: 'm' }), body.parentElement?.classList.add('c-dialog__panel--lab-cloud')), 'breed');
  }

  return {
    openShop,
    openLab,
    openExpand,
    openRank,
    openForge,
    openSpring,
    openPlot,
    openCauldron,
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

export type CloudDialogs = ReturnType<typeof createCloudDialogs>;
