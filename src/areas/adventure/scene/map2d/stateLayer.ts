// The things of the layered 2D map in the state the game says (decision 095): each object of the pack shows the picture of its
// state each frame (a chest closed or open, a gate shut or gone, an exit locked or open, the portal off or on), from the pack's own
// table and the game's lists, never from a piece's name. A locked exit tells why when the party is close, as the classic map does.
// An object that is a scene piece (the landmark) is drawn by PackView and only listed. Phaser only.
import { packImage } from './packImage';
import type { AreaMap } from '../../logic/config/content';
import { distanceToThing } from '../../logic/maps';
import * as Phaser from 'phaser';
import { vi } from '../../../../i18n/vi';
import { depthOf, type Body } from '../../logic/map2d/layers';
import { gateStyle } from '../../logic/map2d/fxSpots';
import { MAP_FONT } from '../foeMarks';
import { softPillar } from './fxBake';
import { canOpen, ObjectOpening } from './objectOpening';
import { objectKey } from '../../logic/map2d/bind';
import { BELL, keepWords, type Area, type Spot } from '../../logic/map2d/words';
import { objectLeft, objectSpent, objectState } from '../../logic/map2d/objectState';
import { textureKey, type ObjectKind, type Pack, type PackObject } from '../../logic/map2d/pack';
import type { AdventureSceneState } from '../sceneState';

/** The party comes this close (px) to a locked exit and its words show. */
const WORDS_NEAR = 160;
const SPENT_ALPHA = 0.55;
/** The locked exit's words stay this far (screen px) inside the camera's view, and this far (px) above the leader's head. */
const WORDS_ROOM = 14;
const HEAD_ABOVE = 112;

interface Item {
  kind: ObjectKind;
  id: string;
  states: Map<string, PackObject>;
  /** A piece of the scene: drawn by PackView, nothing to switch. */
  piece: boolean;
  img: Phaser.GameObjects.Image | null;
  state: string;
  words: Phaser.GameObjects.Text | null;
}

/** What a script reads (`window.map2dGame.things()`): every object of the pack, its state and where its picture lies now. */
export interface ThingReport {
  kind: ObjectKind;
  id: string;
  state: string;
  piece: boolean;
  visible: boolean;
  alpha: number;
  x: number;
  y: number;
  w: number;
  h: number;
  /** The picture's top left corner. */
  left: number;
  top: number;
  words: string | null;
  /** Where the words lie (game px), while they show. */
  wordsBox: Area | null;
}

const lockWords = (lock: 'guardian' | 'shortcut' | 'zone' | null): string =>
  lock === 'shortcut' ? vi.adventure.explore.shortcutLocked : lock === 'zone' ? vi.adventure.explore.zoneLocked : vi.adventure.explore.gateLocked;

export class StateLayer {
  private readonly items = new Map<string, Item>();
  private readonly opening: ObjectOpening;
  private shown = true;
  /** Dev: chests over this box are not drawn (a script's picture of the whole thing there). */
  clearBox: { x: number; y: number; w: number; h: number } | null = null;
  /** Reused every frame for the words' place. */
  private readonly area: Area = { left: 0, top: 0, right: 0, bottom: 0 };
  private readonly bell: Area = { left: 0, top: 0, right: 0, bottom: 0 };
  private readonly spot: Spot = { x: 0, y: 0 };

  constructor(private readonly scene: Phaser.Scene, private readonly pack: Pack, private readonly map: AreaMap) {
    this.opening = new ObjectOpening(scene.textures);
    const pieces = new Set(pack.pieces.map((p) => p.key));
    for (const o of pack.objects ?? []) {
      const key = objectKey(o.kind, o.id);
      let item = this.items.get(key);
      if (!item) this.items.set(key, (item = { kind: o.kind, id: o.id, states: new Map(), piece: false, img: null, state: '', words: null }));
      item.states.set(o.state, o);
      if (pieces.has(o.file)) item.piece = true;
    }
    for (const item of this.items.values()) {
      if (item.piece) continue;
      item.img = packImage(scene, 0, 0, textureKey([...item.states.values()][0]!.file)).setOrigin(0).setVisible(false);
      if (item.kind === 'exit') item.words = scene.add.text(0, 0, '', { fontFamily: MAP_FONT, fontSize: '16px', fontStyle: 'bold', color: '#fff6e0', backgroundColor: '#5b3a1cdd', padding: { x: 8, y: 4 } }).setOrigin(0.5, 1).setVisible(false);
    }
  }

  /** A shut pillar of light shows its softened picture (fxBake.ts), everything else its own. */
  private pictureOf(o: PackObject): string {
    const def = o.kind === 'gate' && o.state === 'closed' ? this.map.gates.find((g) => g.id === o.id) : undefined;
    const style = def && gateStyle(def.id, def.element, def.look);
    const open = this.items.get(objectKey(o.kind, o.id))?.states.get('open');
    return style?.pillar && open ? softPillar(this.scene, o, open, style) : textureKey(o.file);
  }

  /** How solid an object is drawn now (1: whole, less: opened round someone behind it). */
  see(key: string): number {
    return this.opening.see(key);
  }

