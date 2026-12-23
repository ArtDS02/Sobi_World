import * as Phaser from 'phaser';
import { stepCharacter } from '../../../src/systems/character';
import { AB, type AreaMap } from '../../../src/areas/adventure/logic/config/content';
import { approachVelocity, frameRate, keptFeet, pickFace, unitOf, type FaceState } from '../../../src/areas/adventure/logic/walkMotion';
import { PARTY_TILES } from '../../../src/areas/adventure/logic/foeSizes';
import { blockedTiles, reachableTiles, tileCenter, walkableOf } from '../../../src/areas/adventure/logic/maps';
import { packFiles, parsePack, pictureOf, textureKey } from '../../../src/areas/adventure/logic/map2d/pack';
import { objectLeft } from '../../../src/areas/adventure/logic/map2d/objectState';
import { depthOf } from '../../../src/areas/adventure/logic/map2d/layers';
import { REQUIRED_STATES } from '../../../src/areas/adventure/logic/map2d/bind';
import { coverUnder } from '../../../src/areas/adventure/scene/coverUnder';
import { Map2dCamera } from '../../../src/areas/adventure/scene/map2d/map2dCamera';
import { PACK_BACKGROUND, PackView } from '../../../src/areas/adventure/scene/map2d/packView';
import { WaterLayer } from '../../../src/areas/adventure/scene/map2d/waterLayer';

import type { FrameTool } from './frames';
import { chip, group, json, row, stepper, type Host } from './shared';

interface Point { name: string; x: number; y: number; opened?: boolean; whole?: boolean }

