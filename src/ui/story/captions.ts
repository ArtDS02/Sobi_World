// The words over a film at a moment: which line, how solid, and the dark band behind it. Pure.
import type { Cutscene } from '../../core/story/content';
import { ease, env } from './painter';

export interface FilmTexts {
  title: string;
  subtitle: string;
  summary: string;
  lines: readonly string[];
}

export interface Caption {
  text: string;
  who: Cutscene['cues'][number]['who'] | null;
  opacity: number;
}

/** The line at second `t`; a variant's line is the storyteller's (no speaker) unless the variant names one. */
export function captionAt(scene: Cutscene, texts: Pick<FilmTexts, 'lines'>, variant: string | null, t: number): Caption | null {
  const i = scene.cues.findIndex((c) => t >= c.from && t <= c.to);
  const cue = scene.cues[i];
  if (!cue) return null;
  const told = scene.variants?.find((v) => v.id === variant);
  const other = told?.lines[String(i)];
  return { text: texts.lines[other ?? cue.line] ?? '', who: other === undefined ? (cue.who ?? null) : (told?.who ?? null), opacity: env(t, cue.from, cue.to, 0.36) };
}

export const bandAt = (scene: Cutscene, t: number): number => env(t, scene.band[0], scene.band[1], 0.72);
export const titleAt = (scene: Cutscene, t: number): number => (scene.titleAt === undefined ? 0 : ease(t, scene.titleAt, scene.titleAt + 1.1) * (1 - ease(t, scene.seconds - 1, scene.seconds)));

/** The start of the picture after `t`; null: this is the last one. */
export const nextShot = (scene: Cutscene, t: number): number | null => scene.shots.find((at) => at > t + 0.1) ?? null;
