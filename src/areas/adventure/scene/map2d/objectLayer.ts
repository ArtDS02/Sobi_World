// What the layered 2D map draws from the game's own state each frame (decision 095): the enemy groups (where the game puts them,
// the enemy the trip chose, gone once beaten, the Zzz of a sleeping one, the tag of a strong one, the size of its rank, a shadow)
// and the glint over a chest the party is near. The creatures baked into the pack are not drawn (PackView leaves them out): a
// group whose enemy is the species baked at its place wears the pack's toned picture, any other enemy its own map picture.
// Tags, Zzz and the glint are the classic map's own (foeMarks.ts); the corruption marks are foeGrowth.ts. Phaser only.
import { bakedShadow, placeShadow, softShadow, type FoeShadow } from './foeBody';
import { packImage } from './packImage';
import * as Phaser from 'phaser';
import { AB, type AreaMap } from '../../logic/config/content';
import { hasHalos } from '../../logic/map2d/foeContrast';
import { mustFlip, type Facing } from '../../logic/map2d/foeFacing';
import { packFoeFor } from '../../logic/map2d/foes';
import { breathAt, breathOf, type Breath } from '../../logic/map2d/fxMotion';
import { textureKey as packKey, type Pack } from '../../logic/map2d/pack';
import { groupPosition, thingsOf } from '../../logic/maps';
import { FALLBACK_PROP_KEY, textureKey } from '../../../../ui/world/keys';
import { foeInReach } from '../foeTouch';
import { chestSparkle, fadeLabel, foeLabel, NO_MARKS, sleepMark, type CorruptionMarks } from '../foeMarks';
import { crystal, growthMarks, placeGrowth, pulseGrowth } from './foeGrowth';
import { foeHalo, type FoeHalo } from './foeHalo';
import { guardLine, placeLine } from './guardLine';
import { ensureBlob } from '../mapDepthKit';
import { MIMIC_ART } from '../mapKit';
import { CORRUPTION_TINT } from '../mapView';
import type { AdventureSceneState, SceneGroup } from '../sceneState';

interface FoeView {
  visible?: boolean;
  parts?: Phaser.GameObjects.GameObject[];
  /** The art id and look this picture was built for: another enemy (a new trip) or a mimic gone makes a new one. */
  art: string;
  disguised: boolean;
  img: Phaser.GameObjects.Image;
  sx: number;
  sy: number;
  breath: Breath;
  shadow: FoeShadow;
  label: Phaser.GameObjects.Container;
  title: string | null;
  aura: Phaser.GameObjects.Image | null;
  halo: FoeHalo | null;
  zzz: Phaser.GameObjects.Image | Phaser.GameObjects.Text | null;
  marks: CorruptionMarks;
  packed: boolean;
  face: Facing;
}

/** What a script reads of the drawn groups and glints (`window.map2dGame.objects()`). */
export interface ObjectsReport {
  foes: { id: string; x: number; y: number; visible: boolean; art: string; packed: boolean; zzz: boolean; label: boolean; title: string | null; depth: number; face: Facing; flipped: boolean; tall: number; rise: number; breathMs: number; asleep: boolean }[];
  hints: { id: string; x: number; y: number; alpha: number }[];
}

