// Dev-only trial of a layered 2D map corner in Phaser (docs/maps/MAP_2D_LESSONS.md). It plays an exported pack (one baked
// ground, one picture per piece, a walk grid) with the game's own walking rule. It reads no content map and no save, and
// is not part of the game build.
import * as Phaser from 'phaser';
import { stepCharacter, type Facing, type Rect, type Walkable } from '../../src/systems/character';
import { AB } from '../../src/areas/adventure/logic/config/content';
import { approachVelocity, unitOf } from '../../src/areas/adventure/logic/walkMotion';
import { PARTY_TILES } from '../../src/areas/adventure/logic/foeSizes';

const PACK = new URLSearchParams(location.search).get('pack') ?? '/art_inbox/.codex/map-2d/game-thu';
const KIT = '/art_inbox/.codex/map-2d/chang-2/asset/kiem-game';
const TILE = 40;
const VIEW = { width: 1600, height: 900 };
const FOLLOWERS = ['cb_pig_knight_idle', 'cb_pig_samurai_idle', 'cb_pig_ninja_idle'];
const FACINGS: Facing[] = ['down', 'up', 'left', 'right'];
const FRAMES = ['walk1', 'idle', 'walk2', 'idle'] as const;
const GAP = 58; // game px between two walkers on the trail
const FADE_MS = 160;
const REVEAL_MS = 500;
const SEE_THROUGH = 0.42;
const OVER = 100_000;

interface Piece {
  key: string; x: number; y: number; ax: number; ay: number; w: number; h: number; layer: number; order?: number;
  file?: string; group?: string | null; hiddenCover?: boolean; onlyOpen?: boolean; seal?: number; variantOf?: string; monster?: string;
}
interface Pack {
  width: number; height: number; cell: number; walk: string[]; walkOpen: string[]; brokenSeal: number;
  hiddenArea: [number, number][]; start: [number, number]; pieces: Piece[];
  monsters: { id: string; key: string; shadow: string; sx: number; sy: number }[];
}

/** Blocked cells as rectangles: runs along each row, equal runs of the next rows merged into one. */
function obstaclesOf(rows: string[], cell: number): Rect[] {
  const out: Rect[] = [];
  let open = new Map<string, Rect>();
  rows.forEach((row, y) => {
    const next = new Map<string, Rect>();
    for (const m of row.matchAll(/0+/g)) {
      const id = `${m.index}:${m[0].length}`;
      const above = open.get(id);
      if (above) {
        above.height += cell;
        next.set(id, above);
      } else {
        const rect = { x: m.index * cell, y: y * cell, width: m[0].length * cell, height: cell };
        out.push(rect);
        next.set(id, rect);
      }
    }
    open = next;
  });
  return out;
}

class TrialScene extends Phaser.Scene {
  private pack!: Pack;
  private pos = { x: 0, y: 0, facing: 'right' as Facing, moving: false };
  private vel = { x: 0, y: 0 };
  private frames = 0;
  private trail: { x: number; y: number }[] = [];
  private leader!: Phaser.GameObjects.Image;
  private followers: Phaser.GameObjects.Image[] = [];
  private shadows: Phaser.GameObjects.Ellipse[] = [];
  private pieces: { p: Piece; img: Phaser.GameObjects.Image }[] = [];
  private monsters: { img: Phaser.GameObjects.Image; sx: number; sy: number; phase: number }[] = [];
  private walks!: { closed: Walkable; open: Walkable };
  private sealBroken = false;
  private revealed = 0;
  private overview = false;
  private corruption: Phaser.GameObjects.Image[] = [];
  private lightLayers: Phaser.GameObjects.Image[] = [];
  private motes: Phaser.GameObjects.Image[] = [];
  private maskLayer!: Phaser.GameObjects.Graphics;
  private hud!: HTMLElement;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private frameTimes: number[] = [];
  /** Direction forced by the test hook (scripts drive the walk with it); zero = keys. */
  private forced = { x: 0, y: 0 };

  constructor() {
    super('map2d-trial');
  }

  preload() {
    this.load.json('pack', `${PACK}/scene.json`);
    this.load.once('filecomplete-json-pack', (_k: string, _t: string, pack: Pack) => {
      for (const p of pack.pieces) this.load.image(p.key, `${PACK}/vat/${p.key}.png`);
      for (const m of pack.monsters) this.load.image(m.shadow, `${PACK}/vat/${m.shadow}.png`);
    });
    for (const name of ['nen', 'bong-phong-an', 'tha-hoa', 'sang', 'toi-ria']) this.load.image(name, `${PACK}/${name}.png`);
    for (const f of FACINGS) for (const s of ['walk1', 'idle', 'walk2']) this.load.image(`so_${f}_${s}`, `/assets/props/chr_so_${f}_${s}.png`);
    for (const f of FOLLOWERS) this.load.image(f, `${KIT}/${f}.png`);
  }

