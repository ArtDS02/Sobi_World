// The dialog of one fish (needs, hearts, traits, purpose, care) and the sale quote.
import { breakdown, breakdownRow, totalPill } from '../../../ui/components/breakdown';
import { useCozyFrame } from '../../../ui/components/dialog';
import { art, icon } from '../../../ui/components/icon';
import { careColumns, itemPicture } from '../../../ui/components/popupParts';
import type { UiIcon } from '../../../core/config/assetIds';
import { el } from '../../../ui/dom';
import { formatInt, t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { feedFish, petFish, treatFish, useFishPotion } from '../logic/actions/care';
import { sellFish } from '../logic/actions/trade';
import { aquariumOf } from '../logic/save/lens';
import { fishCardVm, type FishCardVm } from './fishCardVm';
import { actionButton, type DialogKit } from './dialogKit';

/** A need on the fish card: icon and words on the left, the value on the right, the bar under them. */
function fishNeed(text: string, percent: number, iconName: UiIcon, tone = ''): HTMLElement {
  const value = `${percent}%`;
  const cut = text.lastIndexOf(value);
  return el(
    'div',
    { class: 'fish-card__need' },
    el('span', { class: 'fish-card__label' }, icon(iconName), cut < 0 ? text : text.slice(0, cut).replace(/:\s*$/, '')),
    cut < 0 ? null : el('span', { class: 'fish-card__value', text: text.slice(cut) }),
    el('span', { class: 'c-bar', attrs: { role: 'progressbar', 'aria-valuenow': String(percent) } }, el('span', { class: `c-bar__fill ${tone}`.trim(), attrs: { style: `width: ${percent}%` } })),
  );
}

const traitList = (card: FishCardVm): HTMLElement =>
  el(
    'div',
    { class: 'aquarium-dialog__traits' },
    el('b', { text: vi.heredity.traits }),
    card.traits.length === 0
      ? el('span', { class: 'c-dialog__hint', text: vi.heredity.noTraits })
      : el(
          'ul',
          { class: 'aquarium-dialog__chips' },
          ...card.traits.map((c) =>
            el(
              'li',
              { class: `aquarium-dialog__chip${c.tier ? ` is-${c.tier.toLowerCase()}` : ''}${c.hidden ? ` is-${c.hidden}` : ''}`, attrs: { title: [c.desc, c.effects].filter(Boolean).join(' · ') } },
              el('b', {}, c.id ? art(`ui_icon_${c.id}`, 'traits__icon') : null, c.name),
              c.effects ? el('small', { text: c.effects }) : null,
            ),
          ),
        ),
  );

export function fishDialogs(k: DialogKit) {
  function openSell(fishId: string) {
    k.open(vi.aquarium.sell, (w, close) => {
      const fish = aquariumOf(w).fish.find((f) => f.id === fishId);
      const card = fishCardVm(w, fishId, k.now(), k.offset());
      if (!fish || !card) {
        close();
        return null;
      }
      return el(
        'div',
        { class: 'aquarium-dialog' },
        el('p', { class: 'c-dialog__ask', text: t(vi.aquarium.quote.title, { name: fish.name }) }),
        breakdown(...card.quote.rows.map((row) => breakdownRow(row.icon, row.label, row.value, row.tone))),
        totalPill(vi.aquarium.quote.final, formatInt(card.quote.price), vi.aquarium.quote.finalUnit),
        actionButton(card.sell, () => {
          k.run((s, c) => sellFish(s, { fishId }, c));
          close();
        }),
      );
    }, (body) => useCozyFrame(body, { closeOnly: true }), 'coin');
  }

  function openFish(fishId: string) {
    const first = k.world() && fishCardVm(k.world()!, fishId, k.now(), k.offset());
    k.open(first?.name ?? vi.aquarium.title, (w, close) => {
      const card = fishCardVm(w, fishId, k.now(), k.offset());
      if (!card) {
        close();
        return null;
      }
      const care = (vm: Parameters<typeof actionButton>[0], picture: string, run: () => void) => actionButton(vm, run, 'c-button--ghost', picture);
      // Feeding is the one main button; the rest, and the sale at the end, are secondary.
      const buttons = [
        actionButton(card.feed, () => k.run((s, c) => feedFish(s, { fishIds: [fishId] }, c)), '', 'ui_btn_feed'),
        care(card.feedFavorite, itemPicture(card.favorite.itemId), () => k.run((s, c) => feedFish(s, { fishIds: [fishId], itemId: card.favorite.itemId }, c))),
        care(card.pet, 'ui_icon_happiness', () => k.run((s, c) => petFish(s, { fishId }, c))),
        care(card.treat, 'ui_btn_heal', () => k.run((s, c) => treatFish(s, { fishId }, c))),
        ...card.potions.map((potion) => care(potion, itemPicture(potion.itemId), () => k.run((s, c) => useFishPotion(s, { fishId, itemId: potion.itemId }, c)))),
        care(card.sell, 'ui_icon_gold', () => openSell(fishId)),
      ];
      // Two columns: who the fish is on the left; how it is and what to do for it on the right.
      return el(
        'div',
        { class: 'aquarium-dialog fish-card' },
        el(
          'div',
          { class: 'fish-card__portrait' },
          el('div', { class: 'fish-card__stage' }, art(card.art, 'aquarium-dialog__portrait', card.speciesName)),
          el('p', { class: 'c-dialog__strong fish-card__name', text: card.name === card.speciesName ? card.name : `${card.name} · ${card.speciesName}` }),
          el('p', { class: 'fish-card__chip', text: `${card.stageText} · ${card.genderText} · ${card.generation}` }),
          el('p', { class: `fish-card__chip fish-card__health${card.health.state === 'healthy' ? '' : ' aquarium-dialog__ill'}`, text: card.health.text }),
          card.parents ? el('p', { class: 'c-dialog__hint', text: card.parents }) : null,
        ),
        el(
          'div',
          { class: 'fish-card__care' },
          card.health.warning ? el('p', { class: 'c-dialog__warn', text: card.health.warning, attrs: { role: 'alert' } }) : null,
          fishNeed(card.needText.hunger, card.needs.hunger, 'hunger'),
          fishNeed(card.needText.clean, card.needs.clean, 'cleanliness'),
          fishNeed(card.needText.growth, card.needs.growth, 'growth', 'is-growth'),
          el(
            'div',
            { class: 'fish-card__bond' },
            el('p', {}, el('span', { class: 'aquarium-dialog__hearts', text: card.heartsText }), ` ${card.heartsSummary} · ${card.quality}`),
            el('p', {}, t(vi.aquarium.favorite, { item: card.favorite.item })),
          ),
          traitList(card),
          el(
            'div',
            { class: 'fish-card__purpose' },
            el('b', { text: vi.aquarium.purpose }),
            el(
              'div',
              { class: 'aquarium-dialog__purposes', attrs: { role: 'radiogroup', 'aria-label': vi.aquarium.purpose } },
              ...card.purposes.map((p) =>
                el('button', {
                  class: `aquarium-dialog__purpose${p.active ? ' is-selected' : ''}`,
                  text: p.label,
                  attrs: { type: 'button', role: 'radio', 'aria-checked': String(p.active), title: p.reason ?? p.title, ...(p.reason ? { disabled: '' } : {}) },
                  on: { click: () => k.run(p.run) },
                }),
              ),
            ),
          ),
          el('div', { class: 'aquarium-dialog__actions fish-card__actions', attrs: { style: `--care-cols: ${careColumns(buttons.length)}` } }, ...buttons),
        ),
      );
    }, (body) => useCozyFrame(body, { closeOnly: true, size: 'l', ...(first ? { picture: first.art } : {}) })); // the fish itself in the title's picture slot
  }

  return { openFish, openSell };
}
