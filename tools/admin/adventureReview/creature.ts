import * as Phaser from 'phaser';
import { drawing, frameIndex, lengths } from '../../../src/areas/adventure/ui/battleFrames';
import { lookOf } from '../../../src/areas/adventure/ui/motionProfiles';
import { spellClock, spellGlyph } from '../../../src/areas/adventure/ui/spellClock';
import { spellRing } from '../../../src/areas/adventure/scene/battle/spellRing';
import frames from '../../../src/areas/adventure/ui/battleDrawings.json';
import { button, group, row, select, stepper, type Arena, type Creature, type Host } from './shared';

const actions: Record<string, string> = {
  intro: 'Xuất hiện', transform: 'Biến hình', idle: 'Nghỉ', attack: 'Tấn công', guard: 'Phòng thủ',
  cast: 'Tung phép', hurt: 'Bị đánh', stun: 'Choáng', dodge: 'Né', ultimate: 'Tuyệt kỹ',
  ko: 'Gục', sacrifice: 'Hi sinh', victory: 'Ăn mừng',
};
const profiles = frames as unknown as Record<string, { clips: Record<string, string[][]> }>;
export function actionList(id: string) {
  return [id, id + '_p2', id + '_p3'].flatMap((art, i) =>
    Object.keys(actions).filter(a => profiles[art]?.clips[a]).map(action =>
      ({ art, action, label: (profiles[id + '_p2'] ? 'P' + (i + 1) + ' · ' : '') + actions[action]!, key: art + '/' + action })));
}

