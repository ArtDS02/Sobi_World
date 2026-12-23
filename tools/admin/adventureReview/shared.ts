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
/** Which groups of the toolbar are folded, kept while going from one map to the next. */
const folded = new Map<string, boolean>();
/** A titled group of the toolbar, that folds away. */
export function group(title: string, open: boolean, ...items: HTMLElement[]) {
  const box = document.createElement('details'), head = document.createElement('summary'), body = document.createElement('div');
  box.className = 'ar-group'; body.className = 'ar-group-body';
  head.textContent = title;
  box.open = folded.get(title) ?? open;
  box.ontoggle = () => folded.set(title, box.open);
  body.append(...items);
  box.append(head, body);
  return box;
}
export function row(...items: HTMLElement[]) {
  const e = document.createElement('div');
  e.className = 'ar-row'; e.append(...items);
  return e;
}
/** A list with a button on each side to go through it one by one. */
export function stepper(list: HTMLSelectElement) {
  const step = (by: number, label: string, title: string) => {
    const b = button(label, () => {
      list.selectedIndex = (list.selectedIndex + by + list.options.length) % list.options.length;
      list.dispatchEvent(new Event('change'));
    });
    b.title = b.ariaLabel = title;
    return b;
  };
  const e = row(step(-1, '‹', 'Mục trước'), list, step(1, '›', 'Mục sau'));
  e.classList.add('ar-stepper');
  return e;
}
export function chip(label: string, box: HTMLInputElement) {
  const e = document.createElement('label');
  e.className = 'ar-chip'; box.type = 'checkbox';
  e.append(box, label);
  return e;
}
