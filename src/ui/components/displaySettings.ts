// The display, map and language groups of the settings screen (GĐ13): text size, easy-to-see colors,
// screen shake, map style and language. The choices live in settings.json (core/settings) and apply to every Area.
import { COLOR_MODES, LANGUAGE_IDS, MAP_QUALITIES, HUD_SCALES, MAP_VIEWS, TEXT_SIZES, type DisplayPrefs } from '../../core/settings/settings';
import { vi } from '../../i18n/vi';
import { el } from '../dom';
import { group } from './group';

export interface DisplayChoice {
  current(): DisplayPrefs;
  choose<K extends keyof DisplayPrefs>(key: K, value: DisplayPrefs[K]): void;
  /** The last write of settings.json failed (the change still holds until the game closes). */
  saveFailed(): boolean;
  /** The map style fell back to 2D for this session because the device is too slow (optional: shown as a note). */
  mapSlow?(): boolean;
  subscribe(fn: () => void): () => void;
}

/** A row of one-of-many: its name, then the choices side by side. */
function options<T extends string>(
  label: string,
  ids: readonly T[],
  names: Record<T, string>,
  current: T,
  pick: (id: T) => void,
  key: string,
): HTMLElement {
  return el(
    'div',
    { class: 'settings__toggle', data: { setting: key } },
    label === vi.settings.language ? null : el('span', { class: 'settings__label', text: label }), // its group already says it
    el(
      'div',
      { class: 'settings__choices', attrs: { role: 'radiogroup', 'aria-label': label } },
      ...ids.map((id) =>
        el('button', {
          text: names[id],
          data: { focus: `${key}-${id}` },
          attrs: { type: 'button', role: 'radio', 'aria-checked': String(id === current), 'data-value': id },
          on: { click: () => pick(id) },
        }),
      ),
    ),
  );
}

type ScaleId = `${(typeof HUD_SCALES)[number]}`;

/** The exploration HUD's size: 80 / 100 / 120 %, a row like the others (the radio's value is the number as text). */
function hudScaleRow(prefs: DisplayPrefs, choice: DisplayChoice): HTMLElement {
  const s = vi.settings;
  const ids = HUD_SCALES.map(String) as ScaleId[];
  return options(s.hudScale, ids, s.hudScales, String(prefs.hudScale) as ScaleId, (v) => choice.choose('hudScale', Number(v) as DisplayPrefs['hudScale']), 'hudScale');
}

/** An on / off row: a real switch. */
export function switchRow(key: string, label: string, on: boolean, flip: () => void): HTMLElement {
  return el(
    'div',
    { class: 'settings__toggle settings__toggle--switch', data: { setting: key } },
    el('span', { class: 'settings__label', text: label }),
    el('button', {
      class: 'settings__switch',
      data: { focus: key },
      text: on ? vi.settings.on : vi.settings.off,
      attrs: { type: 'button', role: 'switch', 'aria-checked': String(on), 'aria-label': label },
      on: { click: flip },
    }),
  );
}

const hint = (text: string, cls = '') => el('p', { class: `settings__hint${cls}`, text });

/** The map's group, the display group (`more`: rows of the caller's own that belong there) and the language. */
export function renderDisplaySettings(choice: DisplayChoice, ...more: HTMLElement[]): HTMLElement[] {
  const prefs = choice.current();
  const s = vi.settings;
  return [
    group(
      s.maps,
      { data: { section: 'maps' }, picture: 'ui_icon_adv_map' },
      options(s.mapView, MAP_VIEWS, s.mapViews, prefs.mapView, (v) => choice.choose('mapView', v), 'mapView'),
      options(s.mapQuality, MAP_QUALITIES, s.mapQualities, prefs.mapQuality, (v) => choice.choose('mapQuality', v), 'mapQuality'),
      choice.mapSlow?.() ? hint(s.mapSlow) : null,
      hudScaleRow(prefs, choice),
      hint(s.hudScaleHint),
    ),
    group(
      s.display,
      { data: { section: 'access' }, picture: 'ui_icon_weather_rainbow' },
      options(s.textSize, TEXT_SIZES, s.textSizes, prefs.textSize, (v) => choice.choose('textSize', v), 'textSize'),
      options(s.colorMode, COLOR_MODES, s.colorModes, prefs.colorMode, (v) => choice.choose('colorMode', v), 'colorMode'),
      ...more,
      switchRow('screenShake', s.screenShake, prefs.screenShake, () => choice.choose('screenShake', !prefs.screenShake)),
      hint(s.shakeHint),
      choice.saveFailed() ? hint(s.settingsSaveError, ' settings__hint--error') : null,
    ),
    group(
      s.language,
      { data: { section: 'language' }, picture: 'ui_hud_hub' },
      options(s.language, LANGUAGE_IDS, s.languages, prefs.language, (v) => choice.choose('language', v), 'language'),
      hint(s.languageHint),
    ),
  ];
}
