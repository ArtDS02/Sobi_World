// Tab inside an open window (spec §10.4): the keys stay in the window on top instead of walking the buttons behind it. One listener for
// every window of the game (popup, dialog): each says so itself with `aria-modal`. The film player keeps its own keys.
const FOCUSABLE = 'button, a[href], input, select, textarea, summary, [tabindex]';

/** Which of `count` places in the window Tab goes to, from `at` (-1: the focus is outside the window); null: the browser's own next step. */
export function trapStep(count: number, at: number, back: boolean): number | null {
  if (count === 0) return null;
  if (at < 0) return back ? count - 1 : 0;
  if (back) return at === 0 ? count - 1 : null;
  return at === count - 1 ? 0 : null;
}

const seen = (e: HTMLElement): boolean => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';

export function bindFocusTrap(doc: Document = document): () => void {
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.altKey) return;
    const top = [...doc.querySelectorAll<HTMLElement>('[aria-modal="true"]')].filter(seen).pop();
    if (!top || top.classList.contains('film')) return;
    const places = [...top.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((n) => n.tabIndex >= 0 && !n.matches(':disabled') && seen(n));
    const to = trapStep(places.length, places.indexOf(doc.activeElement as HTMLElement), e.shiftKey);
    // Something in the window that is no place of Tab (a clicked text) has the focus: the browser goes on from there.
    if (to === null || (top.contains(doc.activeElement) && !places.includes(doc.activeElement as HTMLElement))) return;
    e.preventDefault();
    places[to]!.focus();
  };
  doc.addEventListener('keydown', onKey);
  return () => doc.removeEventListener('keydown', onKey);
}
