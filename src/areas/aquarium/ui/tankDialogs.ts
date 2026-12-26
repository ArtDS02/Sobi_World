// The dialogs of the tank itself: the bag of caught fish, the tank card (water, scales, eggs, upgrade) and breeding.
import { art } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { boostOptions, boostPicker } from '../../../ui/components/boostPicker';
import { breedFish } from '../logic/actions/breed';
import { cleanTank } from '../logic/actions/care';
import { releaseFish } from '../logic/actions/fishing';
import { collectScales, sellCatch, upgradeTank } from '../logic/actions/trade';
import { BAR_ART } from '../logic/art';
import { AB } from '../logic/config/content';
import { aquariumOf } from '../logic/save/lens';
import { progressBar, upgradeCard } from '../../../ui/components/popupParts';
import { useCozyFrame } from '../../../ui/components/dialog';
import { bagVm, breedablePairs, breedReason, fishBookVm, tankVm } from './aquariumVm';
import type { WorldSave } from '../../../core/save/world';
import { actionButton, type DialogKit } from './dialogKit';

export function tankDialogs(k: DialogKit) {
  function openBag() {
    k.open(vi.aquarium.bagTitle, (w, close) => {
      const rows = bagVm(w, k.now(), k.offset());
      if (rows.length === 0) {
        close();
        return null;
      }
      return el(
        'div',
        { class: 'aquarium-dialog' },
        el('p', { class: 'c-dialog__hint', text: vi.aquarium.bagHint }),
        el(
          'ul',
          { class: 'aquarium-dialog__bag' },
          ...rows.map((r) =>
            el(
              'li',
              {},
              art(r.art, 'aquarium-dialog__bag-icon'),
              el('b', { text: `${r.name} ×${r.count}` }),
              el(
                'div',
                { class: 'aquarium-dialog__actions' },
                r.release ? actionButton(r.release, () => k.run((s, c) => releaseFish(s, { itemId: r.itemId }, c))) : null,
                // One main button a row: releasing; with nothing to release (shellfish, finds), selling one.
                actionButton(r.sellOne, () => k.run((s, c) => sellCatch(s, { itemId: r.itemId, quantity: 1 }, c)), r.release ? 'c-button--ghost' : ''),
                r.count > 1 ? actionButton(r.sellAll, () => k.run((s, c) => sellCatch(s, { itemId: r.itemId, quantity: r.count }, c)), 'c-button--ghost') : null,
              ),
            ),
          ),
        ),
      );
    }, (body) => useCozyFrame(body, { closeOnly: true, size: 'l', picture: BAR_ART.bag }));
  }

  function openTank() {
    k.open(vi.aquarium.tankTitle, (w) => {
      const vm = tankVm(w, k.now(), k.offset());
      const a = aquariumOf(w);
      return el(
        'div',
        { class: 'aquarium-dialog' },
        el('p', { class: 'c-dialog__ask', text: vm.levelText }),
        progressBar(vm.waterPercent, vm.waterText, vm.waterPercent < 35 ? 'low' : undefined),
        el('p', { class: 'c-dialog__hint', text: vm.waterState }),
        progressBar(vm.scalesPercent, vm.scalesText, vm.scalesPercent >= 100 ? 'ready' : undefined),
        a.eggs.length > 0 ? el('div', { class: 'c-note' }, el('b', { text: t(vi.aquarium.eggsLine, { count: a.eggs.length }) }), el('ul', { class: 'c-facts' }, ...vm.eggs.map((line) => el('li', { text: line })))) : null,
        el(
          'div',
          { class: 'aquarium-dialog__actions c-actions' },
          // One primary button: while there are scales to take, taking them is it.
          actionButton({ label: vi.aquarium.bar.water, reason: vm.waterPercent >= 99 ? vi.aquarium.waterClear : null }, () => k.run((s, c) => cleanTank(s, {}, c)), a.tank.scales > 0 ? 'c-button--ghost' : ''),
          actionButton({ label: t(vi.aquarium.bar.scales, { count: a.tank.scales }), reason: a.tank.scales === 0 ? vi.aquarium.noScales : null }, () => k.run((s, c) => collectScales(s, {}, c)), 'c-button--go'),
        ),
        vm.upgrade && vm.upgradeInfo
          ? el('div', { class: 'aquarium-dialog' }, upgradeCard(vm.upgradeInfo, actionButton(vm.upgrade, () => k.run((s, c) => upgradeTank(s, {}, c)), 'c-button--ghost')), el('p', { class: 'c-dialog__hint', text: vi.aquarium.upgradeHint }))
          : el('p', { class: 'c-dialog__hint', text: vm.maxText ?? '' }),
      );
    }, (body) => useCozyFrame(body, { closeOnly: true, picture: 'ui_area_aquarium' }));
  }

  function openBreed() {
    let boost: string | undefined;
    k.open(vi.aquarium.breedTitle, (w, close) => {
      const pairs = breedablePairs(w, k.now());
      const options = boostOptions(w.inventory.items);
      if (boost !== undefined && !options.some((o) => o.itemId === boost)) boost = undefined;
      return el(
        'div',
        { class: 'aquarium-dialog' },
        el('p', { class: 'c-dialog__hint', text: t(vi.aquarium.breedHint, { feed: AB.breeding.feed, hours: AB.breeding.eggHours }) }),
        boostPicker(options, boost, (next) => {
          boost = next;
          k.redraw();
        }),
        pairs.length === 0
          ? el('p', { text: vi.aquarium.breedNone })
          : el(
              'ul',
              { class: 'c-pairs' },
              ...pairs.map((p) =>
                el(
                  'li',
                  { class: 'c-pair' },
                  art(p.art, 'c-pair__art'),
                  el(
                    'div',
                    { class: 'c-pair__text' },
                    el('b', { text: `${p.speciesName}: ${p.label}` }),
                    p.cross ? el('small', { class: 'aquarium-dialog__cross', text: t(vi.lab.fish.pairHint, { name: p.cross.name, percent: p.cross.percent }) }) : null,
                    p.traitNames.length > 0 ? el('small', { text: `${vi.heredity.traits}: ${p.traitNames.join(', ')}` }) : null,
                  ),
                  actionButton({ label: vi.aquarium.breedGo, reason: breedReason(w, p, k.now(), k.offset()) }, () => {
                    k.run((s, c) => breedFish(s, { fishAId: p.aId, fishBId: p.bId, ...(boost ? { boostItem: boost } : {}) }, c));
                    close();
                  }),
                ),
              ),
            ),
        fishBook(w),
      );
    }, (body) => useCozyFrame(body, { closeOnly: true, size: 'm' }), 'breed');
  }

  /** The fish crossing book (decision 035): parents → result, the result a silhouette until it is in the Codex. */
  function fishBook(w: WorldSave): HTMLElement {
    const rows = fishBookVm(w);
    const chip = (pic: string, cls = '') => el('span', { class: `c-lab__chip ${cls}`.trim() }, art(pic, 'c-lab__chip-pic'));
    return el(
      'details',
      { class: 'aquarium-dialog__book' },
      el('summary', { text: `${vi.lab.fish.book} (${rows.filter((r) => !r.result.mystery).length}/${rows.length})` }),
      el('p', { class: 'c-dialog__hint', text: vi.lab.fish.intro }),
      el(
        'div',
        { class: 'c-lab__book' },
        ...rows.map((r) =>
          el(
            'div',
            { class: `c-lab__row${r.result.mystery ? '' : ' is-found'}` },
            chip(r.parents[0].art, r.parents[0].owned ? '' : 'is-short'),
            el('span', { class: 'c-lab__op', text: '+' }),
            chip(r.parents[1].art, r.parents[1].owned ? '' : 'is-short'),
            el('span', { class: 'c-lab__op', text: '→' }),
            chip(r.result.art, `c-lab__chip--result${r.result.mystery ? ' is-mystery' : ''}`),
            el('span', { class: 'c-lab__row-text' }, el('b', { text: r.result.name }), el('small', { text: `${r.parents[0].name} + ${r.parents[1].name}` })),
            el('span', { class: 'c-lab__status', text: `${r.percent}%` }),
          ),
        ),
      ),
    );
  }

  return { openBag, openTank, openBreed };
}
