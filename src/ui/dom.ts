// Tiny element builder for the framework-free DOM UI.

type Child = Node | string | null | undefined | false;
type Props = {
  class?: string;
  text?: string;
  attrs?: Record<string, string>;
  data?: Record<string, string>;
  on?: Partial<Record<keyof HTMLElementEventMap, (e: Event) => void>>;
};

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Props = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (props.class) node.className = props.class;
  if (props.text !== undefined) node.textContent = props.text;
  for (const [k, v] of Object.entries(props.attrs ?? {})) node.setAttribute(k, v);
  for (const [k, v] of Object.entries(props.data ?? {})) node.dataset[k] = v;
  for (const [type, fn] of Object.entries(props.on ?? {})) if (fn) node.addEventListener(type, fn);
  for (const c of children) if (c) node.append(c);
  return node;
}

/** The node `patch` last put in each host and the markup it was built with (before anything on screen touched it). */
const drawn = new WeakMap<HTMLElement, { node: Element; markup: string }>();

/**
 * Replace children only when the markup changed, so a click is never lost to a 1 s re-render. The new markup is compared with the
 * markup the shown node was built with, not with the live node: inline styles or classes written later by an animation loop (the
 * Adventure's battle stage tweens the fighters every frame) must not make every redraw look like a change.
 */
export function patch(host: HTMLElement, next: HTMLElement | null) {
  const prev = host.firstElementChild;
  if (next === null) {
    drawn.delete(host);
    if (prev) host.replaceChildren();
    return;
  }
  const markup = next.outerHTML;
  const last = drawn.get(host);
  if (prev && (last && last.node === prev ? last.markup : prev.outerHTML) === markup) return;
  const kept = prev && last?.node === prev && last.markup !== markup && samePart(prev, next) ? prev : null;
  if (kept) patchParts(kept, next);
  else host.replaceChildren(next);
  drawn.set(host, { node: kept ?? next, markup });
}

/** How many items at the start and at the end of two lists are the same (the two runs never overlap). */
export function sameEnds<T>(a: readonly T[], b: readonly T[], same: (x: T, y: T) => boolean): { head: number; tail: number } {
  const most = Math.min(a.length, b.length);
  let head = 0;
  while (head < most && same(a[head]!, b[head]!)) head += 1;
  let tail = 0;
  while (tail < most - head && same(a[a.length - 1 - tail]!, b[b.length - 1 - tail]!)) tail += 1;
  return { head, tail };
}

/** Two elements marked `data-parts` with the same tag and attributes: only what differs inside them is replaced. */
const samePart = (a: Node, b: Node): boolean =>
  a instanceof HTMLElement && b instanceof HTMLElement && a.dataset.parts !== undefined && a.cloneNode(false).isEqualNode(b.cloneNode(false));

/**
 * Redraws an element marked `data-parts` child by child: a child whose markup is unchanged stays on screen (nothing of it is laid out
 * or painted again), the others are replaced whole. A kept child keeps its old listeners, so mark only a layer whose children's
 * handlers depend on nothing but their markup (the same rule `patch` has for a whole view).
 */
function patchParts(shown: Element, next: Element) {
  const a = [...shown.childNodes];
  const b = [...next.childNodes];
  const { head, tail } = sameEnds<Node>(a, b, (x, y) => x.isEqualNode(y));
  const old = a.slice(head, a.length - tail);
  const fresh = b.slice(head, b.length - tail);
  if (old.length === fresh.length) {
    old.forEach((o, i) => {
      const f = fresh[i]!;
      if (o.isEqualNode(f)) return;
      if (samePart(o, f)) patchParts(o as Element, f as Element);
      else o.replaceWith(f);
    });
    return;
  }
  const before = a[a.length - tail] ?? null;
  for (const o of old) o.remove();
  for (const f of fresh) shown.insertBefore(f, before);
}

/** `patch`, then the keyboard focus back on the new copy of the control that had it (matched by `data-focus`): a slider or a tab keeps the arrow keys after its own redraw. */
export function patchKeepFocus(host: HTMLElement, next: HTMLElement | null) {
  const had = document.activeElement;
  const key = had instanceof HTMLElement && host.contains(had) ? had.dataset.focus : undefined;
  patch(host, next);
  if (key !== undefined && !had?.isConnected) host.querySelector<HTMLElement>(`[data-focus="${key}"]`)?.focus({ preventScroll: true });
}