  create() {
    this.pack = this.cache.json.get('pack') as Pack;
    const { width, height, cell } = this.pack;
    const walkable = (rows: string[]): Walkable => ({
      halfW: AB.explore.feetHalfWidth, halfH: AB.explore.feetHalfHeight, bounds: { x: 0, y: 0, width, height }, obstacles: obstaclesOf(rows, cell),
    });
    this.walks = { closed: walkable(this.pack.walk), open: walkable(this.pack.walkOpen) };
    const full = (key: string, depth: number) => this.add.image(0, 0, key).setOrigin(0).setDisplaySize(width, height).setDepth(depth);
    full('nen', -30);
    full('bong-phong-an', -29);
    this.corruption.push(full('tha-hoa', -28));
    for (const p of this.pack.pieces) {
      if (p.monster || p.variantOf) continue;
      const img = this.add.image(p.x - p.ax, p.y - p.ay, p.key).setOrigin(0).setDisplaySize(p.w, p.h);
      img.setDepth(p.layer === 1 ? -20 + p.y / 10_000 : p.layer === 2 ? p.y + (p.order ?? 0) * 0.01 : OVER * (p.layer - 2) + p.y);
      this.pieces.push({ p, img });
    }
    for (const m of this.pack.monsters) {
      const p = this.pack.pieces.find((x) => x.key === m.key)!;
      this.add.image(m.sx, m.sy, m.shadow).setOrigin(0).setDepth(-25);
      const img = this.add.image(p.x, p.y, p.key).setOrigin(p.ax / p.w, p.ay / p.h).setDepth(p.y);
      this.monsters.push({ img, sx: img.scaleX, sy: img.scaleY, phase: this.monsters.length * 1.9 });
    }
    for (let i = 0; i <= FOLLOWERS.length; i += 1) this.shadows.push(this.add.ellipse(0, 0, 40, 11, 0x1e1828, 0.42));
    this.followers = FOLLOWERS.map((k) => this.add.image(0, 0, k).setOrigin(0.5, 1).setScale(0.5).setTint(0xeee6ec));
    this.leader = this.add.image(0, 0, 'so_right_idle').setOrigin(0.5, 1);
    this.air(width, height);
    this.lightLayers.push(
      full('sang', OVER * 4).setBlendMode(Phaser.BlendModes.SCREEN),
      full('toi-ria', OVER * 4 + 1),
    );
    this.maskLayer = this.add.graphics().setDepth(OVER * 5).setVisible(false);
    this.drawMask();
    this.place(this.pack.start[0], this.pack.start[1]);
    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,F,G,B,C,L') as Record<string, Phaser.Input.Keyboard.Key>;
    this.keys.F!.on('down', () => (this.overview = !this.overview));
    this.keys.G!.on('down', () => this.maskLayer.setVisible(!this.maskLayer.visible));
    this.keys.B!.on('down', () => this.setSeal(!this.sealBroken));
    this.keys.C!.on('down', () => this.corruption.forEach((i) => i.setVisible(!i.visible)));
    this.keys.L!.on('down', () => this.lightLayers.forEach((i) => i.setVisible(!i.visible)));
    this.hud = document.getElementById('hud')!;
    this.expose();
  }

