// The things of the layered 2D map in the state the game says (decision 095): each object of the pack shows the picture of its
// state each frame (a chest closed or open, a gate shut or gone, a barrier across a way out while it is shut, the portal off or on), from the pack's own
// table and the game's lists, never from a piece's name. The words at the ways out are ExitSigns'.
// An object that is a scene piece (the landmark) is drawn by PackView and only listed. Phaser only.
import { packImage } from './packImage';
import type * as Phaser from 'phaser';
import type { AreaMap } from '../../logic/config/content';
import { depthOf, type Body } from '../../logic/map2d/layers';
import { gateStyle } from '../../logic/map2d/fxSpots';
import { softPillar } from './fxBake';
import { canOpen, ObjectOpening } from './objectOpening';
import { objectKey } from '../../logic/map2d/bind';
import { objectLeft, objectSpent, objectState } from '../../logic/map2d/objectState';
import { textureKey, type ObjectKind, type Pack, type PackObject } from '../../logic/map2d/pack';
import type { AdventureSceneState } from '../sceneState';

const SPENT_ALPHA = 0.55;
/** The barrier across a way out thins away in this long (ms) once the way is open. */
const GONE_MS = 600;

interface Item {
  kind: ObjectKind;
  id: string;
  states: Map<string, PackObject>;
  /** A piece of the scene: drawn by PackView, nothing to switch. */
  piece: boolean;
  img: Phaser.GameObjects.Image | null;
  state: string;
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
}

export class StateLayer {
  private readonly items = new Map<string, Item>();
  private readonly opening: ObjectOpening;
  private shown = true;
  /** Dev: chests over this box are not drawn (a script's picture of the whole thing there). */
  clearBox: { x: number; y: number; w: number; h: number } | null = null;

  constructor(private readonly scene: Phaser.Scene, private readonly pack: Pack, private readonly map: AreaMap) {
    this.opening = new ObjectOpening(scene.textures);
    const pieces = new Set(pack.pieces.map((p) => p.key));
    for (const o of pack.objects ?? []) {
      const key = objectKey(o.kind, o.id);
      let item = this.items.get(key);
      if (!item) this.items.set(key, (item = { kind: o.kind, id: o.id, states: new Map(), piece: false, img: null, state: '' }));
      item.states.set(o.state, o);
      if (pieces.has(o.file)) item.piece = true;
    }
    for (const item of this.items.values()) {
      if (item.piece) continue;
      item.img = packImage(scene, 0, 0, textureKey([...item.states.values()][0]!.file)).setOrigin(0).setVisible(false);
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

  /** Every object in the state of `s`; `bodies` are the party's members. */
  frame(s: AdventureSceneState, bodies: readonly Body[], dtMs: number) {
    for (const [key, item] of this.items) {
      const { img } = item;
      if (!img) continue;
      const state = objectState(item.kind, item.id, s);
      const o = item.states.get(state);
      if (!o) {
        // A way out that has opened: what barred it thins away, nothing takes its place.
        const left = item.state === '' ? 0 : Math.max(0, img.alpha - dtMs / GONE_MS);
        img.setAlpha(left).setVisible(this.shown && left > 0);
        if (left === 0) item.state = '';
        continue;
      }
      if (state !== item.state) {
        item.state = state;
        img.setTexture(this.pictureOf(o)).setPosition(objectLeft(o, this.pack.width), o.chan[1] - o.ay).setDisplaySize(o.w, o.h).setDepth(depthOf({ layer: o.lop, y: o.chan[1] }));
      }
      const box = item.kind === 'chest' ? this.clearBox : null;
      const over = box !== null && img.x < box.x + box.w && img.x + o.w > box.x && img.y < box.y + box.h && img.y + o.h > box.y;
      const solid = objectSpent(item.kind, item.id, s) ? SPENT_ALPHA : 1;
      img.setVisible(this.shown && !over).setAlpha(solid);
      if (canOpen(item.kind)) this.opening.frame(key, img, o, bodies, dtMs, solid);
    }
  }

  setVisible(on: boolean) {
    this.shown = on;
    for (const item of this.items.values()) item.img?.setVisible(on && item.state !== '');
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
      };
    });
  }

  dispose() {
    for (const item of this.items.values()) {
      item.img?.destroy();
    }
    this.items.clear();
    this.opening.dispose();
  }
}