export async function mapPreview(host: Host, base: string, connected: boolean, cells: number[][], frames: FrameTool) {
  const [raw, map, points] = await Promise.all([json<unknown>(base + (connected ? 'scene-review.json' : 'scene.json')), json<AreaMap>(base + (connected ? 'map-review.json' : 'map.json')), json<Point[]>(base + 'points.json')]);
  const result = parsePack(raw);
  if (!result.ok) throw new Error(result.reason);
  const pack = result.pack;
  const pieces = new Set(pack.pieces.map(p => p.key));
  const files = (pack.objects ?? []).filter(o => !pieces.has(o.file));
  const { controls, stage, signal, status } = host;
  if (signal.aborted) return;
  const choice = document.createElement('select');
  choice.ariaLabel = 'Điểm duyệt';
  choice.className = 'ar-points';
  points.forEach((p, i) => choice.add(new Option((i + 1) + ' · ' + p.name, String(i))));
  const shot = document.createElement('a');
  shot.target = '_blank';
  shot.textContent = 'Ảnh tại điểm';
  const photo = document.createElement('img');
  photo.alt = 'Ảnh lưu tại điểm duyệt';
  photo.loading = 'lazy';
  const gallery = host.details.querySelector<HTMLElement>('.ar-shots')!;
  const grayscale = document.createElement('img');
  grayscale.alt = 'Độ sáng tại điểm duyệt';
  grayscale.style.filter = 'grayscale(1)';
  grayscale.loading = 'lazy';
  gallery.append(photo, grayscale);
  const opened = document.createElement('input');
  opened.type = 'checkbox';
  const layers = document.createElement('div'), checks = document.createElement('div');
  layers.className = checks.className = 'ar-chips';
  controls.append(group('Vị trí xem', true, stepper(choice), row(chip('Mở rương, cổng', opened), shot)),
    group('Kiểm tra lưới', false, checks), group('Bật / tắt lớp hình', false, layers));
  let pos = { x: 0, y: 0, moving: false, facing: 'right' as FaceState['shown'] };
  let face: FaceState = { shown: 'right', pending: null, pendingMs: 0 }, strides = 0;
  let vel = { x: 0, y: 0 };
  let walking = walkableOf(map);
  let whole = false;
  const keys = new Set<string>();
  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement || (e.target instanceof HTMLInputElement && e.target.type !== 'checkbox') || e.ctrlKey || e.altKey || e.metaKey) return;
    if (!/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(e.code)) return;
    keys.add(e.code);
    if (e.code.startsWith('Arrow')) e.preventDefault(); // the page must not scroll under the walk
  }, { signal });
  window.addEventListener('keyup', (e) => keys.delete(e.code), { signal });
  window.addEventListener('blur', () => keys.clear(), { signal });

  class Preview extends Phaser.Scene {
    camera!: Map2dCamera;
    view!: PackView;
    leader!: Phaser.GameObjects.Image;
    water?: WaterLayer;
    preload() {
      for (const f of packFiles(pack, base)) this.load.image(f.key, f.url);

      for (const dir of ['down', 'left', 'right', 'up']) for (const step of ['walk1', 'idle', 'walk2']) {
        const id = 'so_' + dir + '_' + step;
        this.load.image(id, '/assets/props/chr_' + id + '.png');
      }
      this.load.on('progress', (k: number) => status.textContent = 'Tải bản đồ ' + Math.round(k * 100) + '%');
    }
    create() {
      this.cameras.main.setBackgroundColor(PACK_BACKGROUND);
      this.camera = new Map2dCamera(this.cameras.main);
      this.view = new PackView(this, pack);
      if (pack.water) this.water = new WaterLayer(this, textureKey(pack.water.file), pack.water);
      const objects = new Map(files.map(o => [o.file, this.add.image(objectLeft(o, pack.width), o.chan[1] - o.ay, textureKey(o.file))
        .setOrigin(0).setDisplaySize(o.w, o.h).setDepth(depthOf({ layer: o.lop, y: o.chan[1] }))]));
      let showObjects = true;
      const display = () => {
        for (const o of files) {
          const states = REQUIRED_STATES[o.kind];
          objects.get(o.file)!.setVisible(showObjects && o.state === states[opened.checked ? states.length - 1 : 0]);
        }
      };
      this.leader = this.add.image(0, 0, 'so_right_idle').setOrigin(.5, 1).setTint(0xf0e9ee);
      const grid = this.add.graphics().setDepth(2000000);
      const dots = this.add.graphics().setDepth(2000001);
      for (const point of points) dots.fillStyle(0x4e2710).fillCircle(point.x, point.y, 11).fillStyle(0xffec8b).fillCircle(point.x, point.y, 7);
      function toggle(label: string, on: boolean, set: (v: boolean) => void, panel = layers) {
        const box = document.createElement('input');
        box.checked = on;
        box.onchange = () => set(box.checked);
        panel.append(chip(label, box));
        if (!on) set(false);
      }
      toggle('Va chạm', false, on => grid.setVisible(on), checks);
      toggle('Điểm duyệt', false, on => dots.setVisible(on), checks);
      if (cells.length) {
        const flagged = this.add.graphics().setDepth(2000002);
        for (const [x, y, status] of cells) {
          const color = [0xffa420, 0x29ecbf, 0x60afff, 0xbd9bf8, 0xffdc58][status ?? 0] ?? 0xffa420;
          flagged.fillStyle(color, 0.28).lineStyle(2, color, 1);
          const left = x! * map.tile, top = y! * map.tile;
          flagged.fillRect(left, top, map.tile, map.tile).strokeRect(left, top, map.tile, map.tile);
        }
        toggle('So khớp lưới', false, on => flagged.setVisible(on), checks);
        const legend = document.createElement('div');
        legend.className = 'ar-legend';
        for (const [color, text] of [['#29ecbf', 'Ô chặn thêm'], ['#60afff', 'Nền đi được'], ['#bd9bf8', 'Vật chặn'], ['#ffdc58', 'Mặt đi bổ sung']] as const) {
          const item = document.createElement('span');
          item.style.setProperty('--dot', color); item.textContent = text;
          legend.append(item);
        }
        checks.append(legend);
      }
      const images = (name: string, ids: string[]) => {
        const selected = this.children.list.filter((o): o is Phaser.GameObjects.Image =>
          o instanceof Phaser.GameObjects.Image && ids.includes(o.texture.key));
        if (selected.length) toggle(name, true, on => selected.forEach(img => img.setVisible(on)));
      };
      const textures = (name: string, ids: string[]) => images(name, ids.map(textureKey));
      textures('Nền', ['nen']);
      textures('Bóng', ['bong-phong-an', ...pack.monsters.map(m => m.shadow)]);
      textures('Tha hóa', ['tha-hoa']);
      for (const n of new Set(pack.pieces.map(p => p.layer))) {
        textures('Lớp ' + n, pack.pieces.filter(p => p.layer === n && !p.monster).map(p => pictureOf(p)));
      }
      textures('Quái', pack.monsters.map(m => m.key));
      textures('Ánh sáng', ['sang', 'toi-ria']);
      textures('Hạt', ['fx-mote', 'fx-leaf']);
      toggle('Tương tác', true, on => { showObjects = on; display(); });
      if (this.water) toggle('Nước', true, on => this.water?.setVisible(on));
      const jump = (point: Point) => {
        whole = !!point.whole;
        const open = opened.checked;
        const gates = new Set(open ? map.gates.map(g => g.id) : []);
        walking = walkableOf(map, gates);
        grid.clear().fillStyle(0xd53338, .36).lineStyle(1, 0xffffff, .24);
        const t = map.tile;
        blockedTiles(map, gates).forEach((blocked, i) => {
          const x = i % map.cols * t, y = Math.floor(i / map.cols) * t;
          if (blocked) grid.fillRect(x, y, t, t);
          grid.strokeRect(x, y, t, t);
        });
        this.view.setSeal(open);
        display();
        let distance = Infinity;
        for (const i of reachableTiles(map, map.spawn, gates)) {
          const p = tileCenter(map, i % map.cols, Math.floor(i / map.cols));
          const d = Math.hypot(p.x - point.x, p.y - point.y);
          if (d < distance) { distance = d; pos = { ...pos, ...p }; }
        }
        vel = { x: 0, y: 0 };
        this.camera.reset();
        stage.dataset.point = choice.value;
        stage.dataset.spawn = pos.x + ',' + pos.y;
      };
      choice.onchange = () => {
        const p = points[choice.selectedIndex]!;
        opened.checked = p.opened ?? false;
        jump(p);
        grayscale.src = photo.src = shot.href = base + 'captures/' + choice.value + '.webp';
      };
      opened.onchange = () => jump({ ...pos, name: 'Vị trí hiện tại' });
      frames.show = (x, y, open) => { opened.checked = open; jump({ x, y, name: 'Khung' }); };
      frames.opened = () => opened.checked;
      this.events.on(Phaser.Scenes.Events.RENDER, () => frames.sync(this.cameras.main.worldView));
      choice.selectedIndex = 1;
      choice.dispatchEvent(new Event('change'));
      stage.dataset.ready = map.id;
      status.textContent = 'Đi bằng W A S D hoặc phím mũi tên · ' + points.length + ' điểm';
      this.events.once('shutdown', () => { this.water?.dispose(); this.view.dispose(); });
    }
    update(time: number, dt: number) {
      if (!this.leader) return;
      const held = (key: string, arrow: string) => Number(keys.has('Key' + key) || keys.has('Arrow' + arrow));
      const dir = { x: held('D', 'Right') - held('A', 'Left'), y: held('S', 'Down') - held('W', 'Up') };
      if (whole && (dir.x || dir.y)) { whole = false; this.camera.reset(); }
      const delta = Math.min(dt, 80);
      vel = approachVelocity(vel, unitOf(dir), delta);
      const speed = Math.min(1, Math.hypot(vel.x, vel.y));
      pos = speed ? stepCharacter(pos, vel, delta, AB.explore.speed * speed, walking) : { ...pos, moving: false };
      if (pos.moving) stage.dataset.walk = pos.x + ',' + pos.y;
      // The face and the steps follow the game's own rules (walker.ts): the face is that of the keys held, not of the easing speed.
      if (!pos.moving && speed) vel = { x: 0, y: 0 };
      face = pickFace(dir, face, delta);
      strides = pos.moving ? strides + frameRate(AB.explore.speed * speed) * delta / 1000 : 0;
      const step = pos.moving ? (['walk1', 'idle', 'walk2', 'idle'] as const)[Math.floor(strides) % 4]! : 'idle';
      stage.dataset.face = face.shown;
      this.leader.setTexture('so_' + face.shown + '_' + step);
      const h = Math.round(PARTY_TILES.leader * map.tile / .97);
      this.leader.setDisplaySize(h * this.leader.width / this.leader.height, h).setPosition(pos.x, keptFeet(pos.y + 6, h, 0)).setDepth(pos.y);
      this.view.frame(pos, [], Math.min(100, dt), time, coverUnder(map, pos) ?? false);
      this.water?.frame(time, false);
      if (whole) this.cameras.main.setZoom(Math.min(1600 / pack.width, 900 / pack.height)).centerOn(pack.width / 2, pack.height / 2);
      else { this.camera.fit(1); this.camera.follow(pos, pack, dt, false); }
    }
  }
  host.launch(new Preview());
}
