// The Codex (spec V2 §9): what is found of everything there is, the milestones with their rewards on one track, and a page per kind —
// undiscovered entries stay dark shapes that still show their rarity, a clue worth chasing.
import type { Rarity } from '../../core/config/rarity';
import { vi } from '../../i18n/vi';
import { group } from '../components/group';
import { progressBar } from '../components/popupParts';
import { rarityBadge } from '../components/rarityBadge';
import { payChips } from '../components/rewards';
import { thumb } from '../components/thumb';
import { el } from '../dom';
import { actionButton, type Act } from './goalsScreens';
import type { CodexKindVm, CodexVm, MilestoneVm } from './codexVm';

const milestone = (m: MilestoneVm, act: Act): HTMLElement =>
  el(
    'li',
    { class: `collection__milestone is-${m.status}`, data: { milestone: m.id } },
    el('b', { class: 'collection__milestone-label', text: m.label }),
    payChips(m.pay, m.reward),
    m.status === 'claimable'
      ? actionButton(m.claim, () => act(m.claim.run), 'c-button--go')
      : el('span', { class: 'collection__state', text: m.status === 'claimed' ? `✓ ${vi.codex.claimed}` : '' }),
  );

const page = (k: CodexKindVm): HTMLElement =>
  group(
    k.name,
    { data: { kind: k.id }, aside: k.progress },
    el(
      'ul',
      { class: 'collection__grid' },
      ...k.entries.map((e) =>
        el(
          'li',
          { class: `collection__entry${e.found ? '' : ' is-hidden'}`, data: { entry: e.id }, ...(e.title ? { attrs: { title: e.title } } : {}) },
          thumb(e.thumb, e.name, !e.found),
          el('span', { class: 'collection__name', text: e.name }),
          e.rarity ? rarityBadge(e.rarity as Rarity) : null,
        ),
      ),
    ),
  );

/** `open`: the kind whose page shows (the first one when it is not among them). */
export function renderCodex(vm: CodexVm, act: Act, open: string | null, setOpen: (kind: string) => void): HTMLElement {
  const shown = vm.kinds.find((k) => k.id === open) ?? vm.kinds[0];
  return el(
    'section',
    { class: 'collection', data: { screen: 'collection' } },
    group(vi.codex.milestones, { cls: 'collection__goal' }, progressBar(vm.percent, vm.total, vm.percent >= 100 ? 'ready' : undefined), el('ul', { class: 'collection__milestones' }, ...vm.milestones.map((m) => milestone(m, act)))),
    el(
      'div',
      { class: 'c-tabs collection__tabs', attrs: { role: 'group', 'aria-label': vi.codex.title } },
      ...vm.kinds.map((k) =>
        el(
          'button',
          { class: k === shown ? 'is-active' : '', data: { focus: `codex-${k.id}` }, attrs: { type: 'button', 'aria-pressed': String(k === shown) }, on: { click: () => setOpen(k.id) } },
          k.name,
          el('small', { text: k.progress }),
        ),
      ),
    ),
    shown ? page(shown) : null,
  );
}
