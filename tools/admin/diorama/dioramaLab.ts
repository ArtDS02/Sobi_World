// Admin "Diorama map": the diorama renderer (src/areas/adventure/scene/diorama/) on any of the six Forest maps, to review it before it
// is in the game. Walk with WASD / arrows (the game's own `walkableOf` + `stepCharacter`, labDriver.ts); map, time of day, quality and
// wind switch live; the review points of the map's contract put the party where the comparison shots are taken; the simulation buttons
// put the groups to sleep, defeat them, make them golden, open the chests; exits and gates start shut (a fresh save) and open on a switch. Reads the game's content; writes nothing.
// `#/diorama-lab?geo=1&cover=A|B` builds the code-built geometry (docs/agent-loop/forest-3d/design.md); key G shows the grid of what blocks.
// `#/diorama-lab?turntable=1` shows the turntable of the code-built object kit instead (turntableLab.ts, loaded only then).
// `#/diorama-lab?kitsheet=1` shows the kit sheets (kitSheet.ts, design4.md §A4).
import { MAPS } from '../../../src/areas/adventure/logic/config/content';
import { CONTRACT_IDS, reviewSpots } from '../../../src/areas/adventure/scene/diorama/contracts';
import { DioramaView, type ViewOpts } from '../../../src/areas/adventure/scene/diorama/dioramaView';
import { loadArt } from './artResolver';
import { LabDriver } from './labDriver';
import * as THREE from 'three';
import { crownBoxes } from './crownBoxes';
import { landmarkBox } from './landmarkBox';
import { LAB_TEAM, labState } from './labState';
import '../rigLab.css';
import './diorama.css';

/** What the screenshot scripts reach through `window.diorama`. */
export interface LabHandle {
  readonly ready: boolean;
  readonly fps: number;
  /** Real frame times (ms) since the last call: count, mean, 99th percentile and slowest; the record starts over. */
  frameTimes(): { n: number; mean: number; p99: number; max: number };
  readonly mapId: string;
  setOpts(o: ViewOpts): void;
  /** Draw calls, triangles and live objects of the last frame (for the FPS profile). */
  stats(): { calls: number; triangles: number; meshes: number; cover: number };
  goto(x: number, y: number): void;
  /** Shows or hides the grid of what blocks (key G); returns whether it shows. */
  grid(on: boolean): boolean;
  /** The graphics card's name. */
  gpu(): string;
  /** Shifts the camera `dx` tiles sideways (the parallax shot; 0 back). */
  pan(dx: number): void;
  /** Stops the clock (frames still draw, dt 0) or lets it run; `advance` runs it `s` seconds on in 1/60 s steps while stopped. */
  freeze(on: boolean): void;
  advance(s: number): void;
  /** Seconds still to run of an `advance`. */
  readonly pending: number;
  /** The landmark crowns' screen box and its share of the stage (landmarkBox.ts). */
  landmark(): ReturnType<typeof landmarkBox>;
  /** The leader's feet, tiles. */
  pos(): { x: number; y: number };
  /** Share of the leader's pixels the scene lets the camera see (0–1, -1 none) and their mean luma, the see-through ghost off; `control` adds a known blocker. */
  occlusion(control?: boolean): { seen: number; luma: number };
  /** The tree crowns' screen boxes inside the stage (crownBoxes.ts). */
  crowns(): ReturnType<typeof crownBoxes>;
  /** Triangles drawn in the next frame by object name (the camera's pass and the sun's shadow pass apart; U3c v2 budget ledger). */
  breakdown(): Promise<Record<string, { main: number; shadow: number }>>;
}

/** The lab's switches read from the route's query (`?geo=1&cover=A|B`). */
function routeOpts(): Pick<ViewOpts, 'geo' | 'cover'> {
  const q = new URLSearchParams(location.hash.split('?')[1] ?? '');
  const cover = q.get('cover');
  return { geo: q.get('geo') === '1', cover: cover === 'A' || cover === 'B' ? cover : undefined };
}

