// Player settings (ARCHITECTURE core/settings): key bindings, kept in settings.json apart from the
// save. A damaged or hand-edited file never stops the game: whatever is wrong falls back to defaults.
import { z } from 'zod';
import { CONTROLS, DEFAULT_KEYS, DOCK_KEY_FALLBACKS, KEY_SLOTS, validKeys, type Control, type KeyBindings, type KeySlots } from './keys';
import type { SettingsStorage } from './port';
import { DEFAULT_SOUND, soundSchema, type SoundPrefs } from './sound';

export const SETTINGS_VERSION = 1;

/** The two characters the player can walk as: Bi (boy) and So (girl). */
export const CHARACTER_IDS = ['so', 'bi'] as const;
export type CharacterId = (typeof CHARACTER_IDS)[number];
export const DEFAULT_CHARACTER: CharacterId = 'so';

/** Display and language preferences (GĐ13): per device, so they live here and not in the world save. */
export const LANGUAGE_IDS = ['vi', 'en'] as const;
export type LanguageId = (typeof LANGUAGE_IDS)[number];
export const TEXT_SIZES = ['normal', 'large', 'xlarge'] as const;
export type TextSize = (typeof TEXT_SIZES)[number];
export const COLOR_MODES = ['normal', 'easy'] as const;
export type ColorMode = (typeof COLOR_MODES)[number];

/**
 * How an Adventure map is drawn: the painted layered 2D map, the Three.js relief (Forest only) or the classic 2D, and how hard the
 * relief may work (`auto` measures the device).
 */
export const MAP_VIEWS = ['painted', 'relief', 'classic'] as const;
export type MapView = (typeof MAP_VIEWS)[number];
export const MAP_QUALITIES = ['auto', 'full', 'light'] as const;
export type MapQuality = (typeof MAP_QUALITIES)[number];

/** The size of the exploration HUD's clusters, in percent (the Adventure's map screen only). */
export const HUD_SCALES = [80, 100, 120] as const;
export type HudScale = (typeof HUD_SCALES)[number];

export interface DisplayPrefs {
  language: LanguageId;
  textSize: TextSize;
  colorMode: ColorMode;
  /** Off removes the shake of objects after an action; "reduce motion" (in the save) removes all movement. */
  screenShake: boolean;
  mapView: MapView;
  mapQuality: MapQuality;
  hudScale: HudScale;
}

export const DEFAULT_DISPLAY: DisplayPrefs = { language: 'vi', textSize: 'normal', colorMode: 'normal', screenShake: true, mapView: 'painted', mapQuality: 'auto', hudScale: 100 };

export interface GameSettings extends DisplayPrefs {
  version: typeof SETTINGS_VERSION;
  keys: KeyBindings;
  character: CharacterId;
  /** Volume sliders and mutes, per machine like the display choices. */
  sound: SoundPrefs;
}

export const defaultGameSettings = (): GameSettings => ({
  version: SETTINGS_VERSION,
  keys: DEFAULT_KEYS,
  character: DEFAULT_CHARACTER,
  sound: DEFAULT_SOUND,
  ...DEFAULT_DISPLAY,
});

const slot = z.string().min(1).max(40).nullable();
const fileSchema = z.object({
  version: z.number().int().optional(),
  keys: z.record(z.string(), z.tuple([slot, slot])).optional(),
  character: z.enum(CHARACTER_IDS).optional(),
  language: z.enum(LANGUAGE_IDS).optional(),
  textSize: z.enum(TEXT_SIZES).optional(),
  colorMode: z.enum(COLOR_MODES).optional(),
  screenShake: z.boolean().optional(),
  // 'diorama' was the default before the painted maps, written to every file whether chosen or not: it reads as the new default.
  mapView: z.preprocess((v) => (v === 'diorama' ? DEFAULT_DISPLAY.mapView : v), z.enum(MAP_VIEWS).optional()),
  mapQuality: z.enum(MAP_QUALITIES).optional(),
  // A file written before the HUD size existed has none: 100.
  hudScale: z.union([z.literal(80), z.literal(100), z.literal(120)]).default(100).catch(100),
  sound: soundSchema.default(DEFAULT_SOUND),
});

/**
 * Settings from the file's text. Unknown controls are ignored, a missing control keeps its default, and
 * bindings that clash (or leave a control without a key) are replaced by the defaults as a whole.
 */
