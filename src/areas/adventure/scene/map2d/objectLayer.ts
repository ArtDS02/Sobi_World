// What the layered 2D map draws from the game's own state each frame (decision 095): the enemy groups (where the game puts them,
// the enemy the trip chose, gone once beaten, the Zzz of a sleeping one, the tag of a strong one, the size of its rank, a shadow)
// and the glint over a chest the party is near. The creatures baked into the pack are not drawn (PackView leaves them out): a
// group whose enemy is the species baked at its place wears the pack's toned picture, any other enemy its own map picture.
// Tags, Zzz, corruption marks and the glint are the classic map's own (foeMarks.ts). Phaser only.
import { packImage } from './packImage';
import { trialMap } from '../../logic/config/reviewScope';
import * as Phaser from 'phaser';
import { AB, type AreaMap } from '../../logic/config/content';
import { packFoeFor } from '../../logic/map2d/foes';
import { textureKey as packKey, type Pack } from '../../logic/map2d/pack';
import { groupPosition, thingsOf } from '../../logic/maps';
import { FALLBACK_PROP_KEY, textureKey } from '../../../../ui/world/keys';
import { foeInReach } from '../foeTouch';
import { chestSparkle, corruptionMarks, foeLabel, NO_MARKS, placeMarks, sleepMark, type CorruptionMarks } from '../foeMarks';
import { ensureBlob } from '../mapDepthKit';
import { MIMIC_ART } from '../mapKit';
import { CORRUPTION_TINT } from '../mapView';
import type { AdventureSceneState, SceneGroup } from '../sceneState';

/** The shadow of a creature baked in the pack lies under the ground pictures, as in the pack's own view. */
const PACK_SHADOW_DEPTH = -25;

interface FoeView {
  visible?: boolean;
  parts?: Phaser.GameObjects.GameObject[];
  /** The art id and look this picture was built for: another enemy (a new trip) or a mimic gone makes a new one. */
  art: string;
  disguised: boolean;
  img: Phaser.GameObjects.Image;
  sx: number;
  sy: number;
  phase: number;
  shadow: Phaser.GameObjects.Image | Phaser.GameObjects.Ellipse;
  /** Offset of the baked shadow from the group's feet. */
  shadowFrom: { x: number; y: number } | null;
  label: Phaser.GameObjects.Container;
  title: string | null;
  aura: Phaser.GameObjects.Image | null;
  zzz: Phaser.GameObjects.Image | Phaser.GameObjects.Text | null;
  marks: CorruptionMarks;
  packed: boolean;
}

/** What a script reads of the drawn groups and glints (`window.map2dGame.objects()`). */
export interface ObjectsReport {
  foes: { id: string; x: number; y: number; visible: boolean; art: string; packed: boolean; zzz: boolean; label: boolean; title: string | null; depth: number }[];
  hints: { id: string; x: number; y: number; alpha: number }[];
}

