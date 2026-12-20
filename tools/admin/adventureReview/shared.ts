import type * as Phaser from 'phaser';
import type { Element } from '../../../src/systems/combat/types';

export interface Host {
  stage: HTMLElement; controls: HTMLElement; status: HTMLElement; details: HTMLElement; signal: AbortSignal;
  launch(scene: Phaser.Scene): void;
}
export const base = '/art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09/';
export interface MapEntry { id: string; name: string; zone: string; draft: boolean; dev: boolean; connected: boolean; cells: number[][]; notes: string[]; checks: string[] }
export interface Creature { id: string; name: string; zone: string; rank: string; element: Element; live: boolean; dev: boolean; notes: string[] }
export type Arena = { name: string; path: string };
export type Catalog = { maps: MapEntry[]; creatures: Creature[]; backgrounds: Arena[] };
export async function json<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error('Không đọc được ' + url);
  return response.json();
}
export const elements: Record<Element, string> = {
  NATURE: 'Thiên nhiên', LIGHTNING: 'Sấm', VOID: 'Hư Không', FIRE: 'Lửa', WATER: 'Nước', LIGHT: 'Ánh sáng',
  METAL: 'Kim', DARK: 'Bóng tối', EARTH: 'Đất',
};
export function button(label: string, action: () => void) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = label; b.onclick = action;
  return b;
}
export function select(label: string, items: string[], values = items) {
  const s = document.createElement('select');
  s.setAttribute('aria-label', label);
  items.forEach((v, i) => s.add(new Option(v, values[i])));
  return s;
}