const ui = {
  map: 'map_forest_edge',
  time: 'day' as ViewOpts['time'],
  quality: 'full' as ViewOpts['quality'],
  wind: true,
  /** Exits and gates open (rebuilds the map); default shut, as in a fresh save. */
  gates: false,
  /** Element devices lit (a water wheel turns; rebuilds the map). */
  lit: false,
};
const sim = { asleep: false, defeated: false, golden: false, chests: false };
let live: { dispose(): void } | null = null;
let gridOn = false;
let guard = 0;

const chip = (on: boolean, attrs: string, label: string) => `<button class="rl-chip${on ? ' is-on' : ''}" ${attrs}>${label}</button>`;

export function renderDioramaLab(content: HTMLElement) {
  if (new URLSearchParams(location.hash.split('?')[1] ?? '').get('turntable') === '1') {
    live?.dispose();
    live = null;
    content.innerHTML = '<p class="dio__loading">Đang dựng bảng xoay…</p>';
    void import('./turntableLab').then((m) => m.renderTurntable(content));
    return;
  }
  if (new URLSearchParams(location.hash.split('?')[1] ?? '').get('kitsheet') === '1') {
    live?.dispose();
    live = null;
    content.innerHTML = '<p class="dio__loading">Đang dựng tờ danh mục…</p>';
    void import('./kitSheet').then((m) => m.renderKitSheet(content));
    return;
  }
  const map = MAPS[ui.map]!;
  const spots = reviewSpots(map);
  content.innerHTML = `
    <section class="dio">
      <header class="dio__bar">
        <strong>🏞️ Diorama map</strong>
        <select data-map>${CONTRACT_IDS.map((id) => `<option value="${id}"${id === ui.map ? ' selected' : ''}>${id}</option>`).join('')}</select>
        <span class="dio__group">${(['day', 'golden', 'night'] as const).map((t) => chip(ui.time === t, `data-time="${t}"`, { day: '☀️ Ngày', golden: '🌇 Chiều', night: '🌙 Đêm' }[t])).join('')}</span>
        <span class="dio__group">${(['full', 'light'] as const).map((q) => chip(ui.quality === q, `data-quality="${q}"`, q === 'full' ? 'Đẹp' : 'Nhẹ')).join('')}</span>
        ${chip(ui.wind, 'data-wind', '🍃 Gió')}
        ${chip(ui.gates, 'data-gates', ui.gates ? '🚪 Cổng mở' : '🌿 Cổng đóng')}
        ${chip(ui.lit, 'data-lit', ui.lit ? '💧 Đã thắp' : '🌑 Chưa thắp')}
        <span class="dio__group">${spots.map((s, i) => chip(false, `data-spot="${i}"`, s.name)).join('')}</span>
        <span class="dio__group">${[
          ['asleep', '💤 Ngủ'],
          ['defeated', '🏆 Đã thắng'],
          ['golden', '✨ Tinh anh'],
          ['chests', '📦 Rương mở'],
        ]
          .map(([k, l]) => chip(sim[k as keyof typeof sim], `data-sim="${k}"`, l!))
          .join('')}</span>
        <span class="dio__fps" data-fps>…</span>
      </header>
      <div class="dio__stage" data-stage><p class="dio__loading">Đang dựng diorama…</p></div>
      <p class="dio__hint">Đi: W A S D / phím mũi tên. Chỉ là bản thử trong Admin: game, nội dung và save không đổi.</p>
    </section>`;
  const stage = content.querySelector<HTMLElement>('[data-stage]')!;
  mount(stage);
  content.querySelector('[data-map]')!.addEventListener('change', (e) => {
    ui.map = (e.target as HTMLSelectElement).value;
    renderDioramaLab(content);
  });
  content.querySelector('.dio__bar')!.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button');
    if (!b) return;
    const h = (window as unknown as { diorama?: LabHandle }).diorama;
    if (b.dataset.spot) {
      const s = spots[Number(b.dataset.spot)]!;
      h?.goto(s.x, s.y);
      return;
    }
    if (b.dataset.sim) {
      const k = b.dataset.sim as keyof typeof sim;
      sim[k] = !sim[k];
      b.classList.toggle('is-on', sim[k]);
      return;
    }
    if (b.dataset.gates !== undefined) {
      ui.gates = !ui.gates;
      renderDioramaLab(content);
      return;
    }
    if (b.dataset.lit !== undefined) {
      ui.lit = !ui.lit;
      renderDioramaLab(content);
      return;
    }
    if (b.dataset.time) ui.time = b.dataset.time as ViewOpts['time'];
    if (b.dataset.wind !== undefined) ui.wind = !ui.wind;
    if (b.dataset.quality && b.dataset.quality !== ui.quality) {
      ui.quality = b.dataset.quality as ViewOpts['quality'];
      renderDioramaLab(content);
      return;
    }
    h?.setOpts({ time: ui.time, quality: ui.quality, wind: ui.wind, ...routeOpts() });
    content.querySelectorAll<HTMLElement>('[data-time]').forEach((x) => x.classList.toggle('is-on', x.dataset.time === ui.time));
    content.querySelector('[data-wind]')?.classList.toggle('is-on', ui.wind);
  });
}