export class ObjectLayer {
  private readonly foes = new Map<string, FoeView>();
  private readonly spots = new Map<string, { x: number; y: number }>();
  private readonly sparkles = new Map<string, Phaser.GameObjects.Text>();
  private shown = true;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly map: AreaMap,
    private readonly pack: Pack,
  ) {
    ensureBlob(scene);
    const t = map.tile;
    for (const group of map.groups) this.spots.set(group.id, groupPosition(map, group));
    for (const th of thingsOf(map)) if (th.kind === 'chest') this.sparkles.set(th.id, chestSparkle(scene, (th.x + 0.5) * t, (th.y - 0.2) * t));
  }

  private all(f: FoeView): Phaser.GameObjects.GameObject[] {
    return f.parts ??= [f.img, f.shadow, f.label, ...(f.aura ? [f.aura] : []), ...(f.zzz ? [f.zzz] : []), ...(f.marks.veins ? [f.marks.veins] : []), ...f.marks.spikes];
  }

  private drop(f: FoeView) {
    for (const o of this.all(f)) o.destroy();
  }

  private key(id: string): string {
    const k = textureKey(id);
    return this.scene.textures.exists(k) ? k : FALLBACK_PROP_KEY;
  }

  private build(g: SceneGroup): FoeView {
    const { scene } = this;
    const t = this.map.tile;
    const baked = g.disguised ? null : packFoeFor(this.pack, g.id, g.art);
    const mimic = scene.textures.exists(textureKey(MIMIC_ART)) ? textureKey(MIMIC_ART) : this.key('adv_chest');
    let img: Phaser.GameObjects.Image;
    let size: number;
    let ratio: number;
    let shadow: FoeView['shadow'];
    let shadowFrom: FoeView['shadowFrom'] = null;
    if (baked) {
      const { piece, monster } = baked;
      img = packImage(scene, 0, 0, packKey(piece.key)).setOrigin(piece.ax / piece.w, piece.ay / piece.h).setDisplaySize(piece.w, piece.h);
      size = piece.h / t;
      ratio = piece.w / piece.h;
      shadow = packImage(scene, monster.sx, monster.sy, packKey(monster.shadow)).setOrigin(0).setDepth(PACK_SHADOW_DEPTH);
      shadowFrom = { x: monster.sx + 6 - piece.x, y: monster.sy + 6 - piece.y };
    } else {
      img = packImage(scene, 0, 0, g.disguised ? mimic : this.key(g.art)).setOrigin(0.5, 1);
      size = g.disguised ? 1 : g.size;
      const frameH = g.disguised ? 1 : g.drawn.frameH;
      const shape = img.height > 0 ? img.width / img.height : 1;
      ratio = g.disguised ? shape : g.drawn.w / g.size;
      img.setOrigin(0.5, g.disguised ? 1 : 1 - g.drawn.foot).setDisplaySize(frameH * t * shape, frameH * t);
      shadow = scene.add.ellipse(0, 0, size * t * ratio * 0.7, size * t * 0.18, g.corruption >= 3 ? 0x3a0a4a : 0x000000, g.corruption >= 3 ? 0.4 : 0.22);
    }
    img.setTint(g.disguised ? 0xffffff : g.affix?.golden ? 0xffe27a : (CORRUPTION_TINT[g.corruption - 1] ?? 0xffffff));
    const aura = g.corruption >= 3 && !g.disguised ? packImage(scene, 0, 0, 'adv-fx-blob').setDisplaySize(size * t * ratio * 1.3, size * t * 0.75).setTint(0x4a0f6a).setAlpha(0) : null;
    const title = g.affix?.name ?? g.title;
    return {
      art: g.art,
      disguised: g.disguised,
      img,
      sx: img.scaleX,
      sy: img.scaleY,
      phase: [...g.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7) % 100,
      shadow,
      shadowFrom,
      label: foeLabel(scene, g.kind, g.elements, g.count, title, g.corruption, g.asleep, trialMap() ? packKey : undefined),
      title,
      aura,
      zzz: g.asleep ? sleepMark(scene, t) : null,
      marks: g.disguised ? NO_MARKS : corruptionMarks(scene, g.corruption, size * t, ratio),
      packed: baked !== null,
    };
  }

  /** The groups and glints for one frame of `s`; `pos` is the party's feet. */
  frame(s: AdventureSceneState, pos: { x: number; y: number }, time: number, still: boolean) {
    if (!this.shown) return;
    // The foe in reach shows its tag in the bubble over it (exploreBubble.ts), not on the canvas.
    const reach = foeInReach(s, this.map, pos);
    for (const g of s.groups) {
      const at = this.spots.get(g.id);
      if (!at) continue;
      let view = this.foes.get(g.id);
      if (view && (view.art !== g.art || view.disguised !== g.disguised)) {
        this.drop(view);
        view = undefined;
      }
      if (!view) {
        view = this.build(g);
        this.foes.set(g.id, view);
        // A group never moves. Reassigning a depth queues a sort of the entire scene.
        view.img.setDepth(at.y);
        view.aura?.setDepth(at.y - 2);
        view.zzz?.setDepth(at.y + 1);
        if (!view.shadowFrom) view.shadow.setDepth(at.y - 1);
      }
      this.place(view, g, at, pos, time, still, g.id !== reach);
    }
  }

  private place(view: FoeView, g: SceneGroup, at: { x: number; y: number }, pos: { x: number; y: number }, time: number, still: boolean, tag: boolean) {
    if (view.visible !== !g.defeated) {
      view.visible = !g.defeated;
      for (const o of this.all(view)) (o as Phaser.GameObjects.Image).setVisible(view.visible);
    }
    if (g.defeated) return;
    // Groups stand still and breathe: a slow squash and stretch on each one's own beat; a sleeping one slower, under its Zzz.
    const beat = still ? 0 : Math.sin(time / ((g.asleep ? 1500 : 760) + view.phase * 9) + view.phase);
    const { img } = view;
    view.aura?.setPosition(at.x, at.y - img.displayHeight * 0.2).setAlpha(0.2 + 0.06 * g.corruption + (still ? 0 : 0.08 * Math.sin(time / 420 + view.phase)));
    view.zzz?.setPosition(at.x + img.displayWidth * 0.45, at.y - img.displayHeight * 0.7 - (still ? 0 : 6 + 6 * Math.sin(time / 600 + view.phase)));
    img.setPosition(at.x, at.y + 6).setScale(view.sx * (1 - 0.018 * beat), view.sy * (1 + 0.035 * beat));
    placeMarks(view.marks, at, img.displayWidth, still ? 0 : Math.sin(time / 420 + view.phase));
    if (view.shadowFrom && view.shadow instanceof Phaser.GameObjects.Image) {
      view.shadow.setPosition(at.x + view.shadowFrom.x, at.y + view.shadowFrom.y);
    } else view.shadow.setPosition(at.x, at.y + 4).setScale(1 - 0.06 * beat, 1);
    const show = tag && !g.disguised && Math.hypot(at.x - pos.x, at.y - pos.y) < AB.explore.foeInfo * this.map.tile;
    if (view.label.visible !== show) view.label.setVisible(show);
    if (show) view.label.setPosition(at.x, at.y - img.displayHeight - 4);
  }

  /** The glint over chest `id` at strength `k` (0 = none). */
  chestHint(id: string, k: number) {
    this.sparkles.get(id)?.setAlpha(k);
  }

  setVisible(on: boolean) {
    this.shown = on;
    for (const f of this.foes.values()) {
      f.visible = on;
      for (const o of this.all(f)) (o as Phaser.GameObjects.Image).setVisible(on);
    }
    for (const sp of this.sparkles.values()) sp.setVisible(on);
  }

  report(): ObjectsReport {
    return {
      foes: [...this.foes].map(([id, f]) => ({
        id,
        x: f.img.x,
        y: f.img.y - 6,
        visible: f.img.visible,
        art: f.art,
        packed: f.packed,
        zzz: f.zzz?.visible ?? false,
        label: f.label.visible,
        title: f.title,
        depth: f.img.depth,
      })),
      hints: [...this.sparkles].map(([id, sp]) => ({ id, x: sp.x, y: sp.y, alpha: sp.alpha })),
    };
  }

  dispose() {
    for (const f of this.foes.values()) this.drop(f);
    for (const sp of this.sparkles.values()) sp.destroy();
    this.foes.clear();
    this.sparkles.clear();
  }
}
