import * as Phaser from 'phaser';
import { mapPreview } from './mapPreview';
import { actionList, creature } from './creature';
import { base, button, elements, group, json, row, select, type Catalog, type Creature, type Host, type MapEntry } from './shared';
import type { Frame, Votes, Vote } from './votes';
import { mapOrder, numberOf, regionNamed, regionOf, regions, spots } from './arcs';
import { frameTool } from './frames';
import { badge, worldMap } from './world';
import './review.css';

const url = '/__admin/adventure/review';
const hash = '#/adventure-review/';
let stop: (() => void) | undefined;
let queue = Promise.resolve();
const unsaved = new Map<string, Vote>();
window.addEventListener('beforeunload', (e) => { if (unsaved.size) e.preventDefault(); });
/** Map px per tile, as in the packs. */
const TILE = 40;
const regionSize = (id: string) => spots.find(s => s.id === id);
const filters = { zone: '', rank: '', element: '', live: '', query: '' };

function exportVotes(download: HTMLButtonElement, votes: Votes) {
  download.disabled = false;
  download.onclick = async () => {
    await queue;
    const merged = { ...votes, ...await json<Votes>(url), ...Object.fromEntries(unsaved) };
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(merged, null, 2)], { type: 'application/json' }));
    link.download = 'feedback.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  };
}

