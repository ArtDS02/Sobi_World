// The volume sliders (settings screen and the quick button of the top bar): one row per kind of sound with its picture, a mute button,
// a slider and its number. While a slider is dragged only the sound changes; letting go (or an arrow key) keeps the value, so a redraw
// of the panel never pulls the slider out of the player's hand.
import type { SoundChannel } from '../../core/settings/sound';
import { t } from '../../i18n/format';
import { vi } from '../../i18n/vi';
import { el } from '../dom';
import { art } from './icon';

export interface SoundRow {
  id: SoundChannel;
  /** 0..100, what was last kept. */
  value: number;
  muted: boolean;
}

export interface SoundControls {
  rows(): SoundRow[];
  /** The slider is moving: heard at once, not kept yet. */
  preview(id: SoundChannel, value: number): void;
  /** The slider was let go: kept, and a short sound to judge the effects by. */
  commit(id: SoundChannel, value: number): void;
  toggleMute(id: SoundChannel): void;
  subscribe(fn: () => void): () => void;
}

const ROW_ART: Record<SoundChannel, string> = { master: 'ui_icon_sound_on', music: 'ui_icon_music', effects: 'ui_hud_bell', ambience: 'ui_icon_weather_rainy' };

function row(r: SoundRow, c: SoundControls): HTMLElement {
  const s = vi.settings.volume;
  const name = s.channels[r.id];
  const silent = r.muted || r.value === 0;
  const number = el('output', { class: 'mixer__number', text: `${r.value}%` });
  const slider = el('input', {
    class: 'mixer__slider',
    data: { focus: `volume-${r.id}` },
    attrs: { type: 'range', min: '0', max: '100', step: '5', value: String(r.value), 'aria-label': name, 'aria-valuetext': r.muted ? s.muted : `${r.value}%`, style: `--fill-n: ${r.value / 100}` },
    on: {
      input: (e) => {
        const input = e.currentTarget as HTMLInputElement;
        input.style.setProperty('--fill-n', String(Number(input.value) / 100));
        number.textContent = `${input.value}%`;
        root.classList.toggle('is-muted', input.value === '0');
        c.preview(r.id, Number(input.value));
      },
      change: (e) => c.commit(r.id, Number((e.currentTarget as HTMLInputElement).value)),
    },
  });
  const root = el(
    'div',
    { class: `mixer__row${silent ? ' is-muted' : ''}`, data: { volume: r.id } },
    art(ROW_ART[r.id], 'mixer__art'),
    el('span', { class: 'mixer__name', text: name }),
    el(
      'button',
      {
        class: 'mixer__mute',
        data: { focus: `mute-${r.id}` },
        attrs: { type: 'button', 'aria-pressed': String(r.muted), 'aria-label': t(r.muted ? s.unmute : s.mute, { name }), title: t(r.muted ? s.unmute : s.mute, { name }) },
        on: { click: () => c.toggleMute(r.id) },
      },
      art(silent ? 'ui_icon_sound_off' : 'ui_icon_sound_on', 'c-icon') ?? (silent ? '🔇' : '🔊'),
    ),
    slider,
    number,
  );
  return root;
}

export const renderMixer = (c: SoundControls): HTMLElement => el('div', { class: 'mixer' }, ...c.rows().map((r) => row(r, c)));