function mount(stage: HTMLElement) {
  live?.dispose();
  window.clearInterval(guard);
  const map = MAPS[ui.map]!;
  const state = labState(map, ui.gates, ui.lit);
  // What the game hands the view: the exits that are shut block their tiles.
  const closed = map.exits.filter((e) => !state.exits.find((x) => x.id === e.id)?.open);
  let view: DioramaView | null = null;
  let driver: LabDriver | null = null;
  let raf = 0;
  let fps = 0;
  let last = 0;
  const win = { n: 0, t0: 0 };
  let times: number[] = [];
  let built = false;
  let snap = true;
  let frozen = false;
  let pending = 0;
  const handle: LabHandle = {
    get ready() {
      return built && !!view?.ready;
    },
    get fps() {
      return fps;
    },
    frameTimes: () => {
      const t = times.slice().sort((a, b) => a - b);
      times = [];
      if (!t.length) return { n: 0, mean: 0, p99: 0, max: 0 };
      return { n: t.length, mean: t.reduce((a, b) => a + b, 0) / t.length, p99: t[Math.min(t.length - 1, Math.floor(t.length * 0.99))]!, max: t[t.length - 1]! };
    },
    mapId: ui.map,
    setOpts: (o) => view?.setOpts(o),
    stats: () => view?.stats() ?? { calls: 0, triangles: 0, meshes: 0, cover: -1 },
    pan: (dx) => view?.pan(dx),
    freeze: (on) => void ((frozen = on), (pending = 0)),
    advance: (sec) => void (pending += sec * 1000),
    get pending() {
      return pending / 1000;
    },
    landmark: () => (view ? landmarkBox(view, map, closed, stage.clientWidth, stage.clientHeight) : null),
    crowns: () => (view ? crownBoxes(view, map, closed, stage.clientWidth, stage.clientHeight) : []),
    breakdown: () => (view ? triangleLedger((view as unknown as { scene: THREE.Scene }).scene) : Promise.resolve({})),
    goto: (x, y) => {
      driver?.goto(x, y);
      snap = true;
    },
    grid: (on) => (gridOn = view?.setGrid(on) ?? false),
    pos: () => driver?.at ?? { x: 0, y: 0 },
    gpu: () => view?.gpuName() ?? '',
    occlusion: (control) => view?.occlusion(control) ?? { seen: -1, luma: -1 },
  };
  const fit = new ResizeObserver(() => view?.setSize(stage.clientWidth, stage.clientHeight));
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (view?.ready && last > 0 && times.length < 20000) times.push(now - last);
    let dtMs = Math.min(50, now - last);
    last = now;
    // Stopped: no time passes but what `advance` asks for, a fixed 1/60 s a frame.
    if (frozen) {
      dtMs = Math.min(1000 / 60, pending);
      pending -= dtMs;
    }
    if (!view?.ready || !driver) return;
    // Frames counted over real time (a frame-weighted average would hide a slow renderer behind the 50 ms step clamp).
    win.n += 1;
    if (now - win.t0 >= 700) {
      fps = (win.n * 1000) / (now - win.t0);
      win.n = 0;
      win.t0 = now;
    }
    for (const f of view.foes?.foes ?? [])
      view.foes!.setFoe(f.id, {
        asleep: sim.asleep,
        defeated: sim.defeated,
        golden: sim.golden,
        disguised: false,
      });
    for (const c of map.chests) view.foes?.setChest(c.id, sim.chests);
    view.frame({ dt: dtMs / 1000, pose: driver.step(dtMs), snap });
    snap = false;
    built = true;
  };
  (window as unknown as { diorama?: LabHandle }).diorama = handle;
  void loadArt()
    .then(async (art) => {
      view = new DioramaView(art, { time: ui.time, quality: ui.quality, wind: ui.wind, ...routeOpts() }, window.devicePixelRatio);
      stage.appendChild(view.canvas);
      view.setSize(stage.clientWidth, stage.clientHeight);
      fit.observe(stage);
      driver = new LabDriver(map, LAB_TEAM.length);
      await view.enter(map, state, closed);
      gridOn = view.setGrid(gridOn);
      stage.querySelector('.dio__loading')?.remove();
      last = performance.now();
      win.t0 = last;
      raf = requestAnimationFrame(frame);
    })
    .catch((e: unknown) => {
      stage.innerHTML = `<p class="dio__loading">Không dựng được: ${(e as Error).message}</p>`;
    });
  const me = {
    dispose() {
      cancelAnimationFrame(raf);
      // Key G is the view's own (dev builds): keep what it was set to for the next map.
      gridOn = view?.grid.on ?? gridOn;
      fit.disconnect();
      driver?.dispose();
      view?.dispose();
    },
  };
  live = me;
  guard = window.setInterval(() => {
    const el = document.querySelector('[data-fps]');
    if (el && handle.ready) el.textContent = `${Math.round(fps)} FPS`;
    if (stage.isConnected) return;
    window.clearInterval(guard);
    me.dispose();
    if (live === me) live = null;
  }, 500);
}

