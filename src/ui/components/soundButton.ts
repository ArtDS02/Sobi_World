// The speaker beside the notice bell: a click opens the volume sliders in a small card, another way than the settings screen to turn
// the sound down at once. It draws itself (the bars around it are redrawn every second and would take the slider out of the hand).
import { vi } from '../../i18n/vi';
import { el, patchKeepFocus } from '../dom';
import { art } from './icon';
import { renderMixer, type SoundControls } from './soundMixer';

export function quickSound(c: SoundControls | undefined, settings: () => void): HTMLElement | '' {
  if (!c) return '';
  const s = vi.settings.volume;
  const host = el('div', { class: 'quick-sound' });
  let open = false;
  const show = (next: boolean) => {
    open = next;
    draw();
    if (next) host.querySelector<HTMLElement>('.mixer__slider')?.focus({ preventScroll: true });
  };
  function draw() {
    const master = c!.rows().find((r) => r.id === 'master')!;
    patchKeepFocus(
      host,
      el(
        'div',
        { class: 'quick-sound__in' },
        el(
          'button',
          { class: 'quick-sound__btn', data: { focus: 'quick-sound' }, attrs: { type: 'button', title: s.open, 'aria-label': s.open, 'aria-expanded': String(open), 'aria-haspopup': 'true' }, on: { click: () => show(!open) } },
          art(master.muted || master.value === 0 ? 'ui_icon_sound_off' : 'ui_icon_sound_on', 'c-icon'),
        ),
        open
          ? el(
              'div',
              { class: 'quick-sound__card', attrs: { role: 'dialog', 'aria-label': s.title } },
              renderMixer(c!),
              el('button', { class: 'quick-sound__more', text: s.more, attrs: { type: 'button' }, on: { click: () => { show(false); settings(); } } }),
            )
          : null,
      ),
    );
  }
  // A click elsewhere or Esc closes it (Esc does nothing else then).
  document.addEventListener('pointerdown', (e) => { if (open && e.target instanceof Node && !host.contains(e.target)) show(false); }, true);
  document.addEventListener('keydown', (e) => {
    if (!open || e.key !== 'Escape') return;
    e.stopImmediatePropagation();
    show(false);
    host.querySelector<HTMLElement>('.quick-sound__btn')?.focus({ preventScroll: true });
  }, true);
  c.subscribe(draw);
  draw();
  return host;
}
