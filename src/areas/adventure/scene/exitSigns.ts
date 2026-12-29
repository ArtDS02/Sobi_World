// What marks a way out of an area, on the classic and on the painted map (owner, 1.1: no gate, no ring, no light): nothing from afar;
// close to an open one, a small sign with the name of the area it leads to and an arrow that way; close to a shut one, why it is shut.
// A shut way with no barrier painted across it has low mist lying over its ground, so nobody runs into a wall of air.
import type * as Phaser from 'phaser';
import { MAPS, type AreaMap } from '../logic/config/content';
import { vi } from '../../../i18n/vi';
import { exitSide } from '../logic/keeper';
import { distanceToThing } from '../logic/maps';
import { BELL, keepWords, type Area, type Spot } from '../logic/map2d/words';
import { GAME_FONT_FAMILY } from '../../../ui/gameFont';
import type { AdventureSceneState } from './sceneState';

/** The party comes this close (px) to a way out and its sign shows. */
const NEAR = 150;
/** The sign stays this far (screen px) inside the camera's view, and this far (px) above the leader's head. */
const ROOM = 14;
const HEAD_ABOVE = 112;
const FADE_MS = 160;
const MIST_MS = 700;
const MIST_ALPHA = 0.5;
const MIST_TINTS = [0xdfe3ee, 0xcfd3e4, 0xe9e6f0] as const;
const ARROW = { left: '←', right: '→', up: '↑', down: '↓' } as const;

type Exit = AreaMap['exits'][number];
type Lock = AdventureSceneState['exits'][number]['lock'];

const lockWords = (lock: Lock): string =>
  lock === 'shortcut' ? vi.adventure.explore.shortcutLocked : lock === 'zone' ? vi.adventure.explore.zoneLocked : vi.adventure.explore.gateLocked;

export interface SignReport {
  id: string;
  words: string;
  box: Area;
}

interface Sign {
  exit: Exit;
  words: Phaser.GameObjects.Text;
  mist: { img: Phaser.GameObjects.Image; x: number; y: number; phase: number }[];
  mistK: number;
}

export class ExitSigns {
  private readonly signs: Sign[];
  private shown = true;
  private readonly area: Area = { left: 0, top: 0, right: 0, bottom: 0 };
  private readonly bell: Area = { left: 0, top: 0, right: 0, bottom: 0 };
  private readonly spot: Spot = { x: 0, y: 0 };

  /** `barred`: a barrier is painted across this way while it is shut. */
  constructor(private readonly scene: Phaser.Scene, private readonly map: AreaMap, private readonly barred: (exitId: string) => boolean = () => false) {
    this.signs = map.exits.map((exit) => ({
      exit,
      words: scene.add.text(0, 0, '', { fontFamily: GAME_FONT_FAMILY, fontSize: '15px', fontStyle: 'bold', color: '#fff6e0', backgroundColor: '#3f2a18c8', padding: { x: 9, y: 4 } }).setOrigin(0.5, 1).setAlpha(0).setVisible(false),
      mist: [],
      mistK: 0,
    }));
  }

  frame(s: AdventureSceneState, pos: { x: number; y: number }, time: number, dtMs: number) {
    for (const sign of this.signs) {
      const view = s.exits.find((x) => x.id === sign.exit.id);
      if (!view) continue;
      const near = distanceToThing(this.map, pos, sign.exit) < NEAR;
      this.lay(sign, !view.open && !this.barred(view.id), time, dtMs);
      const { words } = sign;
      const alpha = Math.min(1, Math.max(0, words.alpha + (near ? dtMs : -dtMs) / FADE_MS));
      words.setAlpha(alpha).setVisible(this.shown && alpha > 0);
      if (!near) continue;
      const side = exitSide(this.map, sign.exit);
      const name = MAPS[sign.exit.to]?.nameVi ?? '';
      const text = !view.open ? lockWords(view.lock) : side === 'left' ? `${ARROW.left} ${name}` : `${name} ${ARROW[side]}`;
      if (words.text !== text) words.setText(text);
      this.place(words, sign.exit, pos);
    }
  }