/** Counts the triangles each mesh draws over the next two frames (the first may be mid-update), by name, then unhooks. */
function triangleLedger(scene: THREE.Scene): Promise<Record<string, { main: number; shadow: number }>> {
  const out: Record<string, { main: number; shadow: number }> = {};
  const hooked: { o: THREE.Mesh; r: THREE.Mesh['onBeforeRender']; s: THREE.Mesh['onBeforeShadow'] }[] = [];
  let frame = 0;
  const tris = (o: THREE.Mesh, g: THREE.BufferGeometry, group: { count: number } | null) => {
    const n = group ? group.count : Math.min(g.drawRange.count, g.index ? g.index.count : g.getAttribute('position')?.count ?? 0);
    return (n / 3) * ((o as THREE.InstancedMesh).isInstancedMesh ? (o as THREE.InstancedMesh).count : 1);
  };
  scene.traverse((x) => {
    const o = x as THREE.Mesh;
    if (!o.isMesh) return;
    const key = o.name || o.geometry.type;
    hooked.push({ o, r: o.onBeforeRender, s: o.onBeforeShadow });
    const r0 = o.onBeforeRender;
    const s0 = o.onBeforeShadow;
    o.onBeforeRender = function (...a) {
      r0.apply(this, a);
      if (frame === 1) (out[key] ??= { main: 0, shadow: 0 }).main += tris(o, a[3], a[5] as unknown as { count: number } | null);
    };
    o.onBeforeShadow = function (...a) {
      s0.apply(this, a);
      if (frame === 1) (out[key] ??= { main: 0, shadow: 0 }).shadow += tris(o, a[4], a[6] as unknown as { count: number } | null);
    };
  });
  return new Promise((done) => {
    const tick = () => {
      frame += 1;
      if (frame < 3) requestAnimationFrame(tick);
      else {
        for (const h of hooked) Object.assign(h.o, { onBeforeRender: h.r, onBeforeShadow: h.s });
        done(out);
      }
    };
    requestAnimationFrame(tick);
  });
}
