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
    },
  };
  const put = (box: HTMLElement, f: Pick<Frame, 'x' | 'y' | 'w' | 'h'>) => {
    box.style.left = (f.x - view.x) / view.width * 100 + '%'; box.style.top = (f.y - view.y) / view.height * 100 + '%';
    box.style.width = f.w / view.width * 100 + '%'; box.style.height = f.h / view.height * 100 + '%';
  };
  const mode = (on: boolean) => {
    drawing = on;
    layer.classList.toggle('ar-drawing', on);
    pen.ariaPressed = String(on);
    pen.textContent = on ? 'Đang khoanh · bấm để thôi' : '▢ Khoanh khung';
    hint.textContent = on ? 'Kéo chuột trên bản đồ để khoanh. Phím Esc để thôi.' : frames.length ? frames.length + ' khung trên map này' : 'Khoanh chỗ đẹp hoặc chưa đẹp, ghi chú riêng từng khung';
  };
  const light = (f: Frame, on: boolean) => boxes.get(f)?.classList.toggle('ar-lit', on);
  const render = (focus?: Frame) => {
    boxes.clear(); layer.replaceChildren(); list.replaceChildren();
    frames.forEach((f, i) => {
      const box = document.createElement('div'), tag = document.createElement('b');
      tag.textContent = String(i + 1); box.append(tag);
      boxes.set(f, box); put(box, f); layer.append(box);
      const row = document.createElement('div'), no = document.createElement('b'), text = document.createElement('input');
      no.textContent = String(i + 1);
      text.type = 'text'; text.maxLength = MAX_FRAME_NOTE; text.value = f.note; text.placeholder = 'Ghi chú cho khung ' + (i + 1) + '…';
      text.ariaLabel = 'Ghi chú khung ' + (i + 1);
      text.oninput = () => { f.note = text.value; changed(); };
      text.onkeydown = (e) => { if (e.key === 'Enter') text.blur(); };
      const paint = () => {
        box.className = 'ar-frame ar-frame-' + f.kind; row.className = 'ar-frame-row ar-frame-' + f.kind;
        good.ariaPressed = String(f.kind === 'good'); bad.ariaPressed = String(f.kind === 'bad');
      };
      const kind = (k: Frame['kind']) => () => { f.kind = k; paint(); changed(); };
      const good = button('Đẹp', kind('good')), bad = button('Chưa đẹp', kind('bad'));
      const go = button('Tới chỗ này', () => tool.show?.(f.x + f.w / 2, f.y + f.h / 2, f.open));
      const drop = button('Xóa', () => { frames.splice(frames.indexOf(f), 1); changed(); render(); mode(drawing); });
      drop.ariaLabel = 'Xóa khung ' + (i + 1);
      row.onpointerenter = () => light(f, true); row.onpointerleave = () => light(f, false);
      row.append(no, good, bad, text, go, drop);
      paint(); list.append(row);
      if (f === focus) text.focus({ preventScroll: true });
    });
  };
  const pen = button('', () => mode(!drawing));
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
    if (!drawing || e.button !== 0) return;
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
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawing) { cancel(); mode(false); } }, { signal });
  mode(false); render();
  return tool;
}
