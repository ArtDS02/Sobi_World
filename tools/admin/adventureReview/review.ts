import * as Phaser from 'phaser';
import { mapPreview } from './mapPreview';
import { actionList, creature } from './creature';
import { base, button, elements, json, select, type Catalog, type Creature, type Host } from './shared';
import type { Votes, Vote } from './votes';
import './review.css';

const url = '/__admin/adventure/review';
const hash = '#/adventure-review/';
let stop: (() => void) | undefined;
let queue = Promise.resolve();
const unsaved = new Map<string, Vote>();
const filters = { zone: '', rank: '', element: '', live: '', query: '' };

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
  const animal = tab === 'species';
  content.innerHTML = `<div class="ar">
    <header><div><small>PHÒNG TRANH · SOBI WORLD</small><h1>Duyệt Adventure</h1></div>
      <nav><a href="${hash}maps">Bản đồ</a><a href="${hash}species">Sinh vật</a></nav>
      <button class="ar-export" disabled>Xuất phiếu ↓</button>
    </header>
    <div class="ar-split"><aside><section class="ar-filter"></section><b class="ar-count"></b><div class="ar-list"></div></aside>
      <article><h2>Đang tải…</h2><div class="ar-stage"></div><div class="ar-line"></div>
        <div class="ar-controls"></div>
        <div class="ar-feedback"><div><strong>Phiếu duyệt</strong><div class="ar-vote"></div><span class="ar-saved"></span></div>
          <textarea maxlength="3000" rows="3" placeholder="Ghi chú chỗ cần chỉnh hoặc điểm nên giữ…" aria-label="Ghi chú"></textarea></div>
        <div class="ar-details"><section class="ar-notes"></section><section class="ar-tests"></section><section class="ar-shots"></section></div>
      </article></div></div>`;
  find('nav a:nth-child(' + (animal ? 2 : 1) + ')').classList.add('ar-active');
  try {
    await queue;
    const [catalog, votes] = await Promise.all([json<Catalog>(base + '../dot-codex-20261220-10/catalog.json'), json<Votes>(url)]);
    if (signal.aborted || !content.isConnected) return;
    for (const [k, v] of unsaved) votes[k] = v;
    const maps = catalog.maps, creatures = catalog.creatures;
    const map = maps.find(m => m.id === rawId) ?? maps[0]!;
    const subject = creatures.find(m => m.id === rawId) ?? creatures[0]!;
    const current = animal ? subject : map;
    if (rawId && filters.query && !current.name.toLowerCase().includes(filters.query.toLowerCase())) filters.query = '';
    const line = find('.ar-line'), list = find('.ar-list'), filter = find('.ar-filter');
    find('h2').textContent = current.name + ' · ' + current.zone;
    const download = find<HTMLButtonElement>('.ar-export');
    download.disabled = false;
    download.onclick = async () => {
      await queue;
      const merged = { ...votes, ...await json<Votes>(url), ...Object.fromEntries(unsaved) };
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([JSON.stringify(merged, null, 2)], { type: 'application/json' }));
      link.download = 'feedback.json'; link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    };
    const listItems = () => {
      list.replaceChildren();
      const rows = animal ? creatures.filter(c =>
        (!filters.zone || c.zone === filters.zone) && (!filters.rank || c.rank === filters.rank) &&
        (!filters.element || elements[c.element] === filters.element) &&
        (!filters.live || c.live === (filters.live === 'Có gameplay'))) : maps;
      const shown = rows.filter(m => (m.name + ' ' + m.id).toLowerCase().includes(filters.query.toLowerCase()));
      find('.ar-count').textContent = shown.length + ' / ' + (animal ? creatures.length + ' loài' : maps.length + ' bản đồ');
      for (const entry of shown) {
        const a = document.createElement('a');
        a.href = hash + (animal ? 'species/' : 'maps/') + entry.id;
        const title = document.createElement('strong'), sub = document.createElement('span');
        title.textContent = entry.name;
        const keys = animal ? actionList(entry.id).map(x => x.key) : [entry.id];
        const fix = keys.filter(k => votes[k]?.status === 'fix').length;
        const good = keys.filter(k => votes[k]?.status === 'ok').length;
        const note = entry.notes.length;
        const tag = 'draft' in entry ? (entry.dev ? 'Trong game · dev' : 'Trong game') :
          elements[entry.element] + ' · ' + (entry.dev ? 'Gameplay dev' : entry.live ? 'Có gameplay' : 'Chưa có gameplay');
        sub.textContent = tag + ' · ' + (fix ? fix + ' cần sửa' : good ? good + '/' + keys.length + ' đạt' : 'Chưa duyệt') + (note ? ' · ' + note + ' lưu ý' : '');
        if (fix) a.classList.add('ar-fix');
        if (entry.id === current.id) a.classList.add('ar-active');
        a.append(title, sub);
        list.append(a);
      }
    };
    const search = document.createElement('input');
    search.placeholder = 'Tìm theo tên hoặc mã';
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
    const note = find<HTMLTextAreaElement>('textarea'), saved = find('.ar-saved');
    let key = '';
    const draw = () => {
      const v = votes[key];
      ok.ariaPressed = String(v?.status === 'ok'); fix.ariaPressed = String(v?.status === 'fix');
      saved.textContent = unsaved.has(key) ? 'Chưa lưu' : v ? 'Đã lưu' : 'Chưa duyệt';
    };
    const save = (status: Vote['status']) => {
      const k = key, value = { status, note: note.value };
      votes[k] = value; unsaved.set(k, value); draw();
      saved.textContent = 'Đang lưu…';
      queue = queue.then(async () => {
        if (unsaved.get(k) !== value) return;
        const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: k, value }), keepalive: true });
        if (!res.ok) throw new Error('Lỗi ghi phiếu');
        if (unsaved.get(k) === value) unsaved.delete(k);
        if (!signal.aborted && k === key) draw();
      }).catch(() => { if (k === key) saved.textContent = 'Chưa lưu · bấm lại hoặc xuất phiếu'; });
    };
    const ok = button('Đạt', () => save('ok')), fix = button('Cần sửa', () => save('fix'));
    find('.ar-vote').append(ok, fix);
    note.oninput = () => save(votes[key]?.status ?? '');
    ok.onclick = () => { save('ok'); listItems(); };
    fix.onclick = () => { save('fix'); listItems(); };
    const vote = (k: string) => {
      key = k; note.value = votes[k]?.note ?? ''; draw();
      const paused = find<HTMLButtonElement>('.ar-controls button');
      const actions = find<HTMLSelectElement>('.ar-act');
      if (animal && actions) {
        find('.ar-feedback strong').textContent = actions.selectedOptions[0]!.text;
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
      vote(map.id);
      const dir = base + map.id + '/web/';
      map.checks.forEach((check, i) => text('.ar-tests', 'N' + (i + 1) + ' · ' + check));
      for (const pic of ['overview', 'gray']) {
        const img = document.createElement('img'); img.alt = pic === 'gray' ? 'Toàn cảnh xám' : 'Toàn cảnh';
        img.src = dir + pic + '.webp'; img.loading = 'lazy';
        find('.ar-shots').append(img);
      }
      const play = document.createElement('a');
      play.textContent = 'Chơi thử';
      play.href = '/index.html?dev&m2d&adventureReview=' + encodeURIComponent(map.id);
      play.target = '_blank';
      play.rel = 'noopener';
      play.title = 'Mở chuyến đi tạm trong game. Đóng thẻ để bỏ chuyến đi.';
      find('.ar-controls').append(play);
      await mapPreview(host, dir, map.connected, map.cells);
    }
  } catch (error) {
    if (!signal.aborted) find('.ar-line').textContent = 'Không mở được bản duyệt · ' + String(error);
  }
}