export function parseSettings(text: string | null): GameSettings {
  if (text === null) return defaultGameSettings();
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return defaultGameSettings();
  }
  const file = fileSchema.safeParse(raw);
  if (!file.success) return defaultGameSettings();
  const keys = { ...DEFAULT_KEYS } as Record<Control, KeySlots>;
  for (const c of CONTROLS) {
    const slots = file.data.keys?.[c];
    if (slots && slots.length === KEY_SLOTS) keys[c] = slots;
  }
  // A file written before "dock" existed: if the player gave its default key to another control, take the next free one
  // instead of throwing away every binding.
  if (!file.data.keys?.dock) {
    const taken = new Set(CONTROLS.filter((c) => c !== 'dock').flatMap((c) => keys[c]));
    const free = DOCK_KEY_FALLBACKS.find((k) => !taken.has(k));
    if (free) keys.dock = [free, null];
  }
  const character = file.data.character ?? DEFAULT_CHARACTER;
  const display: DisplayPrefs = {
    language: file.data.language ?? DEFAULT_DISPLAY.language,
    textSize: file.data.textSize ?? DEFAULT_DISPLAY.textSize,
    colorMode: file.data.colorMode ?? DEFAULT_DISPLAY.colorMode,
    screenShake: file.data.screenShake ?? DEFAULT_DISPLAY.screenShake,
    mapView: file.data.mapView ?? DEFAULT_DISPLAY.mapView,
    mapQuality: file.data.mapQuality ?? DEFAULT_DISPLAY.mapQuality,
    hudScale: file.data.hudScale,
  };
  const { sound } = file.data;
  // Clashing keys fall back to the defaults, but the player's character, display and sound choices are kept.
  return validKeys(keys)
    ? { version: SETTINGS_VERSION, keys, character, sound, ...display }
    : { ...defaultGameSettings(), character, sound, ...display };
}

export const serializeSettings = (s: GameSettings): string => `${JSON.stringify(s, null, 2)}\n`;

export interface SettingsSnapshot {
  settings: GameSettings;
  /** The last write failed; the change stays in memory and the next change writes again. */
  saveError: boolean;
}

/** Settings in memory with the file behind them. */
export function createSettingsStore(storage: SettingsStorage) {
  let snap: SettingsSnapshot = { settings: defaultGameSettings(), saveError: false };
  const subscribers = new Set<(s: SettingsSnapshot) => void>();
  const set = (next: SettingsSnapshot) => {
    snap = next;
    for (const fn of subscribers) fn(snap);
  };
  let queue: Promise<void> = Promise.resolve();

  /** Serialized writes; a failure is reported through `saveError`, never swallowed. */
  const persist = (settings: GameSettings): Promise<void> => {
    queue = queue.then(() =>
      storage.save(serializeSettings(settings)).then(
        () => {
          if (snap.saveError) set({ ...snap, saveError: false });
        },
        () => set({ ...snap, saveError: true }),
      ),
    );
    return queue;
  };

  return {
    getSnapshot: () => snap,
    subscribe(fn: (s: SettingsSnapshot) => void): () => void {
      subscribers.add(fn);
      return () => void subscribers.delete(fn);
    },
    /** Reads the file; a read failure leaves the defaults (the next change writes a fresh file). */
    async init(): Promise<void> {
      const text = await storage.load().catch(() => null);
      set({ settings: parseSettings(text), saveError: false });
    },
    /** Takes new key bindings (already checked by `rebind`) and writes them. */
    setKeys(keys: KeyBindings): Promise<void> {
      if (!validKeys(keys)) return Promise.resolve();
      const settings = { ...snap.settings, keys };
      set({ ...snap, settings });
      return persist(settings);
    },
    /** The character the player walks as (kept in settings.json, not in the world save). */
    setCharacter(character: CharacterId): Promise<void> {
      if (snap.settings.character === character) return Promise.resolve();
      const settings = { ...snap.settings, character };
      set({ ...snap, settings });
      return persist(settings);
    },
    /** One display preference (language, text size, colors, shake); a same-value call writes nothing. */
    setDisplay<K extends keyof DisplayPrefs>(key: K, value: DisplayPrefs[K]): Promise<void> {
      if (snap.settings[key] === value) return Promise.resolve();
      const settings = { ...snap.settings, [key]: value };
      set({ ...snap, settings });
      return persist(settings);
    },
    /** The volume sliders and mutes, written once a slider is let go (not for every step of a drag). */
    setSound(sound: SoundPrefs): Promise<void> {
      const settings = { ...snap.settings, sound };
      set({ ...snap, settings });
      return persist(settings);
    },
    resetKeys(): Promise<void> {
      const settings = { ...snap.settings, keys: DEFAULT_KEYS };
      set({ ...snap, settings });
      return persist(settings);
    },
  };
}

export type SettingsStore = ReturnType<typeof createSettingsStore>;
