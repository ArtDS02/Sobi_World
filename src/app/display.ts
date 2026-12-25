// The display settings of GĐ13 (text size, colors, language) wired to the settings store: <html> attributes for the
// stylesheet, and the choice object the settings screen uses.
import type * as Phaser from 'phaser';
import type { SettingsStore } from '../core/settings/settings';
import type { MapLook } from '../areas/adventure/scene/mapLook';
import type { DisplayChoice } from '../ui/components/displaySettings';

/** The map style, quality and effects strength the Adventure's scene reads live. */
export const mapLookOf = (settings: SettingsStore, effects: () => MapLook['effects']) => (): MapLook => ({
  view: settings.getSnapshot().settings.mapView,
  quality: settings.getSnapshot().settings.mapQuality,
  effects: effects(),
});

/** How long the game may settle on the plaza before the painted maps' shaders are made ready in the background. */
const WARM_AFTER_MS = 2500;

/** Makes the painted maps' shaders ready while the player is still at the plaza, so the first expedition opens at once (decision 106). */
export function warmPaintedMaps<V extends { game(): Phaser.Game }>(settings: SettingsStore, view: V): V {
  setTimeout(() => {
    if (settings.getSnapshot().settings.mapView !== 'painted') return;
    void import('../areas/adventure/scene/map2d/shaderPrecompile').then((m) => m.precompileShaders(view.game())).catch(() => undefined);
  }, WARM_AFTER_MS);
  return view;
}

export function createDisplay(settings: SettingsStore, flushSave: () => Promise<void>, reload: () => void, mapSlow?: () => boolean): DisplayChoice {
  const show = () => {
    const prefs = settings.getSnapshot().settings;
    document.documentElement.dataset.textSize = prefs.textSize;
    document.documentElement.dataset.colorMode = prefs.colorMode;
    document.documentElement.dataset.hudScale = String(prefs.hudScale); // the Adventure's exploration HUD size (80 / 100 / 120)
  };
  show();
  settings.subscribe(show);
  return {
    current: () => settings.getSnapshot().settings,
    choose: (key, value) => {
      const changedLanguage = key === 'language' && value !== settings.getSnapshot().settings.language;
      const saved = settings.setDisplay(key, value);
      // The string table is filled once at the start, so a new language needs a fresh start (the save is flushed first).
      if (changedLanguage) void Promise.all([saved, flushSave()]).then(reload);
    },
    ...(mapSlow ? { mapSlow } : {}),
    saveFailed: () => settings.getSnapshot().saveError,
    subscribe: (fn) => settings.subscribe(fn),
  };
}
