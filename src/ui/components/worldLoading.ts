import { t } from '../../i18n/format';
import { vi } from '../../i18n/vi';
import { el } from '../dom';

export function mountWorldLoading(gameRoot: HTMLElement) {
  const [firstWord, ...rest] = vi.app.title.split(' ');
  const title = el('h1', { class: 'world-loading__title', attrs: { 'aria-label': vi.app.title } },
    el('span', { text: firstWord }), el('span', { text: rest.join(' ') }));
  const lore = el('p', { class: 'world-loading__lore', text: vi.app.worldLoading.lore });
  const status = el('h2', { attrs: { id: 'world-loading-status', role: 'status' } });
  const percent = el('span', { class: 'world-loading__percent', attrs: { 'aria-hidden': 'true' } });
  const fill = el('span', { class: 'world-loading__fill' });
  const meter = el('div', { class: 'world-loading__meter', attrs: {
    role: 'progressbar', 'aria-labelledby': status.id, 'aria-valuemin': '0', 'aria-valuemax': '100',
  } }, fill);
  const screen = el('section', { class: 'world-loading', attrs: { 'aria-hidden': 'true' } },
    el('div', { class: 'world-loading__content' }, title, lore,
      el('div', { class: 'world-loading__status' },
        el('div', { class: 'world-loading__line' }, status, percent), meter)));
  gameRoot.after(screen);

  let shown = false;
  let suspendInput: (() => () => void) | undefined;
  let resumeInput: (() => void) | undefined;
  let previousPercent: number | null = null;

  function progress(fraction: number | null) {
    if (fraction === null) {
      previousPercent = null;
      percent.hidden = true;
      meter.removeAttribute('aria-valuenow');
      fill.style.removeProperty('width');
      return;
    }
    const value = Math.round(100 * Math.max(0, Math.min(1, fraction)));
    if (previousPercent !== null && value <= previousPercent) return;
    previousPercent = value;
    percent.hidden = false;
    percent.textContent = t(vi.desktop.loadingPercent, { percent: value });
    meter.setAttribute('aria-valuenow', String(value));
    fill.style.width = `${value}%`;
  }

  function hide(fade = true) {
    if (!shown) return;
    shown = false;
    gameRoot.inert = false;
    resumeInput?.();
    resumeInput = undefined;
    screen.classList.toggle('is-instant', !fade);
    screen.classList.remove('is-visible');
    screen.setAttribute('aria-hidden', 'true');
  }

  return {
    art(url: string | null) {
      if (url) {
        // The CSS variable is used from a bundled stylesheet under assets/, while registry URLs
        // are relative to the HTML document. Resolve it before handing it to CSS.
        const src = new URL(url, document.baseURI).href;
        screen.style.setProperty('--loading-art', `url("${src}")`);
      }
    },
    describe(label: string, area = 'plaza') {
      if (status.textContent !== label) status.textContent = label;
      screen.dataset.area = area;
      lore.textContent = vi.app.worldLoading.lore;
    },
    progress,
    setInputSuspension(suspend: () => () => void) {
      suspendInput = suspend;
      if (shown) resumeInput = suspend();
    },
    setReducedMotion(still: boolean) {
      screen.classList.toggle('is-reduced-motion', still);
    },
    show() {
      if (shown) return;
      shown = true;
      gameRoot.inert = true;
      resumeInput = suspendInput?.();
      screen.classList.remove('is-instant');
      screen.classList.add('is-visible');
      screen.removeAttribute('aria-hidden');
    },
    hide,
    showError(message: HTMLElement) {
      hide(false);
      gameRoot.replaceChildren(message);
    },
  };
}

export type WorldLoading = ReturnType<typeof mountWorldLoading>;