export async function review(content: HTMLElement) {
  stop?.();
  const controller = new AbortController();
  const { signal } = controller;
  let game: Phaser.Game | undefined;
  stop = () => { controller.abort(); game?.destroy(true); };
  window.addEventListener('hashchange', () => controller.abort(), { once: true, signal });
  signal.addEventListener('abort', () => { game?.destroy(true); game = undefined; });
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => content.querySelector<T>(selector)!;
  const [tab, rawId, phase, act] = location.hash.slice(hash.length).split('/');
  const animal = tab === 'species', world = tab === 'world';
  content.innerHTML = `<div class="ar">
    <header><nav><a href="${hash}world">Bản đồ lớn</a><a href="${hash}maps">Bản đồ</a><a href="${hash}species">Sinh vật</a></nav>
      <button class="ar-export" disabled>Xuất phiếu ↓</button>
    </header>
    <div class="ar-split"><aside><section class="ar-filter"></section><b class="ar-count"></b><div class="ar-list"></div></aside>
      <article><div class="ar-stage"></div><div class="ar-line"></div>
        <div class="ar-details"></div>
      </article>
      <div class="ar-tools"><div class="ar-top"><h2>Đang tải…</h2></div>
        <div class="ar-feedback"><div class="ar-feedback-head"><strong>Phiếu duyệt</strong><span class="ar-saved"></span></div><div class="ar-vote"></div>
          <details class="ar-note"><summary></summary><textarea maxlength="3000" rows="3" placeholder="Ghi chú chung…" aria-label="Ghi chú chung"></textarea></details></div>
        <div class="ar-frames-panel"></div><div class="ar-controls"></div></div></div></div>`;
  find('nav a:nth-child(' + (world ? 1 : animal ? 3 : 2) + ')').classList.add('ar-active');
  try {
    await queue;
    const [catalog, votes] = await Promise.all([json<Catalog>(base + '../dot-codex-20261220-10/catalog.json'), json<Votes>(url)]);
    if (signal.aborted || !content.isConnected) return;
    for (const [k, v] of unsaved) votes[k] = v;
    const maps = [...catalog.maps].sort((a, b) => mapOrder.indexOf(a.id) - mapOrder.indexOf(b.id));
    const creatures = catalog.creatures;
    const download = find<HTMLButtonElement>('.ar-export');
    exportVotes(download, votes);
    if (world) {
      const root = document.createElement('div');
      find('.ar-split').replaceWith(root);
      signal.addEventListener('abort', worldMap(root, maps, votes, hash));
      return;
    }
    const map = maps.find(m => m.id === rawId) ?? maps[0]!;
    const subject = creatures.find(m => m.id === rawId) ?? creatures[0]!;
    const current = animal ? subject : map;
    if (rawId && filters.query && !current.name.toLowerCase().includes(filters.query.toLowerCase())) filters.query = '';
    const line = find('.ar-line'), list = find('.ar-list'), filter = find('.ar-filter');
    const regionFor = (entry: { id: string; zone: string }) => animal ? regionNamed(entry.zone) : regionOf(entry.id);
    const place = regionFor(current), heading = find('h2');
    const arcLine = document.createElement('small');
    arcLine.className = 'ar-place';
    arcLine.textContent = place ? 'Arc ' + place.arc + ' · ' + place.name : 'Arc cuối · The Hollow';
    heading.textContent = current.name;
    if (!animal) heading.prepend(badge(current.id));
    heading.after(arcLine);
    find('.ar-tools').style.setProperty('--zone', place?.color ?? '#555');
    const notes = document.createElement('section'), tests = document.createElement('section'), shots = document.createElement('section');
    notes.className = 'ar-notes'; tests.className = 'ar-tests'; shots.className = 'ar-shots';
    find('.ar-details').append(group('Ảnh đối chiếu', animal, shots), group('Lưu ý kỹ thuật' + (current.notes.length ? ' · ' + current.notes.length : ''), animal, notes, tests));
    const rank = (entry: { id: string; zone: string }) => (regions.indexOf(regionFor(entry)!) + regions.length + 1) % (regions.length + 1);
    const inOrder: (MapEntry | Creature)[] = [...(animal ? creatures : maps)].sort((a, b) => rank(a) - rank(b));
    const beside = (by: number, sign: string, title: string) => {
      const other = inOrder[(inOrder.indexOf(current) + by + inOrder.length) % inOrder.length]!, a = document.createElement('a');
      a.className = 'ar-button'; a.href = hash + (animal ? 'species/' : 'maps/') + other.id;
      a.textContent = by < 0 ? sign + ' ' + other.name : other.name + ' ' + sign; a.title = title + ': ' + other.name;
      return a;
    };
    const beyond = row(beside(-1, '‹', 'Trước'), beside(1, '›', 'Sau'));
    beyond.classList.add('ar-beside');
    find('.ar-top').append(beyond);
    const listItems = () => {
      list.replaceChildren();
      const rows = animal ? creatures.filter(c =>
        (!filters.zone || c.zone === filters.zone) && (!filters.rank || c.rank === filters.rank) &&
        (!filters.element || elements[c.element] === filters.element) &&
        (!filters.live || c.live === (filters.live === 'Có gameplay'))) : maps;
      const shown = [...rows].filter(m => (m.name + ' ' + m.id).toLowerCase().includes(filters.query.toLowerCase()) || (!animal && filters.query === String(numberOf(m.id))))
        .sort((a, b) => rank(a) - rank(b));
      let last: string | undefined;
      find('.ar-count').textContent = shown.length + ' / ' + (animal ? creatures.length + ' loài' : maps.length + ' bản đồ');
      for (const entry of shown) {
        const region = regionFor(entry), name = region ? 'Arc ' + region.arc + ' · ' + region.name : 'Arc cuối · The Hollow';
        const color = region?.color ?? '#555';
        if (name !== last) {
          const head = document.createElement('h3');
          head.textContent = last = name; head.style.setProperty('--zone', color);
          list.append(head);
        }
        const a = document.createElement('a');
        a.style.setProperty('--zone', color);
        a.href = hash + (animal ? 'species/' : 'maps/') + entry.id;
        const title = document.createElement('strong'), sub = document.createElement('span');
        title.textContent = entry.name;
        if (!animal) title.prepend(badge(entry.id));
        const keys = animal ? actionList(entry.id).map(x => x.key) : [entry.id];
        const fix = keys.filter(k => votes[k]?.status === 'fix').length;
        const good = keys.filter(k => votes[k]?.status === 'ok').length;
        const note = entry.notes.length;
        const tag = 'draft' in entry ? (entry.dev ? 'Trong game · dev' : 'Trong game') :
          elements[entry.element] + ' · ' + (entry.dev ? 'Gameplay dev' : entry.live ? 'Có gameplay' : 'Chưa có gameplay');
        sub.textContent = tag + ' · ' + (fix ? fix + ' cần sửa' : good ? good + '/' + keys.length + ' đạt' : 'Chưa duyệt') + (votes[entry.id]?.frames ? ' · ' + votes[entry.id]!.frames!.length + ' khung' : '') + (note ? ' · ' + note + ' lưu ý' : '');
        if (fix) a.classList.add('ar-fix');
        if (entry.id === current.id) a.classList.add('ar-active');
        a.append(title, sub);
        list.append(a);
      }
    };
    const search = document.createElement('input');
    search.placeholder = animal ? 'Tìm theo tên hoặc mã' : 'Tìm theo số, tên hoặc mã';
    search.type = 'search'; search.value = filters.query;
    search.oninput = () => { filters.query = search.value; listItems(); };
    filter.append(search);
    if (animal) {
      const choose = (field: 'zone' | 'rank' | 'element' | 'live', label: string, value: (item: Creature) => string) => {
        const names = [...new Set(creatures.map(value))];
        const picker = select(label, [label, ...names], ['', ...names]);
        picker.value = filters[field];
        picker.onchange = () => { filters[field] = picker.value; listItems(); };
        filter.append(picker);
      };
      choose('zone', 'Mọi vùng', c => c.zone);
      choose('rank', 'Mọi hạng', c => c.rank);
      choose('element', 'Mọi hệ', c => elements[c.element]);
      choose('live', 'Gameplay', c => c.live ? 'Có gameplay' : 'Chưa có gameplay');
    }
    listItems();
    const active = list.querySelector<HTMLElement>('.ar-active');
    if (active) list.scrollTop = active.offsetTop - list.clientHeight / 3;
    const note = find<HTMLTextAreaElement>('.ar-feedback textarea'), saved = find('.ar-saved'), bubble = find<HTMLDetailsElement>('.ar-note');
    let key = '', frames: Frame[] = [];
    const draw = () => {
      find('.ar-note summary').textContent = '💬 ' + (note.value.trim() || 'Thêm ghi chú chung');
      const v = votes[key];
      ok.ariaPressed = String(v?.status === 'ok'); fix.ariaPressed = String(v?.status === 'fix');
      saved.textContent = unsaved.has(key) ? 'Chưa lưu' : v ? 'Đã lưu' : 'Chưa duyệt';
    };
    const save = (status: Vote['status']) => {
      const k = key, value: Vote = { status, note: note.value, ...(frames.length && { frames: frames.map(f => ({ ...f })) }) };
      votes[k] = value; unsaved.set(k, value); draw();
      saved.textContent = 'Đang lưu…';
      queue = queue.then(async () => {
        if (unsaved.get(k) !== value) return;
        const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: k, value }), keepalive: true });
        // Read the answer to its end: an unread one keeps its share of the browser's 64 KB for keepalive requests, and after some
        // fifty saves every later one fails.
        await res.text();
        if (!res.ok) throw new Error('Lỗi ghi phiếu');
        if (unsaved.get(k) === value) unsaved.delete(k);
        if (!signal.aborted && k === key) draw();
      }).catch(() => {
        if (k === key) saved.textContent = 'Chưa lưu · đang thử lại…';
        setTimeout(() => { if (unsaved.get(k) === value && !signal.aborted) save(value.status); }, 3000);
      });
    };
    const ok = button('Đạt', () => save('ok')), fix = button('Cần sửa', () => save('fix'));
    find('.ar-vote').append(ok, fix);
    note.oninput = () => save(votes[key]?.status ?? '');
    ok.onclick = () => { save('ok'); listItems(); };
    fix.onclick = () => { save('fix'); listItems(); bubble.open = true; };
    const vote = (k: string) => {
      key = k; note.value = votes[k]?.note ?? ''; draw();
      const paused = find<HTMLButtonElement>('.ar-pause');
      const actions = find<HTMLSelectElement>('.ar-act');
      if (animal && actions) {
        find('.ar-feedback strong').textContent = 'Phiếu · ' + actions.selectedOptions[0]!.text;
        history.replaceState(null, '', hash + 'species/' + subject.id + '/' + k);
        note.onfocus = () => { if (paused?.textContent === 'Tạm dừng') paused.click(); };
      }
    };
    const text = (parent: string, value: string) => {
      const p = document.createElement('p'); p.textContent = value; find(parent).append(p);
    };
    if (animal) text('.ar-notes', subject.rank + ' · ' + elements[subject.element] + ' · ' + (subject.dev ? 'Có gameplay · thử trong chế độ dev' : subject.live ? 'Có gameplay' : 'Chưa có gameplay'));
    for (const info of current.notes) text('.ar-notes', info);
    const stage = find('.ar-stage');
    const host: Host = { stage, controls: find('.ar-controls'), status: line, details: find('.ar-details'), signal,
      launch(scene) {
        game = new Phaser.Game({ type: Phaser.WEBGL, width: 1600, height: 900, parent: stage, scene,
          backgroundColor: '#16141c', banner: false, audio: { noAudio: true }, input: { keyboard: false },
          render: { preserveDrawingBuffer: true }, scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH } });
      },
    };
    if (animal) {
      creature(host, subject, catalog.backgrounds, phase + '/' + act, vote);
      if (subject.live && !subject.dev) {
        text('.ar-notes', 'Trận Electron · Nghỉ, dùng kỹ năng và bị đánh. Loài chỉ đánh vật lý không hiện vòng.');
        for (const [kind, label] of [['idle', 'Nghỉ'], ['cast', 'Kỹ năng'], ['hurt', 'Bị đánh']] as const) {
          const img = document.createElement('img'); img.alt = label; img.loading = 'lazy';
          img.src = base + 'tran/proof/' + subject.id + '-' + kind + '.webp';
          const link = document.createElement('a'); link.href = img.src; link.target = '_blank';
          link.append(img); find('.ar-shots').append(link);
        }
      }
    }
    else {
      frames = (votes[map.id]?.frames ?? []).map(f => ({ ...f }));
      vote(map.id);
      const tool = frameTool(stage, find('.ar-frames-panel'), () => ({ width: (regionSize(map.id)?.cols ?? 0) * TILE, height: (regionSize(map.id)?.rows ?? 0) * TILE }), frames,
        () => { save(votes[key]?.status ?? ''); listItems(); }, signal);
      const dir = base + map.id + '/web/';
      map.checks.forEach((check, i) => text('.ar-tests', 'N' + (i + 1) + ' · ' + check));
      for (const pic of ['overview', 'gray']) {
        const img = document.createElement('img'); img.alt = pic === 'gray' ? 'Toàn cảnh xám' : 'Toàn cảnh';
        img.src = dir + pic + '.webp'; img.loading = 'lazy';
        find('.ar-shots').append(img);
      }
      const play = document.createElement('a');
      play.textContent = '▶ Chơi thử'; play.className = 'ar-button ar-play';
      play.href = '/index.html?dev&m2d&adventureReview=' + encodeURIComponent(map.id);
      play.target = '_blank';
      play.rel = 'noopener';
      play.title = 'Mở chuyến đi tạm trong game. Đóng thẻ để bỏ chuyến đi.';
      beyond.after(play);
      await mapPreview(host, dir, map.connected, map.cells, tool);
    }
  } catch (error) {
    if (!signal.aborted) find('.ar-line').textContent = 'Không mở được bản duyệt · ' + String(error);
  }
}
