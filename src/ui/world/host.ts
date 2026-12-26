// What a world scene (the plaza) needs from the app, and nothing more: the hint over the world and where to go. The
// app implements it (src/app/start.ts); scenes never reach the store or the DOM themselves, so a scene stays a drawing.
import type { Control } from '../../core/settings/keys';
import type { SkyScope } from '../live/skyLook';
import type { EnvState } from './env/envState';

/** The key hint shown near an object: the key (a control) and what it does or why it does not. */
export interface WorldPrompt {
  /** The control that acts; null = nothing to press (a closed door explains itself). */
  control: Control | null;
  title: string;
  lines: string[];
  /** Greyed (a closed door). */
  disabled?: boolean;
  /** Where to show it: the top centre of the thing, in px of the game canvas (absent = the bottom of the screen). */
  anchor?: { x: number; y: number };
}

export interface WorldHost {
  setPrompt(prompt: WorldPrompt | null): void;
  /** Leave for a place: `plaza` or an Area id. */
  go(placeId: string): void;
  /** The game clock (the day's light follows the player's local time). */
  now(): number;
  /** The player asked for less motion: ambient movement stops. */
  reduceMotion(): boolean;
  /** The effects intensity the player chose (decision 057, B8): how much light and how many particles to show. */
  effects(): 'off' | 'light' | 'full';
  /** Season, weather and light of the hour, for the environment kit (ui/world/env). */
  env(): EnvState;
  /** A panel or dialog covers the world: clicks on the world are left alone. */
  paused(): boolean;
  /** An interaction that did nothing (a closed door): the error feedback. */
  denied(): void;
  /**
   * Where the weather overlay shows over Area `place` while it is on screen (fx-polish U2b): `clipBottom` = a line in px of the
   * game canvas, nothing of the weather below it (soft edge above); `suppressed` = no weather at all, tint included; null =
   * everywhere (the default). Call again when the line moves; leaving the Area resets it.
   */
  weatherScope(place: string, scope: SkyScope | null): void;
}