let speed = 1, background = 2, all = false, loop = true;
export function creature(host: Host, item: Creature, backgrounds: Arena[], initial: string, vote: (key: string) => void) {
  const { stage, controls, status } = host;
  const list = actionList(item.id);
  let index = Math.max(0, list.findIndex(a => a.key === initial));
  const clip = () => list[index]!;
  let t = 0, playing = true, forced = -1, ready = false;
  const name = select('Hành động', list.map(a => a.label), list.map(a => a.key));
  name.className = 'ar-act';
  const bg = select('Nền trận', backgrounds.map(b => b.name));
  bg.selectedIndex = background;
  const rate = select('Tốc độ', ['1×', '0,5×', '0,25×'], ['1', '0.5', '0.25']);
  rate.value = String(speed); rate.onchange = () => speed = Number(rate.value);
  const toggle = button('Tạm dừng', () => {
    if (t >= duration()) t = 0;
    playing = !playing;
    forced = -1;
    toggle.textContent = playing ? 'Tạm dừng' : 'Phát';
  });
  toggle.className = 'ar-pause';
  const full = button('Cả bộ', () => { all = !all; full.ariaPressed = String(all); if (!playing) toggle.click(); });
  const repeat = button('Lặp', () => { loop = !loop; repeat.ariaPressed = String(loop); });
  full.ariaPressed = String(all); repeat.ariaPressed = String(loop);
  const duration = () => lengths[clip().action] ?? 900;
  const at = (ms: number) => frameIndex(clip().action, ms, { t: ms, marks: { end: duration() } });
  const range = document.createElement('input');
  range.type = 'range'; range.min = '0'; range.step = '1'; range.ariaLabel = 'Thời gian (ms)';
  range.oninput = () => { if (playing) toggle.click(); forced = -1; t = Number(range.value); };
  const manual = [0, 1, 2, 3].map(n => button('Ô ' + (n + 1), () => {
    if (playing) toggle.click();
    forced = n;
    t = 0;
    while (t < duration() && at(t) !== n) t++;
    t += 20;
  }));
  controls.append(group('Hành động', true, stepper(name), row(toggle, full, repeat), range, row(...manual)), group('Tốc độ và nền trận', true, row(rate, bg)));
  const glyph = spellGlyph(item.element);
  const look = lookOf(item.element);
  const path = (key: string) => '/assets/props/combat/adventure/' + item.id.slice(6) + '/' + key + '.webp';
  const drawingAt = () => drawing(clip().art, { action: clip().action, timing: { t, marks: { end: duration() } } }, t)!;
  class Player extends Phaser.Scene {
    backdrop!: Phaser.GameObjects.Image;
    body!: Phaser.GameObjects.Image;
    ring!: ReturnType<typeof spellRing>;
    preload() {
      this.load.image(glyph, '/assets/props/combat/adventure/spells/' + glyph + '.png');
      this.load.image('bg' + background, backgrounds[background]!.path);
      for (const [key] of drawingAt().clip) this.load.image(key, path(key));
    }
    loadClip() {
      ready = false;
      const keys = drawingAt().clip.map(cell => cell[0]);
      for (const key of keys) if (!this.textures.exists(key)) this.load.image(key, path(key));
      const bgKey = 'bg' + background;
      if (!this.textures.exists(bgKey)) this.load.image(bgKey, backgrounds[background]!.path);
      const show = () => {
        if (bgKey !== 'bg' + background || keys[0] !== drawingAt().clip[0]![0]) return;
        if (!keys.every(k => this.textures.exists(k)) || !this.textures.exists(bgKey)) {
          status.textContent = 'Thiếu ảnh · ' + clip().label;
          return;
        }
        this.backdrop.setTexture(bgKey).setDisplaySize(1600, 900);
        for (const key of this.textures.getTextureKeys()) {
          if ((key.startsWith('adv_enemy_') && !keys.includes(key)) || (key.startsWith('bg') && key !== bgKey)) this.textures.remove(key);
        }
        ready = true;
        stage.dataset.ready = clip().key;
      };
      if (this.load.isLoading() || !keys.every(k => this.textures.exists(k)) || !this.textures.exists(bgKey)) {
        this.load.once('complete', show);
        this.load.start();
      } else show();
    }
    create() {
      this.backdrop = this.add.image(800, 450, 'bg' + background).setDisplaySize(1600, 900);
      this.body = this.add.image(800, 716, drawingAt().cell[0]).setDepth(8);
      this.ring = spellRing(this, glyph, 3);
      const start = (i: number) => {
        index = i; name.selectedIndex = i;
        t = 0; forced = -1;
        if (!playing) toggle.click();
        range.max = String(duration());
        vote(clip().key);
        this.loadClip();
      };
      name.onchange = () => start(name.selectedIndex);
      bg.onchange = () => { background = bg.selectedIndex; this.loadClip(); };
      start(index);
    }
    update(_now: number, dt: number) {
      if (!ready) return;
      if (playing) t += dt * speed;
      if (t >= duration()) {
        if (all && (loop || index + 1 < list.length)) {
          name.selectedIndex = (index + 1) % list.length;
          name.dispatchEvent(new Event('change'));
          return;
        }
        if (loop) t %= duration();
        else { playing = false; toggle.textContent = 'Phát'; t = duration(); }
      }
      const { action } = clip();
      const big = action === 'ultimate', clock = spellClock(big);
      const ring = (action === 'cast' || big) && t < clock.release;
      const frame = drawingAt(), n = forced >= 0 ? forced : at(t);
      const cell = frame.clip[n]!;
      const size = 440;
      this.body.setTexture(cell[0]).setFlipX(true).setOrigin(frame.foot[0] / this.body.width, frame.foot[1] / this.body.height)
        .setScale(frame.scale * size / Math.max(this.body.width, this.body.height));
      this.ring.draw(800, 716, size, ring ? t / clock.release : 1, big, look.color, look.glow);
      range.value = String(Math.round(t));
      manual.forEach((b, i) => b.ariaPressed = String(n === i));
      status.textContent = 'Ô ' + (n + 1) + '/4 · ' + Math.round(t) + ' / ' + duration() + ' ms' +
        (big ? ' · Vòng 510 · Dồn 1190 · Bung 1700 · Chạm 1920' : action === 'cast' ? ' · Vòng 256 · Bung 950 · Chạm 1235' : '');
    }
  }
  host.launch(new Player());
}