  /** Every object in the state of `s`; `pos` is the party's feet, `bodies` its members. */
  frame(s: AdventureSceneState, pos: { x: number; y: number }, bodies: readonly Body[], dtMs: number) {
    for (const [key, item] of this.items) {
      const { img } = item;
      if (!img) continue;
      const state = objectState(item.kind, item.id, s);
      const o = item.states.get(state);
      if (!o) continue;
      if (state !== item.state) {
        item.state = state;
        img.setTexture(this.pictureOf(o)).setPosition(objectLeft(o, this.pack.width), o.chan[1] - o.ay).setDisplaySize(o.w, o.h).setDepth(depthOf({ layer: o.lop, y: o.chan[1] }));
      }
      const box = item.kind === 'chest' ? this.clearBox : null;
      const over = box !== null && img.x < box.x + box.w && img.x + o.w > box.x && img.y < box.y + box.h && img.y + o.h > box.y;
      const solid = objectSpent(item.kind, item.id, s) ? SPENT_ALPHA : 1;
      img.setVisible(this.shown && !over).setAlpha(solid);
      if (canOpen(item.kind)) this.opening.frame(key, img, o, bodies, dtMs, solid);
      if (item.words) {
        // A tall door can have its art anchor several tiles from the actual entrance.
        const exit = this.map.exits.find(e => e.id === item.id);
        const near = state === 'locked' && !!exit && distanceToThing(this.map, pos, exit) < WORDS_NEAR;
        const text = lockWords(s.exits.find((e) => e.id === item.id)?.lock ?? null);
        if (item.words.text !== text) item.words.setText(text);
        if (near) this.placeWords(item.words, o, pos);
        item.words.setVisible(this.shown && near);
      }
    }
  }

  /** Over the exit's picture and over the leader's head, kept whole inside the picture on screen and clear of the notice bell (logic/map2d/words.ts). */
  private placeWords(words: Phaser.GameObjects.Text, o: PackObject, pos: { x: number; y: number }) {
    const { area, bell, spot } = this;
    const { worldView: view, zoom } = this.scene.cameras.main;
    area.left = Math.max(0, view.x);
    area.top = Math.max(0, view.y);
    area.right = Math.min(this.pack.width, view.right);
    area.bottom = Math.min(this.pack.height, view.bottom);
    // Game px per CSS px of the page (the bell is the page's).
    const k = this.scene.scale.displayScale.x / Math.max(0.01, zoom);
    bell.left = view.right - BELL.width * k;
    bell.right = view.right;
    bell.top = view.y + BELL.top * k;
    bell.bottom = view.y + BELL.bottom * k;
    // The map buttons share the top right corner with the bell. Their actual size depends on
    // the language and HUD scale. Read the layout only while a locked door is in reach.
    const canvas = this.scene.game.canvas;
    for (const element of canvas.ownerDocument.querySelectorAll('.adventure-explore__where, .notices__bell')) {
      const hud = element.getBoundingClientRect();
      if (!hud.width) continue;
      const screen = canvas.getBoundingClientRect();
      bell.left = Math.min(bell.left, view.right - (screen.right - hud.left) * k);
      bell.top = view.y;
      bell.bottom = Math.max(bell.bottom, view.y + (hud.bottom - screen.top) * k);
    }
    spot.x = objectLeft(o, this.pack.width) + o.ax;
    spot.y = Math.min(o.chan[1] - o.h - 6, pos.y - HEAD_ABOVE);
    keepWords(spot, words.width, words.height, area, bell, WORDS_ROOM / Math.max(0.01, zoom));
    words.setPosition(spot.x, spot.y).setDepth(Math.max(o.chan[1], pos.y) + 1);
  }

  setVisible(on: boolean) {
    this.shown = on;
    for (const item of this.items.values()) {
      item.img?.setVisible(on && item.state !== '');
      if (!on) item.words?.setVisible(false);
    }
  }

  report(): ThingReport[] {
    return [...this.items.values()].map((i) => {
      const o = i.states.get(i.state) ?? [...i.states.values()][0];
      const img = i.img;
      return {
        kind: i.kind,
        id: i.id,
        state: i.piece ? 'default' : i.state,
        piece: i.piece,
        visible: i.piece || (img?.visible ?? false),
        alpha: img?.alpha ?? 1,
        x: o ? o.chan[0] : 0,
        y: o ? o.chan[1] : 0,
        w: o?.w ?? 0,
        h: o?.h ?? 0,
        left: o ? objectLeft(o, this.pack.width) : 0,
        top: o ? o.chan[1] - o.ay : 0,
        words: i.words?.visible ? i.words.text : null,
        wordsBox: i.words?.visible ? { left: i.words.x - i.words.width / 2, top: i.words.y - i.words.height, right: i.words.x + i.words.width / 2, bottom: i.words.y } : null,
      };
    });
  }

  dispose() {
    for (const item of this.items.values()) {
      item.img?.destroy();
      item.words?.destroy();
    }
    this.items.clear();
    this.opening.dispose();
  }
}