  /** Spores that drift and leaves that fall, over the whole corner. */
  private air(width: number, height: number) {
    const make = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
      const g = this.make.graphics({}, false);
      draw(g);
      g.generateTexture(key, w, h);
      g.destroy();
    };
    make('mote', 8, 8, (g) => g.fillStyle(0xffe9b0, 0.35).fillCircle(4, 4, 4).fillStyle(0xfff6da, 0.9).fillCircle(4, 4, 1.6));
    make('leaf', 14, 8, (g) => g.fillStyle(0x8f8a56, 0.9).fillEllipse(7, 4, 13, 6));
    for (let i = 0; i < 74; i += 1) {
      const leaf = i >= 52;
      const img = this.add.image(Math.random() * width, Math.random() * height, leaf ? 'leaf' : 'mote').setDepth(OVER * 3 + i);
      img.setData({ speed: leaf ? 16 + Math.random() * 16 : 3 + Math.random() * 6, sway: Math.random() * 6.28, leaf });
      if (!leaf) img.setBlendMode(Phaser.BlendModes.ADD);
      this.motes.push(img);
    }
  }

  private drawMask() {
    const walk = this.sealBroken ? this.walks.open : this.walks.closed;
    this.maskLayer.clear().fillStyle(0xdc1e28, 0.4);
    for (const r of walk.obstacles) this.maskLayer.fillRect(r.x, r.y, r.width, r.height);
  }

  private setSeal(broken: boolean) {
    this.sealBroken = broken;
    for (const { p, img } of this.pieces)
      if (p.seal === this.pack.brokenSeal) img.setTexture(broken ? `${p.key}-vo` : p.key).setDisplaySize(p.w, p.h);
    this.drawMask();
  }

  private place(x: number, y: number) {
    this.pos = { x, y, facing: 'right', moving: false };
    this.vel = { x: 0, y: 0 };
    this.trail = Array.from({ length: 160 }, (_, i) => ({ x: x - i * 1.4, y }));
  }

  private pointBehind(dist: number) {
    let left = dist;
    for (let i = 1; i < this.trail.length; i += 1) {
      const a = this.trail[i - 1]!;
      const b = this.trail[i]!;
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      if (d >= left) return { x: a.x + ((b.x - a.x) * left) / Math.max(d, 1e-6), y: a.y + ((b.y - a.y) * left) / Math.max(d, 1e-6) };
      left -= d;
    }
    return this.trail.at(-1)!;
  }

  private inHidden(x: number, y: number) {
    return Phaser.Geom.Polygon.Contains(new Phaser.Geom.Polygon(this.pack.hiddenArea.flat()), x, y);
  }

  /** True when this piece really paints over the leader's body (checked on its pixels, not on its box). */
  private covers(p: Piece, img: Phaser.GameObjects.Image) {
    const tall = PARTY_TILES.leader * TILE;
    let hits = 0;
    for (const dx of [-14, 0, 14])
      for (const k of [0.2, 0.45, 0.7, 0.9]) {
        const lx = this.pos.x + dx - img.x;
        const ly = this.pos.y - tall * k - img.y;
        if (lx < 0 || ly < 0 || lx >= p.w || ly >= p.h) continue;
        if ((this.textures.getPixelAlpha(Math.floor(lx), Math.floor(ly), img.texture.key) ?? 0) > 90) hits += 1;
      }
    return hits >= 3;
  }

  update(time: number, delta: number) {
    const dt = Math.min(delta, 100);
    const down = (a: string, b: string) => (this.keys[a]!.isDown || this.keys[b]!.isDown ? 1 : 0);
    const keyDir = { x: down('D', 'RIGHT') - down('A', 'LEFT'), y: down('S', 'DOWN') - down('W', 'UP') };
    const dir = this.forced.x || this.forced.y ? this.forced : keyDir;
    this.walkStep(dir, dt);
    this.drawParty();
    this.fadePieces(dt);
    for (const m of this.monsters) {
      const k = Math.sin(time / 520 + m.phase);
      m.img.setScale(m.sx * (1 - k * 0.006), m.sy * (1 + k * 0.014));
    }
    for (const img of this.motes) {
      const d = img.data.values as { speed: number; sway: number; leaf: boolean };
      img.x += (Math.sin(time / 900 + d.sway) * 9 + (d.leaf ? 9 : 2)) * (dt / 1000);
      img.y += (d.leaf ? d.speed : -d.speed) * (dt / 1000);
      if (d.leaf) img.rotation = Math.sin(time / 420 + d.sway) * 0.8;
      if (img.y > this.pack.height + 10 || img.y < -10) img.y = d.leaf ? -8 : this.pack.height + 8;
      if (img.x > this.pack.width + 10) img.x = -8;
    }
    this.moveCamera();
    this.frameTimes.push(delta);
    if (this.frameTimes.length > 120) this.frameTimes.shift();
    this.hud.textContent =
      `FPS ${Math.round(this.game.loop.actualFps)} · khung chậm nhất ${Math.round(Math.max(...this.frameTimes))} ms · ` +
      `WASD / mũi tên: đi · F: toàn cảnh · G: vùng chặn · B: ${this.sealBroken ? 'dựng lại' : 'phá'} phong ấn · C: tha hóa · L: ánh sáng`;
  }

  private walkStep(dir: { x: number; y: number }, dt: number) {
    this.vel = approachVelocity(this.vel, unitOf(dir), dt);
    const share = Math.min(1, Math.hypot(this.vel.x, this.vel.y));
    const next = share > 0
      ? stepCharacter(this.pos, this.vel, dt, AB.explore.speed * share, this.sealBroken ? this.walks.open : this.walks.closed)
      : { ...this.pos, moving: false };
    if (!next.moving && share > 0) this.vel = { x: 0, y: 0 };
    this.pos = next;
    if (next.moving) this.frames += (dt / 1000) * 8 * share;
    else this.frames = 0;
    const head = this.trail[0]!;
    if (Math.hypot(next.x - head.x, next.y - head.y) >= 4) {
      this.trail.unshift({ x: next.x, y: next.y });
      this.trail.length = Math.min(this.trail.length, 220);
    }
  }

  private drawParty() {
    const frame = this.pos.moving ? FRAMES[Math.floor(this.frames) % FRAMES.length]! : 'idle';
    this.leader.setTexture(`so_${this.pos.facing}_${frame}`);
    const tall = (PARTY_TILES.leader * TILE) / 0.97;
    this.leader.setDisplaySize((tall * this.leader.width) / this.leader.height, tall).setPosition(this.pos.x, this.pos.y + 6).setDepth(this.pos.y).setTint(0xf0e9ee);
    this.shadows[0]!.setPosition(this.pos.x + 3, this.pos.y + 2).setDepth(this.pos.y - 0.5);
    this.followers.forEach((img, i) => {
      const at = this.pointBehind((i + 1) * GAP);
      const ahead = this.pointBehind(i * GAP + 14);
      if (Math.abs(ahead.x - at.x) > 1.5) img.setFlipX(ahead.x < at.x);
      const bob = this.pos.moving ? Math.abs(Math.sin(this.frames * 1.6 + i)) * 3 : 0;
      img.setPosition(at.x, at.y + 4 - bob).setDepth(at.y - 0.001 * (i + 1));
      this.shadows[i + 1]!.setPosition(at.x + 3, at.y + 1).setDepth(at.y - 0.5);
    });
  }

  private fadePieces(dt: number) {
    const inside = this.inHidden(this.pos.x, this.pos.y);
    this.revealed = Phaser.Math.Clamp(this.revealed + (inside ? dt : -dt) / REVEAL_MS, 0, 1);
    const ease = 1 - Math.exp(-dt / FADE_MS);
    for (const { p, img } of this.pieces) {
      if (p.hiddenCover) {
        img.setAlpha(1 - this.revealed);
        continue;
      }
      if (p.onlyOpen) {
        img.setAlpha(this.revealed);
        continue;
      }
      if (p.layer < 2) continue;
      // what stands in front of the leader (or hangs over them) turns see-through while it really hides them
      const front = p.layer === 3 || (p.layer === 2 && p.y > this.pos.y);
      const target = front && p.layer !== 4 && this.covers(p, img) ? SEE_THROUGH : 1;
      img.setAlpha(img.alpha + (target - img.alpha) * ease);
    }
  }

  private moveCamera() {
    const cam = this.cameras.main;
    const { width, height } = this.pack;
    const fit = Math.min(this.scale.width / VIEW.width, this.scale.height / VIEW.height);
    const zoom = this.overview ? Math.min(this.scale.width / width, this.scale.height / height) : fit;
    cam.setZoom(zoom);
    const halfW = this.scale.width / zoom / 2;
    const halfH = this.scale.height / zoom / 2;
    const cx = this.overview || halfW * 2 >= width ? width / 2 : Phaser.Math.Clamp(this.pos.x, halfW, width - halfW);
    const cy = this.overview || halfH * 2 >= height ? height / 2 : Phaser.Math.Clamp(this.pos.y - 60, halfH, height - halfH);
    cam.centerOn(cx, cy);
  }

  /** Hooks for scripted checks in the browser console. */
  private expose() {
    Object.assign(window, {
      trial: {
        place: (x: number, y: number) => this.place(x, y),
        walk: (x: number, y: number) => (this.forced = { x, y }),
        seal: (broken: boolean) => this.setSeal(broken),
        overview: (on: boolean) => (this.overview = on),
        state: () => ({
          x: Math.round(this.pos.x), y: Math.round(this.pos.y), revealed: Number(this.revealed.toFixed(2)), seal: this.sealBroken,
          fps: Math.round(this.game.loop.actualFps), worstMs: Math.round(Math.max(0, ...this.frameTimes)),
          faded: this.pieces.filter(({ p, img }) => !p.hiddenCover && !p.onlyOpen && img.alpha < 0.9).map(({ p }) => p.file),
        }),
        /** Runs the walk without waiting for frames: `ms` in steps of 16 ms along (x, y). */
        run: (x: number, y: number, ms: number) => {
          for (let t = 0; t < ms; t += 16) this.walkStep({ x, y }, 16);
          this.walkStep({ x: 0, y: 0 }, 100);
          return { x: Math.round(this.pos.x), y: Math.round(this.pos.y) };
        },
      },
    });
  }
}

new Phaser.Game({
  type: Phaser.WEBGL,
  parent: 'game',
  backgroundColor: '#16141c',
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  render: { antialias: true },
  scene: TrialScene,
});
