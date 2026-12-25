// Framed notes on a map: drag a box over the picture, say whether that part is good or not, and write why. The boxes are kept
// in map px (the pack's own size), so they stay on their spot whatever the camera shows, and can be read back later.
import { button } from './shared';
import { MAX_FRAME_NOTE, MAX_FRAMES, type Frame } from './votes';

export interface View { x: number; y: number; width: number; height: number }
export interface FrameTool {
  /** Called every rendered frame with what the camera shows, in map px. */
  sync(view: View): void;
  /** Set by the map preview: brings a spot into view. */
  show?: (x: number, y: number, open: boolean) => void;
  /** Set by the map preview: whether chests, gates and exits are shown opened. */
  opened?: () => boolean;
}

export function frameTool(stage: HTMLElement, panel: HTMLElement, size: () => { width: number; height: number } | undefined, frames: Frame[], changed: () => void, signal: AbortSignal): FrameTool {
  const layer = document.createElement('div'), list = document.createElement('div'), bar = document.createElement('div'), hint = document.createElement('span');
  layer.className = 'ar-frames-layer'; list.className = 'ar-frames'; bar.className = 'ar-frames-bar';
  let view: View = { x: 0, y: 0, width: 1, height: 1 }, drawing = false;
  const boxes = new Map<Frame, HTMLElement>();
  const tool: FrameTool = {
    sync(next) {
      if (next.x === view.x && next.y === view.y && next.width === view.width && next.height === view.height) return;
      view = { x: next.x, y: next.y, width: next.width, height: next.height };
      for (const [f, box] of boxes) put(box, f);
      placeCard();
    },
  };
  const put = (box: HTMLElement, f: Pick<Frame, 'x' | 'y' | 'w' | 'h'>) => {
    box.style.left = (f.x - view.x) / view.width * 100 + '%'; box.style.top = (f.y - view.y) / view.height * 100 + '%';
    box.style.width = f.w / view.width * 100 + '%'; box.style.height = f.h / view.height * 100 + '%';
  };
  const mode = (on: boolean) => {
    drawing = on;
    if (on) openNote(null);
    layer.classList.toggle('ar-drawing', on);
    pen.ariaPressed = String(on);
    pen.textContent = on ? 'Đang khoanh… (Esc để thôi)' : '▢ Khoanh khung (F)';
    hint.textContent = on ? 'Kéo chuột trên bản đồ để khoanh.' : frames.length ? 'Bấm số để mở ghi chú, bấm lại để thu gọn.' : 'Khoanh chỗ đẹp hoặc chưa đẹp rồi ghi chú riêng.';
  };
  /** The note of the open frame: a card beside it, folded back into its numbered bubble when done. */
  let openFrame: Frame | null = null, card: HTMLElement | null = null;
  const placeCard = () => {
    if (!openFrame || !card) return;
    const f = openFrame, w = layer.clientWidth, h = layer.clientHeight, sx = w / view.width, sy = h / view.height;
    const left = (f.x - view.x) * sx, right = left + f.w * sx, top = (f.y - view.y) * sy, bottom = top + f.h * sy;
    card.hidden = right < 0 || left > w || bottom < 0 || top > h;
    const cw = card.offsetWidth, ch = card.offsetHeight, clamp = (v: number, max: number) => Math.max(6, Math.min(max - 6, v));
    const x = right + 8 + cw < w ? right + 8 : left - 8 - cw > 0 ? left - 8 - cw : right - cw - 8;
    card.style.left = clamp(x, w - cw) + 'px'; card.style.top = clamp(top, h - ch) + 'px';
  };
  const openNote = (f: Frame | null) => {
    card?.remove();
    card = null; openFrame = f;
    for (const [other, box] of boxes) box.classList.toggle('ar-lit', other === f);
    if (!f) return;
    const n = frames.indexOf(f) + 1, text = document.createElement('textarea'), head = document.createElement('div'), foot = document.createElement('div');
    card = document.createElement('div');
    text.rows = 2; text.maxLength = MAX_FRAME_NOTE; text.value = f.note; text.placeholder = 'Ghi chú cho khung ' + n + '…';
    text.ariaLabel = 'Ghi chú khung ' + n;
    text.oninput = () => { f.note = text.value; label(f); changed(); placeCard(); };
    const paint = () => {
      card!.className = 'ar-card ar-frame-' + f.kind;
      good.ariaPressed = String(f.kind === 'good'); bad.ariaPressed = String(f.kind === 'bad');
    };
    const kind = (k: Frame['kind']) => () => { f.kind = k; paint(); label(f); changed(); };
    const good = button('Đẹp', kind('good')), bad = button('Chưa đẹp', kind('bad'));
    const drop = button('Xóa', () => {
      if (drop.dataset.sure === undefined) { drop.dataset.sure = ''; drop.textContent = 'Bấm lại để xóa'; return; }
      frames.splice(frames.indexOf(f), 1); changed(); render(); mode(drawing);
    });
    drop.className = 'ar-drop';
    head.append(good, bad); foot.append(drop, button('Thu gọn', () => openNote(null)));
    card.append(head, text, foot);
    paint(); layer.append(card); placeCard();
    text.focus({ preventScroll: true });
  };
  const bubbles = new Map<Frame, HTMLButtonElement[]>();
  const label = (f: Frame) => {
    boxes.get(f)!.className = 'ar-frame ar-frame-' + f.kind + (f === openFrame ? ' ar-lit' : '');
    for (const b of bubbles.get(f)!) {
      b.className = 'ar-bubble ar-frame-' + f.kind + (f.note.trim() ? ' ar-noted' : '');
      b.title = f.note.trim() || 'Chưa có ghi chú';
    }
  };
  const render = (focus?: Frame) => {
    openNote(null);
    boxes.clear(); bubbles.clear(); layer.replaceChildren(); list.replaceChildren();
    frames.forEach((f, i) => {
      const box = document.createElement('div'), n = String(i + 1);
      const onMap = button(n, () => openNote(f === openFrame ? null : f));
      const inList = button(n, () => { tool.show?.(f.x + f.w / 2, f.y + f.h / 2, f.open); openNote(f); });
      onMap.ariaLabel = 'Ghi chú khung ' + n; inList.ariaLabel = 'Tới khung ' + n;
      box.append(onMap); layer.append(box); list.append(inList);
      boxes.set(f, box); bubbles.set(f, [onMap, inList]);
      put(box, f); label(f);
    });
    if (focus) openNote(focus);
  };
  const pen = button('', () => mode(!drawing));
  pen.classList.add('ar-pen');
  bar.append(pen, hint);
  panel.append(bar, list);
  stage.append(layer);

  const at = (e: PointerEvent) => {
    const r = layer.getBoundingClientRect(), limit = size() ?? { width: Infinity, height: Infinity };
    const inside = (v: number, max: number) => Math.min(max, Math.max(0, v));
    return { x: inside(view.x + (e.clientX - r.left) / r.width * view.width, limit.width), y: inside(view.y + (e.clientY - r.top) / r.height * view.height, limit.height) };
  };
  let start: { x: number; y: number } | null = null, ghost: HTMLElement | null = null;
  const between = (a: { x: number; y: number }, b: { x: number; y: number }) =>
    ({ x: Math.round(Math.min(a.x, b.x)), y: Math.round(Math.min(a.y, b.y)), w: Math.round(Math.abs(a.x - b.x)), h: Math.round(Math.abs(a.y - b.y)) });
  const cancel = () => { start = null; ghost?.remove(); ghost = null; };
  layer.onpointerdown = (e) => {
    if (!drawing || e.button !== 0 || e.target !== layer) return;
    if (frames.length >= MAX_FRAMES) { hint.textContent = 'Mỗi map tối đa ' + MAX_FRAMES + ' khung'; return; }
    e.preventDefault();
    layer.setPointerCapture(e.pointerId);
    start = at(e);
    ghost = document.createElement('div'); ghost.className = 'ar-frame ar-frame-new';
    put(ghost, between(start, start)); layer.append(ghost);
  };
  layer.onpointermove = (e) => { if (start && ghost) put(ghost, between(start, at(e))); };
  layer.onpointercancel = cancel;
  layer.onpointerup = (e) => {
    if (!start) return;
    const area = between(start, at(e));
    cancel();
    if (area.w < 12 || area.h < 12) return; // a click, not a box
    const f: Frame = { ...area, kind: 'bad', note: '', open: tool.opened?.() ?? false };
    frames.push(f); mode(false); render(f); changed();
  };
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (drawing) { cancel(); mode(false); } else openNote(null); }
    const typing = e.target instanceof HTMLTextAreaElement || (e.target instanceof HTMLInputElement && e.target.type !== 'checkbox');
    if (e.code === 'KeyF' && !typing && !e.repeat && !e.ctrlKey && !e.altKey && !e.metaKey) mode(!drawing);
  }, { signal });
  // A click on the map itself folds the open note.
  stage.addEventListener('pointerdown', (e) => { if (e.target instanceof HTMLCanvasElement) openNote(null); }, { signal });
  const watch = new ResizeObserver(placeCard);
  watch.observe(layer);
  signal.addEventListener('abort', () => watch.disconnect());
  mode(false); render();
  return tool;
}
