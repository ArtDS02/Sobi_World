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
  const firefly = el('button', { class: 'world-loading__firefly', attrs: { type: 'button' } });
  const sparks = el('div', { class: 'world-loading__sparks', attrs: { 'aria-hidden': 'true' } });
  const screen = el('section', { class: 'world-loading', attrs: { 'aria-hidden': 'true' } },
    el('div', { class: 'world-loading__content' }, title, lore,
      el('div', { class: 'world-loading__status' },
        el('div', { class: 'world-loading__line' }, status, percent), meter)),
    el('div', { class: 'world-loading__fireflies', attrs: { 'aria-hidden': 'true' } },
      el('span'), el('span'), el('span')),
    firefly, sparks);
  gameRoot.after(screen);

  let shown = false;
  let reducedMotion = false;
  const systemReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let suspendInput: (() => () => void) | undefined;
  let resumeInput: (() => void) | undefined;
  let previousPercent: number | null = null;

  systemReducedMotion.addEventListener('change', () => sparks.replaceChildren());
  screen.addEventListener('click', (event) => {
    if (!shown || reducedMotion || systemReducedMotion.matches) return;
    const frame = screen.getBoundingClientRect();
    const target = firefly.getBoundingClientRect();
    const x = event.detail === 0 ? target.left + target.width / 2 : event.clientX;
    const y = event.detail === 0 ? target.top + target.height / 2 : event.clientY;
    const burst = el('div', { class: 'world-loading__burst' });
    burst.style.left = `${x - frame.left}px`;
    burst.style.top = `${y - frame.top}px`;
    for (let angle = 0; angle < 360; angle += 60) {
      const spark = el('span');
      spark.style.setProperty('--spark-angle', `${angle}deg`);
      burst.append(spark);
    }
    burst.addEventListener('animationend', () => burst.remove(), { once: true });
    sparks.replaceChildren(burst);
  });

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
    firefly.blur();
    sparks.replaceChildren();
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
      firefly.setAttribute('aria-label', vi.app.worldLoading.firefly);
    },
    progress,
    setInputSuspension(suspend: () => () => void) {
      suspendInput = suspend;
      if (shown) resumeInput = suspend();
    },
    setReducedMotion(still: boolean) {
      reducedMotion = still;
      screen.classList.toggle('is-reduced-motion', still);
      if (still) sparks.replaceChildren();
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
