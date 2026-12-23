// The whole Adventure world on one sheet: every map's own picture at its place on the shared grid, numbered and framed in its
// region's colour. A click opens the map's review.
import { arcs, joints, numberOf, regionOf, regions, spots } from './arcs';
import { base, button, type MapEntry } from './shared';
import type { Votes } from './votes';

const el = (tag: string, name: string, text = '') => {
  const e = document.createElement(tag);
  e.className = name; e.textContent = text;
  return e;
};
export function badge(id: string) {
  const b = el('b', 'ar-no', String(numberOf(id)));
  b.style.setProperty('--zone', regionOf(id)?.color ?? '#555');
  return b;
}

export function worldMap(root: HTMLElement, maps: MapEntry[], votes: Votes, hash: string) {
  const width = Math.max(...spots.map((s) => s.x + s.cols)), height = Math.max(...spots.map((s) => s.y + s.rows));
  const legend = el('div', 'ar-arcs');
  for (const arc of arcs) {
    const card = el('section', 'ar-arc');
    const own = regions.filter((r) => r.arc === arc);
    card.append(el('h3', '', 'Arc ' + arc + (own.length > 1 ? ' · chọn thứ tự' : '')));
    for (const r of own) {
      const row = el('div', 'ar-arc-zone');
      row.style.setProperty('--zone', r.color);
      const done = r.maps.filter((id) => votes[id]?.status || votes[id]?.frames).length;
      row.append(el('strong', '', r.name), el('span', '', 'Map ' + numberOf(r.maps[0]!) + '–' + numberOf(r.maps.at(-1)!) + ' · đã xem ' + done + '/' + r.maps.length),
        el('span', '', r.entry), el('em', '', r.theme));
      row.onpointerenter = () => sheet.querySelectorAll<HTMLElement>('.ar-spot').forEach((s) => s.classList.toggle('ar-dim', !r.maps.includes(s.dataset.id!)));
      row.onpointerleave = () => sheet.querySelectorAll('.ar-dim').forEach((s) => s.classList.remove('ar-dim'));
      card.append(row);
    }
    legend.append(card);
  }

  const view = el('div', 'ar-world'), sheet = el('div', 'ar-sheet');
  view.tabIndex = 0;
  view.append(sheet);
  const place = (e: HTMLElement, x: number, y: number, w?: number, h?: number) => {
    for (const [k, v] of Object.entries({ x, y, w, h })) if (v !== undefined) e.style.setProperty('--' + k, String(v));
  };
  place(sheet, 0, 0, width, height);
  for (const s of spots) {
    const map = maps.find((m) => m.id === s.id), region = regionOf(s.id);
    if (!map || !region) continue;
    const status = votes[s.id]?.status;
    const a = el('a', 'ar-spot' + (status ? ' ar-is-' + status : '')) as HTMLAnchorElement;
    a.href = hash + 'maps/' + s.id; a.dataset.id = s.id;
    a.title = numberOf(s.id) + ' · ' + map.name + ' · Arc ' + region.arc + ' · ' + region.name;
    a.style.setProperty('--zone', region.color);
    place(a, s.x, s.y, s.cols, s.rows);
    const img = document.createElement('img');
    img.src = base + s.id + '/web/overview.webp'; img.alt = ''; img.loading = 'lazy'; img.draggable = false;
    const name = el('span', 'ar-spot-name');
    name.append(badge(s.id), el('span', 'ar-spot-text', map.name), (status === 'ok' ? ' ✓' : status === 'fix' ? ' ✎' : '') + (votes[s.id]?.frames ? ' ▢' + votes[s.id]!.frames!.length : ''));
    a.append(img, name);
    sheet.append(a);
  }
  for (const j of joints) { const dot = el('i', 'ar-joint'); place(dot, j.x, j.y); sheet.append(dot); }
  const low = spots.filter((s) => s.under), under = el('div', 'ar-under', 'Tầng dưới đất');
  place(under, 0, Math.min(...low.map((s) => s.y)));
  sheet.append(under);

  let zoom = 1;
  const fit = () => { sheet.style.setProperty('--s', String(Math.max(0.6, (view.clientWidth - 24) / width) * zoom)); };
  const scale = (next: number) => {
    const before = zoom, cx = view.scrollLeft + view.clientWidth / 2, cy = view.scrollTop + view.clientHeight / 2;
    zoom = Math.min(5, Math.max(1, next)); fit();
    view.scrollTo(cx * zoom / before - view.clientWidth / 2, cy * zoom / before - view.clientHeight / 2);
    label.textContent = Math.round(zoom * 100) + '%';
  };
  const tools = el('div', 'ar-controls'), label = el('span', '', '100%');
  tools.append(button('−', () => scale(zoom / 1.4)), label, button('+', () => scale(zoom * 1.4)), button('Vừa khung', () => scale(1)),
    el('span', 'ar-line', 'Bấm vào map để duyệt · Rê vào tên khu để làm nổi khu đó · Chấm vàng là chỗ hai map nối nhau'));
  root.append(legend, tools, view);
  // Drag to pan; a drag does not open the map under the pointer.
  let from: { x: number; y: number; left: number; top: number } | null = null, moved = false;
  view.onpointerdown = (e) => { from = { x: e.clientX, y: e.clientY, left: view.scrollLeft, top: view.scrollTop }; moved = false; };
  view.onpointermove = (e) => {
    if (!from || !e.buttons) return;
    if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 5) moved = true;
    if (moved) view.scrollTo(from.left - e.clientX + from.x, from.top - e.clientY + from.y);
  };
  view.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } from = null; }, true);
  view.ondragstart = (e) => e.preventDefault();
  const watch = new ResizeObserver(fit);
  watch.observe(view);
  fit();
  return () => watch.disconnect();
}