  /** Mist over the ground of a shut way: soft puffs that drift a little; it thins away when the way opens. */
  private lay(sign: Sign, on: boolean, time: number, dtMs: number) {
    sign.mistK = Math.min(1, Math.max(0, sign.mistK + (on ? dtMs : -dtMs) / MIST_MS));
    if (sign.mistK === 0 && sign.mist.length === 0) return;
    const { exit, mist } = sign;
    const t = this.map.tile;
    if (mist.length === 0) {
      const [w, h] = [Math.max(exit.w, 2) * t, Math.max(exit.h, 2) * t];
      const n = Math.round(6 + (w + h) / (1.4 * t));
      for (let i = 0; i < n; i += 1) {
        // Spread evenly over the rectangle without a visible grid (golden-ratio steps).
        const [u, v] = [(i * 0.618 + 0.21) % 1, (i + 0.5) / n];
        const [along, across] = w > h ? [v, u] : [u, v];
        const x = (exit.x + exit.w / 2) * t + (along - 0.5) * w;
        const y = (exit.y + exit.h / 2) * t + (across - 0.5) * h;
        const size = t * (2.3 + 1.2 * u);
        const img = this.scene.add.image(x, y, 'adv-fx-blob').setDisplaySize(size, size * 0.62).setTint(MIST_TINTS[i % 3]!).setDepth(y + t * 0.6);
        mist.push({ img, x, y, phase: i * 1.7 });
      }
    }
    for (const m of mist) {
      const k = time / 2600 + m.phase;
      m.img.setPosition(m.x + Math.sin(k) * t * 0.22, m.y + Math.cos(k * 0.8) * t * 0.08).setAlpha(sign.mistK * MIST_ALPHA * (0.8 + 0.2 * Math.sin(k * 1.3))).setVisible(this.shown && sign.mistK > 0);
    }
  }

  /** Over the way out and over the leader's head, whole inside the picture on screen and clear of the buttons in its corner. */
  private place(words: Phaser.GameObjects.Text, exit: Exit, pos: { x: number; y: number }) {
    const { area, bell, spot } = this;
    const t = this.map.tile;
    const { worldView: view, zoom } = this.scene.cameras.main;
    area.left = Math.max(0, view.x);
    area.top = Math.max(0, view.y);
    area.right = Math.min(this.map.cols * t, view.right);
    area.bottom = Math.min(this.map.rows * t, view.bottom);
    // Game px per CSS px of the page (the buttons are the page's). Their size depends on the language and the HUD scale: read it only
    // while a way out is in reach.
    const k = this.scene.scale.displayScale.x / Math.max(0.01, zoom);
    bell.left = view.right - BELL.width * k;
    bell.right = view.right;
    bell.top = view.y + BELL.top * k;
    bell.bottom = view.y + BELL.bottom * k;
    const canvas = this.scene.game.canvas;
    for (const element of canvas.ownerDocument.querySelectorAll('.adventure-explore__where, .notices__bell')) {
      const hud = element.getBoundingClientRect();
      if (!hud.width) continue;
      const screen = canvas.getBoundingClientRect();
      bell.left = Math.min(bell.left, view.right - (screen.right - hud.left) * k);
      bell.top = view.y;
      bell.bottom = Math.max(bell.bottom, view.y + (hud.bottom - screen.top) * k);
    }
    spot.x = (exit.x + exit.w / 2) * t;
    spot.y = Math.min((exit.y + exit.h / 2) * t - t, pos.y - HEAD_ABOVE);
    keepWords(spot, words.width, words.height, area, bell, ROOM / Math.max(0.01, zoom));
    words.setPosition(spot.x, spot.y).setDepth(Math.max((exit.y + exit.h) * t, pos.y) + 200);
  }

  setVisible(on: boolean) {
    this.shown = on;
    if (on) return;
    for (const s of this.signs) {
      s.words.setVisible(false).setAlpha(0);
      for (const m of s.mist) m.img.setVisible(false);
    }
  }

  /** What a script reads: the words that show now and where they lie (game px), by exit. */
  report(): SignReport[] {
    return this.signs.filter((s) => s.words.visible).map(({ exit, words: w }) => ({ id: exit.id, words: w.text, box: { left: w.x - w.width / 2, top: w.y - w.height, right: w.x + w.width / 2, bottom: w.y } }));
  }

  dispose() {
    for (const s of this.signs) {
      s.words.destroy();
      for (const m of s.mist) m.img.destroy();
    }
    this.signs.length = 0;
  }
}
