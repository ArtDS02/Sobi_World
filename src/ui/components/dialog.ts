// Modal dialog. Rendered once when opened, outside the per-tick re-render, so inputs keep state. A wooden title strip,
// a round close button in the corner (and Esc, and a click outside), a body that alone scrolls and the action bar
// that stays at the bottom (decision 035).
import type { UiIcon } from '../../core/config/assetIds';
import { vi } from '../../i18n/vi';
import { el } from '../dom';
import { art, icon } from './icon';

export interface DialogHandle {
  close(): void;
  body: HTMLElement;
  footer: HTMLElement;
}

/**
 * `closeLabel`: text of the closing button (default "Hủy"; e.g. "Vào nông trại" for a notice).
 * `iconName`: picture in the title badge.
 */
export function openDialog(
  host: HTMLElement,
  title: string,
  closeLabel: string = vi.action.cancel,
  iconName?: UiIcon,
): DialogHandle {
  const body = el('div', { class: 'c-dialog__body' });
  const footer = el('div', { class: 'c-dialog__footer' });
  const close = () => {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
  };
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
  const overlay = el(
    'div',
    {
      class: 'c-dialog',
      on: { click: (e) => e.target === overlay && close() },
    },
    el(
      'div',
      { class: 'c-dialog__panel', attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': title } },
      el('button', {
        class: 'c-dialog__close',
        text: '✕',
        attrs: { type: 'button', 'aria-label': vi.action.close, title: vi.action.close },
        on: { click: close },
      }),
      el(
        'h2',
        { class: 'c-dialog__title' },
        el('span', { class: 'c-dialog__badge' }, icon(iconName) ?? '🐷'),
        title,
      ),
      body,
      // Cancel and the confirm slot side by side.
      el(
        'div',
        { class: 'c-dialog__bar' },
        el('button', {
          class: 'c-button c-button--ghost',
          text: closeLabel,
          attrs: { type: 'button' },
          on: { click: close },
        }),
        footer,
      ),
    ),
  );
  document.addEventListener('keydown', onKey);
  host.replaceChildren(overlay);
  overlay.querySelector<HTMLElement>('.c-dialog__bar button')?.focus({ preventScroll: true }); // keyboard users land inside (§10.4)
  return { close, body, footer };
}

/**
 * New popup frame (docs/UI_POPUP_STANDARD.md), opt-in per dialog until every group has moved to it.
 * `closeOnly`: the bar's closing button would only repeat the corner ✕, so it goes (standard §6); keyboard focus then
 * starts on the ✕, never on a button that buys or sells. `picture`: a manifest image (the building, the crop) for the
 * title's picture slot instead of its icon.
 */
export function useCozyFrame(body: HTMLElement, opts: { closeOnly?: boolean; picture?: string; size?: 'm' | 'l' } = {}): void {
  const panel = body.parentElement;
  if (!panel) return;
  panel.classList.add('c-dialog__panel--cozy');
  if (opts.size) panel.classList.add(`c-dialog__panel--cozy-${opts.size}`); // standard §1; no size = S
  const picture = opts.picture ? art(opts.picture, 'c-dialog__badge-art') : null;
  if (picture) panel.querySelector('.c-dialog__badge')?.replaceChildren(picture);
  if (!opts.closeOnly) return;
  panel.querySelector(':scope > .c-dialog__bar > button')?.remove();
  panel.querySelector<HTMLElement>(':scope > .c-dialog__close')?.focus({ preventScroll: true });
}

/**
 * Yes / cancel confirmation with a warning line; `onConfirm` runs, then the dialog closes. Every use overwrites saved
 * data (import, restore, start over), so the confirm button is the danger one.
 */
export function openConfirmDialog(
  host: HTMLElement,
  title: string,
  warning: string,
  onConfirm: () => Promise<unknown>,
) {
  const d = openDialog(host, title);
  useCozyFrame(d.body);
  // A warning mark in the title's picture slot.
  const badge = d.body.parentElement?.querySelector('.c-dialog__badge');
  badge?.replaceChildren('!');
  badge?.classList.add('c-dialog__badge--alert');
  d.body.append(el('p', { class: 'c-dialog__warn', text: warning }));
  d.footer.append(
    el('button', {
      class: 'c-button c-button--danger',
      text: vi.action.confirm,
      attrs: { type: 'button' },
      on: { click: () => void onConfirm().finally(d.close) },
    }),
  );
  return d;
}
