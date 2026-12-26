// Settings (spec §9.3, §10.4, §12), in groups: the volume sliders, the display, the maps, the language, the keys, the save files
// (export / import / open the folder, backups with restore, start again), credits and version.
import { EFFECTS_VALUES, type SettingKey } from '../../logic/actions/setSetting';
import type { FarmGame } from '../../logic/types';
import { vi } from '../../../../i18n/vi';
import { renderDisplaySettings, switchRow, type DisplayChoice } from '../../../../ui/components/displaySettings';
import { group } from '../../../../ui/components/group';
import { renderKeySettings } from '../../../../ui/components/keySettingsView';
import { renderMixer, type SoundControls } from '../../../../ui/components/soundMixer';
import { el } from '../../../../ui/dom';
import type { KeySettings } from '../../../../ui/world/keySettings';
import type { SettingsVm } from '../settingsVm';

export interface SettingsHandlers {
  exportSave(): void;
  importSave(): void;
  /** Null where the platform has no save folder (browser build). */
  openSaveFolder: (() => void) | null;
  /** Photo album (D9): saves a PNG of the stage; null where the platform cannot. */
  takePhoto: (() => void) | null;
  /** Flips musicOn / sfxOn / reduceMotion in the save. */
  toggle(key: SettingKey, value: boolean): void;
  /** Effects intensity (decision 057, B8). */
  setEffects(value: EffectsValue): void;
  /** Restore one backup (after a confirmation). */
  restore(name: string, label: string): void;
  /** D1: reads the save like loading does and shows what it found. */
  checkSave(): void;
  /** Start a new farm (after two confirmations, PG-4). */
  reset(): void;
}

const button = (text: string, onClick: () => void, variant = '') =>
  el('button', {
    class: `c-button ${variant}`.trim(),
    text,
    attrs: { type: 'button' },
    on: { click: onClick },
  });

type EffectsValue = (typeof EFFECTS_VALUES)[number];

/** Off / Light / Full: one radio group, the arrow keys move inside it like any radio group. */
function effectsChoice(current: EffectsValue, h: SettingsHandlers): HTMLElement[] {
  const s = vi.settings;
  const choices = el(
    'div',
    { class: 'settings__choices', attrs: { role: 'radiogroup', 'aria-label': s.effects, 'aria-describedby': 'settings-effects-hint' } },
    ...EFFECTS_VALUES.map((id) =>
      el('button', {
        text: s.effectsModes[id],
        data: { focus: `effects-${id}` },
        attrs: { type: 'button', role: 'radio', 'aria-checked': String(id === current), tabindex: id === current ? '0' : '-1', 'data-value': id },
        on: { click: () => id !== current && h.setEffects(id) },
      }),
    ),
  );
  choices.addEventListener('keydown', (e) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = EFFECTS_VALUES[(EFFECTS_VALUES.indexOf(current) + step + EFFECTS_VALUES.length) % EFFECTS_VALUES.length]!;
    h.setEffects(next);
  });
  return [
    el('div', { class: 'settings__toggle', data: { setting: 'effects' } }, el('span', { class: 'settings__label', text: s.effects }), choices),
    el('p', { class: 'settings__hint', text: s.effectsHint, attrs: { id: 'settings-effects-hint' } }),
  ];
}

const actions = (...buttons: (HTMLElement | null)[]) => el('div', { class: 'settings__actions' }, ...buttons);
const hint = (text: string) => el('p', { class: 'settings__hint', text });

/** Sound and what the picture does on the left; the maps, the language and the keys on the right; the save files under both. */
export function renderSettingsScreen(
  save: FarmGame,
  vm: SettingsVm,
  h: SettingsHandlers,
  keys?: KeySettings,
  display?: DisplayChoice,
  sound?: SoundControls,
): HTMLElement {
  const s = vi.settings;
  const motion = [
    switchRow('reduceMotion', s.reduceMotion, save.settings.reduceMotion, () => h.toggle('reduceMotion', !save.settings.reduceMotion)),
    ...effectsChoice(save.settings.effects, h),
  ];
  const [maps, access, language] = display ? renderDisplaySettings(display, ...motion) : [null, group(s.display, {}, ...motion), null];
  return el(
    'section',
    { class: 'settings', data: { screen: 'settings' } },
    el(
      'div',
      { class: 'settings__columns' },
      el('div', { class: 'settings__col' }, sound ? group(s.volume.title, { data: { section: 'sound' }, picture: 'ui_icon_sound_on' }, renderMixer(sound), hint(s.volume.hint)) : null, access!),
      el('div', { class: 'settings__col' }, maps!, language!, keys ? renderKeySettings(keys) : null),
    ),
    group(
      s.data,
      { cls: 'settings__data', data: { section: 'data' }, picture: 'ui_hud_collection' },
      el(
        'div',
        { class: 'settings__block' },
        el('h4', { class: 'settings__sub', text: s.saveFile }),
        hint(vm.lastExport),
        actions(
          button(s.export, h.exportSave),
          button(s.import, h.importSave, 'c-button--ghost'),
          h.openSaveFolder ? button(s.openSaveFolder, h.openSaveFolder, 'c-button--ghost') : null,
        ),
        hint(s.saveFolderHint),
      ),
      el(
        'div',
        { class: 'settings__block' },
        el('h4', { class: 'settings__sub', text: s.backups }),
        vm.backupsNote ? hint(vm.backupsNote) : null,
        vm.backupWarning ? el('p', { class: 'settings__warn', attrs: { role: 'status' }, text: vm.backupWarning }) : null,
        vm.backups.length > 0
          ? el(
              'ul',
              { class: 'settings__backups' },
              ...vm.backups.map((b) => el('li', { class: 'settings__backup' }, el('span', { text: b.label }), button(s.restoreBackup, () => h.restore(b.name, b.label), 'c-button--ghost'))),
            )
          : null,
        actions(button(s.checkSave, h.checkSave, 'c-button--ghost')),
        hint(s.checkSaveHint),
      ),
      h.takePhoto ? el('div', { class: 'settings__block' }, el('h4', { class: 'settings__sub', text: s.album }), actions(button(s.takePhoto, h.takePhoto, 'c-button--ghost')), hint(s.albumHint)) : null,
      el('div', { class: 'settings__block' }, el('h4', { class: 'settings__sub', text: s.reset }), actions(button(s.reset, h.reset, 'c-button--danger')), hint(s.resetHint)),
    ),
    group(
      s.credits,
      { cls: 'settings__about', data: { section: 'credits' }, picture: 'ui_icon_happiness', aside: vm.version },
      hint(s.about),
      ...vm.credits.map((c) =>
        c.lines.length > 0
          ? el('details', { class: 'settings__credits' }, el('summary', { text: c.title }), el('ul', {}, ...c.lines.map((line) => el('li', { text: line }))))
          : hint(c.title),
      ),
    ),
  );
}
