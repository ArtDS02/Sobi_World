// The lines of the "check my save" result (D1): one verdict, the save version, one line per Area slice.
import type { SaveInspection } from '../../../core/save/health';
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { el } from '../../../ui/dom';

/** The player's name of a place (an id nobody named yet stays as it is). */
const placeName = (id: string): string => (vi.inventory.areas as Record<string, string>)[id] ?? id;

/** Plain data first (testable), DOM second. */
export function saveCheckText(found: SaveInspection): string[] {
  const S = vi.settings;
  const verdict = {
    healthy: S.checkHealthy,
    repairable: S.checkRepairable,
    corrupt: S.checkCorrupt,
    tooNew: S.checkTooNew,
    codeError: S.checkCodeError,
  }[found.state];
  return [
    verdict,
    ...(found.version === null ? [] : [t(S.checkVersion, { version: found.version })]),
    ...found.areas.map((a) => t(a.ok ? S.checkAreaOk : S.checkAreaBad, { name: placeName(a.id) })),
  ];
}

export function saveCheckLines(found: SaveInspection): HTMLElement[] {
  const [verdict, ...rest] = saveCheckText(found);
  const version = rest.slice(0, rest.length - found.areas.length);
  const areas = rest.slice(version.length);
  return [
    el('p', { class: found.state === 'healthy' ? 'c-verdict' : 'c-verdict c-verdict--bad', attrs: { role: 'status' }, text: verdict ?? '' }),
    ...version.map((line) => el('p', { class: 'c-dialog__hint', text: line })),
    el('ul', { class: 'c-checklist' }, ...areas.map((line, i) => el('li', { class: found.areas[i]?.ok ? '' : 'is-bad', text: line }))),
  ];
}
