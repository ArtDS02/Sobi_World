import { el } from './dom';

export type FoeText = string | readonly (string | { foe: string })[];

/** Let the localized sentence choose word order while tagging only the names. */
export function withFoeNames(format: (name: (foe: string) => string) => string): FoeText;
export function withFoeNames(format: (name: (foe: string) => string) => string | null): FoeText | null;
export function withFoeNames(format: (name: (foe: string) => string) => string | null): FoeText | null {
  const names: string[] = [];
  const text = format((foe) => foe ? `\uE000${names.push(foe) - 1}\uE001` : '');
  if (text === null || !names.length) return text;
  return text.split(/\uE000(\d+)\uE001/).map((part, i) => i % 2 ? { foe: names[Number(part)]! } : part);
}

export function foeTextNodes(text: FoeText): (string | HTMLElement)[] {
  return typeof text === 'string' ? [text] : text.map((part) => typeof part === 'string' ? part : el('span', { class: 'foe-name', text: part.foe }));
}

export function setFoeText(node: HTMLElement, text: FoeText) {
  if (typeof text === 'string') node.textContent = text;
  else node.replaceChildren(...foeTextNodes(text));
}

export function foeTextValue(text: FoeText): string {
  return typeof text === 'string' ? text : text.map((part) => typeof part === 'string' ? part : part.foe).join('');
}