export class ObjectLayer {
  private readonly foes = new Map<string, FoeView>();
  private readonly spots = new Map<string, { x: number; y: number }>();
  private readonly sparkles = new Map<string, Phaser.GameObjects.Text>();
  private shown = true;
  private lastTime = 0;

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
    return f.parts ??= [f.img, f.shadow.img, f.label, ...(f.aura ? [f.aura] : []), ...(f.halo ? [f.halo.img] : []), ...(f.zzz ? [f.zzz] : []), ...(f.marks.veins ? [f.marks.veins] : []), ...f.marks.spikes];
  }

  private drop(f: FoeView) {
    for (const o of this.all(f)) o.destroy();
  }

  private key(id: string): string {
    const k = textureKey(id);
    return this.scene.textures.exists(k) ? k : FALLBACK_PROP_KEY;
  }

  private build(g: SceneGroup, at: { x: number; y: number }): FoeView {
    const { scene } = this;
    const t = this.map.tile;
    const baked = g.disguised ? null : packFoeFor(this.pack, g.id, g.art);
    const mimic = scene.textures.exists(textureKey(MIMIC_ART)) ? textureKey(MIMIC_ART) : this.key('adv_chest');
    let img: Phaser.GameObjects.Image;
    let size: number;
    let ratio: number;
    let shadow: FoeShadow;
    const face: Facing = (!g.disguised && this.map.groups.find((m) => m.id === g.id)?.face) || 'right';
    if (baked) {
      const { piece, monster } = baked;
      img = packImage(scene, 0, 0, packKey(piece.key)).setOrigin(piece.ax / piece.w, piece.ay / piece.h).setDisplaySize(piece.w, piece.h);
      size = piece.h / t;
      ratio = piece.w / piece.h;
      shadow = bakedShadow(scene, packKey(monster.shadow), monster.sx, monster.sy, piece.x, piece.y);
    } else {
      img = packImage(scene, 0, 0, g.disguised ? mimic : this.key(g.art)).setOrigin(0.5, 1);
      size = g.disguised ? 1 : g.size;
      const frameH = g.disguised ? 1 : g.drawn.frameH;
      const shape = img.height > 0 ? img.width / img.height : 1;
      ratio = g.disguised ? shape : g.drawn.w / g.size;
      img.setOrigin(0.5, g.disguised ? 1 : 1 - g.drawn.foot).setDisplaySize(frameH * t * shape, frameH * t).setFlipX(!g.disguised && mustFlip(g.art, face));
      shadow = softShadow(scene, this.pack, size * t * ratio * 0.72, g.corruption >= 3);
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
      breath: breathOf(g.id, g.kind, g.asleep, g.art),
      shadow,
      label: foeLabel(scene, g.name, packKey),
      title,
      aura,
      halo: g.disguised || !hasHalos(this.map.zoneId) ? null : foeHalo(scene, img, at, this.pack.width),
      zzz: g.asleep ? sleepMark(scene, t) : null,
      marks: g.disguised ? NO_MARKS : growthMarks(scene, g.corruption, at, size * t, ratio, this.pack.width),
      packed: baked !== null,
      face,
    };
  }

  /** The groups and glints for one frame of `s`; `pos` is the party's feet. */
  frame(s: AdventureSceneState, pos: { x: number; y: number }, time: number, still: boolean) {
    if (!this.shown) return;
    const dt = Math.max(0, time - this.lastTime);
    this.lastTime = time;
    // The foe in reach is named in the bubble over it (exploreBubble.ts), not on the canvas.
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
        view = this.build(g, at);
        this.foes.set(g.id, view);
        // A group never moves. Reassigning a depth queues a sort of the entire scene.
        view.img.setDepth(at.y);
        view.aura?.setDepth(at.y - 2);
        view.halo?.img.setDepth(at.y - 0.5);
        view.zzz?.setDepth(at.y + 1);
        view.shadow.img.setDepth(at.y - 1.6);
        placeGrowth(view.marks, at, view.img.displayWidth, view.img.displayHeight, view.face);
        // What a guard holds besides its own feet is grown shut, and opens with it.
        const row = this.map.groups.find((m) => m.id === g.id);
        const line = row ? placeLine(guardLine(this.map, row, g.art), (size) => crystal(this.scene, at, size, this.pack.width)) : [];
        if (line.length) view.marks = { veins: view.marks.veins, spikes: [...view.marks.spikes, ...line] };
        delete view.parts;
      }
      this.place(view, g, at, pos, time, dt, still, g.id !== reach);
    }
  }

  private place(view: FoeView, g: SceneGroup, at: { x: number; y: number }, pos: { x: number; y: number }, time: number, dt: number, still: boolean, tag: boolean) {
    if (view.visible !== !g.defeated) {
      view.visible = !g.defeated;
      for (const o of this.all(view)) (o as Phaser.GameObjects.Image).setVisible(view.visible);
    }
    if (g.defeated) return;
    // Groups stand still and breathe on their own beat, a sleeping one slower under its Zzz; a flyer hovers and bobs.
    const body = breathAt(view.breath, time, still);
    const { phase } = view.breath;
    const { img } = view;
    view.aura?.setPosition(at.x, at.y - img.displayHeight * 0.2).setAlpha(0.2 + 0.06 * g.corruption + (still ? 0 : 0.08 * Math.sin(time / 420 + phase)));
    view.zzz?.setPosition(at.x + img.displayWidth * 0.45, at.y - img.displayHeight * 0.7 - (still ? 0 : 6 + 6 * Math.sin(time / 600 + phase)));
    img.setPosition(at.x, at.y + 6 - body.rise).setScale(view.sx * body.sx, view.sy * body.sy);
    view.halo?.img.setPosition(img.x, img.y).setScale(img.scaleX * view.halo.k, img.scaleY * view.halo.k);
    pulseGrowth(view.marks, still ? 0 : Math.sin(time / 420 + phase));
    placeShadow(view.shadow, at.x, at.y, body.shadow);
    const show = tag && !g.disguised && Math.hypot(at.x - pos.x, at.y - pos.y) < AB.explore.foeInfo * this.map.tile;
    fadeLabel(view.label, show, dt, still);
    if (view.label.visible) view.label.setPosition(at.x, at.y - img.displayHeight - 4 - view.breath.hover);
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
        face: f.face,
        flipped: f.img.flipX,
        tall: f.img.displayHeight,
        rise: f.shadow.img.y - f.shadow.dy + 6 - f.img.y,
        breathMs: f.breath.period,
        asleep: f.zzz !== null,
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
