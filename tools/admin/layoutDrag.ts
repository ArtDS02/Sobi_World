/** Capture one pointer on the stable canvas element, even if a selection redraws its children. */
export function captureLayoutDrag(
  element: HTMLElement,
  start: PointerEvent,
  move: (event: PointerEvent) => void,
  finish: (commit: boolean) => void,
) {
  const id = start.pointerId;
  const events = new AbortController();
  const { signal } = events;
  let moved = false;
  const end = (commit: boolean) => {
    events.abort();
    if (element.hasPointerCapture(id)) element.releasePointerCapture(id);
    if (moved || commit) finish(commit && moved);
  };
  element.setPointerCapture(id);
  element.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    if (!moved && Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < 3) return;
    moved = true;
    move(e);
  }, { signal });
  element.addEventListener('pointerup', (e) => { if (e.pointerId === id) end(true); }, { signal });
  element.addEventListener('pointercancel', (e) => { if (e.pointerId === id) end(false); }, { signal });
  element.addEventListener('lostpointercapture', (e) => { if (e.pointerId === id) end(false); }, { signal });
  element.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    end(false);
  }, { capture: true, signal });
}
