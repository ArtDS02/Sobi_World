// The exploration HUD's party cluster (explore-hud-minimal design §A, B1): the level ring and a round portrait per pig, over dark glass at
// the top left. The ring of a portrait is its health (green / orange / red), the two slim bars under it are mana and rage; names and
// numbers wait for the mouse (title) and the screen reader (aria-label). `memberBar` (exploreView.ts) stays for the Rift's card.
import type { HudLevelVm } from '../../../ui/components/areaHud';
import { art } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { hpTone } from './exploreHudVm';
import type { MemberBarVm } from './exploreVm';

const bar = (kind: 'mp' | 'rage', percent: number): HTMLElement =>
  el('i', { class: `adventure-explore__vbar is-${kind}`, attrs: { 'aria-hidden': 'true' } }, el('i', { attrs: { style: `width: ${Math.max(0, Math.min(100, percent))}%` } }));

/** One pig: its portrait in a health ring, then its mana and rage. The first of the party is the leader (a mark above it). */
export function memberDot(m: MemberBarVm, leader: boolean): HTMLElement {
  const label = t(vi.adventure.explore.hud.member, { name: m.name, hp: m.hpText });
  return el(
    'div',
    {
      class: `adventure-explore__dot is-hp-${hpTone(m.hpPercent)}${leader ? ' is-leader' : ''}${m.down ? ' is-down' : ''}`,
      attrs: { role: 'group', 'aria-label': label, title: label },
    },
    el(
      'span',
      { class: 'adventure-explore__ring' },
      art(m.art, 'adventure-explore__portrait', m.name) ?? el('span', { class: 'adventure-explore__portrait' }),
      leader ? el('i', { class: 'adventure-explore__lead', text: '▲', attrs: { 'aria-hidden': 'true' } }) : null,
    ),
    bar('mp', m.mpPercent),
    bar('rage', m.ragePercent),
  );
}

/** The level as a ring (the gold arc is the share of the experience to the next level) with the number in the middle. */
export function levelRing(v: HudLevelVm): HTMLElement {
  return el(
    'div',
    {
      class: 'adventure-explore__level',
      attrs: { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(v.xpProgress), 'aria-label': t(vi.adventure.explore.hud.level, { level: v.level, xp: v.xp }), title: v.xp, style: `--p: ${v.xpProgress}` },
    },
    el('b', { text: String(v.levelNumber) }),
  );
}

/** The cluster: the level ring and the party. */
export const partyCluster = (level: HudLevelVm, team: readonly MemberBarVm[]): HTMLElement[] => [levelRing(level), ...team.map((m, i) => memberDot(m, i === 0))];
