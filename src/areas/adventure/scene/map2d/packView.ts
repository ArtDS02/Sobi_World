// What a layered map pack looks like in Phaser (docs/maps/MAP_2D_LESSONS.md §6b): the baked ground, one picture per
// piece in its depth band, the breathing monsters (pictures only), corruption, the seal's shadow, light, vignette and
// drifting motes. Per frame it fades what covers the leader, opens the hidden area and shows the seal broken or whole.
// Same numbers as the trial page (tools/map2d). It owns every `m2d:` texture and removes them all on dispose.
import { packImage } from './packImage';
import * as Phaser from 'phaser';
import type { Vec } from '../../../../systems/character';
import { walkableOf } from '../../logic/map2d/grid';
import { type Body, CoverStack, DEPTH, depthOf, fadeStep, hiddenBodies, HOLD_BELOW, inPolygon, partyBodies, revealStep } from '../../logic/map2d/layers';
import { pictureOf, textureKey, type Pack, type Piece } from '../../logic/map2d/pack';
import { AlphaMasks } from './alphaMasks';
import { ShaderWarm } from './shaderWarm';
import { setCover, type Cover } from './coverPipeline';

/** Drifting spores, then falling leaves. */
const MOTES = 74;
const SPORES = 52;
const MOTE_KEY = textureKey('fx-mote');
const LEAF_KEY = textureKey('fx-leaf');
const MASK_DEPTH = DEPTH.vignette + 1;
/** Pieces reach past the pack's frame, where nothing is baked: they show as black shapes. A flat surround cuts them off. */
export const SURROUND_DEPTH = DEPTH.vignette + 2;
const SURROUND = 4000;
export const PACK_BACKGROUND = 0x16141c;
/** A piece counts as faded below this alpha (the trial page reports the same). */
const FADED_BELOW = 0.9;

export class PackView {
  private objects: Phaser.GameObjects.GameObject[] = [];
  /** `alpha`: reads the piece's picture in the piece's own px (the picture itself may be stored at another size); made once, not per frame. */
  private pieces: { p: Piece; img: Phaser.GameObjects.Image; alpha: (x: number, y: number) => number | null; cover: Cover }[] = [];
  private monsters: { img: Phaser.GameObjects.Image; sx: number; sy: number; phase: number }[] = [];
  private motes: { img: Phaser.GameObjects.Image; speed: number; sway: number; leaf: boolean }[] = [];
  private mask!: Phaser.GameObjects.Graphics;
  private broken = false;
  private shown = 0;
  private readonly fades = new Map<string, number>();
  private disposed = false;
  /** The baked violet stain of the area (`tha-hoa`): it goes once the zone is cleansed (purifyLayer.ts). */
  readonly stain: Phaser.GameObjects.Image;
  private readonly alphas: AlphaMasks;
  private readonly stack = new CoverStack();
  /** The party's bodies now (one list, refilled each frame: the see-through pieces read it when they are drawn). */
  private readonly bodies: Body[] = [];
  private warmOrder: string[] | null = null;
  private readonly shaders: ShaderWarm;

  /** `monsters` false: the creatures baked into the pack are left out (the game draws its groups itself). */
  /** `air` false: no motes and leaves of its own (the game has its zone's, airFx.ts). */
  constructor(private readonly scene: Phaser.Scene, private readonly pack: Pack, monsters = true, air = true) {
    this.alphas = new AlphaMasks(scene.textures);
    const { width, height } = pack;
    const full = (name: string, depth: number) => this.keep(packImage(scene, 0, 0, textureKey(name)).setOrigin(0).setDisplaySize(width, height).setDepth(depth));
    full('nen', -30);
    full('bong-phong-an', -29);
    this.stain = full('tha-hoa', -28);
    for (const p of pack.pieces) {
      if (p.monster || p.variantOf) continue;
      const img = this.keep(packImage(scene, p.x - p.ax, p.y - p.ay, textureKey(pictureOf(p))).setOrigin(0).setDisplaySize(p.w, p.h).setDepth(depthOf(p)));
      if (p.onlyOpen) img.setAlpha(0);
      const cover = { x: p.x - p.ax, y: p.y - p.ay, w: p.w, h: p.h, foot: p.layer === 3 ? Infinity : p.y, bodies: this.bodies };
      this.pieces.push({ p, img, cover, alpha: (x, y) => this.alphas.at(img.texture.key, (x * img.width) / p.w, (y * img.height) / p.h) });
    }
    for (const m of monsters ? pack.monsters : []) {
      const p = pack.pieces.find((x) => x.key === m.key)!;
      this.keep(packImage(scene, m.sx, m.sy, textureKey(m.shadow)).setOrigin(0).setDepth(-25));
      const img = this.keep(packImage(scene, p.x, p.y, textureKey(p.key)).setOrigin(p.ax / p.w, p.ay / p.h).setDepth(depthOf(p)));
      this.monsters.push({ img, sx: img.scaleX, sy: img.scaleY, phase: this.monsters.length * 1.9 });
    }
    this.shaders = new ShaderWarm(scene);
    if (air) this.air();
    full('sang', DEPTH.light).setBlendMode(Phaser.BlendModes.SCREEN);
    full('toi-ria', DEPTH.vignette);
    this.mask = this.keep(scene.add.graphics().setDepth(MASK_DEPTH).setVisible(false));
    this.keep(scene.add.graphics().setDepth(SURROUND_DEPTH))
      .fillStyle(PACK_BACKGROUND, 1)
      .fillRect(-SURROUND, -SURROUND, SURROUND, height + 2 * SURROUND)
      .fillRect(width, -SURROUND, SURROUND, height + 2 * SURROUND)
      .fillRect(0, -SURROUND, width, SURROUND)
      .fillRect(0, height, width, SURROUND);
  }

  private keep<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.objects.push(o);
    return o;
  }

  /** Spores that drift and leaves that fall, over the whole pack. */
  private air() {
    const make = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
      const g = this.scene.make.graphics({}, false);
      draw(g);
      g.generateTexture(key, w, h);
      g.destroy();
    };
    make(MOTE_KEY, 8, 8, (g) => g.fillStyle(0xffe9b0, 0.35).fillCircle(4, 4, 4).fillStyle(0xfff6da, 0.9).fillCircle(4, 4, 1.6));
    make(LEAF_KEY, 14, 8, (g) => g.fillStyle(0x8f8a56, 0.9).fillEllipse(7, 4, 13, 6));
    for (let i = 0; i < MOTES; i += 1) {
      const leaf = i >= SPORES;
      const img = this.keep(packImage(this.scene, Math.random() * this.pack.width, Math.random() * this.pack.height, leaf ? LEAF_KEY : MOTE_KEY).setDepth(DEPTH.motes + i));
      if (!leaf) img.setBlendMode(Phaser.BlendModes.ADD);
      this.motes.push({ img, leaf, speed: leaf ? 16 + Math.random() * 16 : 3 + Math.random() * 6, sway: Math.random() * 6.28 });
    }
  }

  private drawMask() {
    this.mask.clear().fillStyle(0xdc1e28, 0.4);
    for (const r of walkableOf(this.pack, this.broken).obstacles) this.mask.fillRect(r.x, r.y, r.width, r.height);
  }

  /** Shows or hides the whole picture (the game's battle and camp go over the map). The dev mask keeps its own switch. */
  setVisible(on: boolean) {
    for (const o of this.objects) if (o !== this.mask) (o as Phaser.GameObjects.Image).setVisible(on);
  }

  /** Dev: the red overlay of the blocked cells. */
  toggleMask() {
    if (!this.mask.visible) this.drawMask();
    this.mask.setVisible(!this.mask.visible);
  }

  /** Shows the broken seal's own pictures (or the whole ones again). */
  setSeal(broken: boolean) {
    this.broken = broken;
    for (const { p, img } of this.pieces)
      if (p.seal !== undefined && p.seal === this.pack.brokenSeal) img.setTexture(textureKey(broken ? `${p.key}-vo` : p.key)).setDisplaySize(p.w, p.h);
    if (this.mask.visible) this.drawMask();
  }

  /** Dev: takes away the pieces that lie over `box` and stand in front of its foot or hang over it (null: all back), for a picture of the whole thing there. */
  clearOver(box: { x: number; y: number; w: number; h: number } | null) {
    for (const { p, img, cover } of this.pieces) {
      const over = box && p.layer >= 2 && cover.x < box.x + box.w && cover.x + cover.w > box.x && cover.y < box.y + box.h && cover.y + cover.h > box.y && cover.foot > box.y + box.h * 0.5;
      img.setVisible(!over);
    }
  }

  /** Everyone of the party this frame. */
  get party(): readonly Body[] {
    return this.bodies;
  }

  get revealed(): number {
    return this.shown;
  }

  /** `under`: the game's own answer to "is the party in the hidden area" (its cover); null = the pack's own polygon (trial page). */
  frame(leader: Vec, followers: readonly Vec[], dtMs: number, time: number, under: boolean | string | null = null) {
    this.shaders.frame(leader.x, leader.y);
    this.shown = revealStep(this.shown, (typeof under === 'string' ? true : under) ?? inPolygon(leader.x, leader.y, this.pack.hiddenArea), dtMs);
    const { bodies } = this;
    bodies.length = 0;
    bodies.push(...partyBodies(leader, followers));
    this.stack.next();
    for (let i = 0; i < this.pieces.length; i += 1) {
      const { p, img, alpha, cover } = this.pieces[i]!;
      if (p.hiddenCover || p.onlyOpen) {
        // Several secret areas can coexist. The original single-area packs share one fade.
        let alpha = this.shown;
        if (p.group?.startsWith('cover_')) {
          alpha = revealStep(this.fades.get(p.key) ?? 0, under === p.group || under === true, dtMs);
          this.fades.set(p.key, alpha);
        }
        img.setAlpha(p.hiddenCover ? 1 - alpha : alpha);
      } else if (p.layer === 2 || p.layer === 3) {
        // What stands in front of anyone of the party, or hangs over them, turns see-through while it really hides them.
        const bits = hiddenBodies(p, bodies, alpha, img.alpha < HOLD_BELOW);
        if (bits || img.alpha !== 1) {
          const next = fadeStep(img.alpha, bits !== 0, dtMs, this.stack.add(bits));
          img.setAlpha(!bits && next > 0.99999 ? 1 : next);
          setCover(img, img.alpha === 1 ? null : cover);
        }
      }
    }
    for (const m of this.monsters) {
      const k = Math.sin(time / 520 + m.phase);
      m.img.setScale(m.sx * (1 - k * 0.006), m.sy * (1 + k * 0.014));
    }
    for (const d of this.motes) {
      const { img } = d;
      img.x += (Math.sin(time / 900 + d.sway) * 9 + (d.leaf ? 9 : 2)) * (dtMs / 1000);
      img.y += (d.leaf ? d.speed : -d.speed) * (dtMs / 1000);
      if (d.leaf) img.rotation = Math.sin(time / 420 + d.sway) * 0.8;
      if (img.y > this.pack.height + 10 || img.y < -10) img.y = d.leaf ? -8 : this.pack.height + 8;
      if (img.x > this.pack.width + 10) img.x = -8;
    }
  }

  /**
   * Copies the alpha masks the cover test will ask for (layers 2 and 3, the broken seal's too), nearest to `near` first,
   * while `budgetMs` lasts; returns how many are left. Called each frame after the build, so walking into a piece never
   * pays for its copy (a large one costs tens of ms).
   */
  warmMasks(near: Vec, budgetMs: number): number {
    if (!this.warmOrder) {
      const covers = this.pieces.filter(({ p }) => (p.layer === 2 || p.layer === 3) && !p.hiddenCover && !p.onlyOpen);
      covers.sort((a, b) => Math.hypot(a.p.x - near.x, a.p.y - near.y) - Math.hypot(b.p.x - near.x, b.p.y - near.y));
      this.warmOrder = covers.flatMap(({ p }) => (p.seal !== undefined && p.seal === this.pack.brokenSeal ? [textureKey(p.key), textureKey(`${p.key}-vo`)] : [textureKey(pictureOf(p))]));
    }
    return this.alphas.warm(this.warmOrder, budgetMs);
  }

  /** Dev: alpha masks copied so far and the ms spent copying them. */
  get maskReads(): number { return this.alphas.reads; }
  get maskMs(): number { return this.alphas.readMs; }

  /** The pieces that are see-through now (hidden-area pieces not counted). */
  faded(): Piece[] {
    return this.pieces.filter(({ p, img }) => !p.hiddenCover && !p.onlyOpen && img.alpha < FADED_BELOW).map(({ p }) => p);
  }

  /** Every piece that is not fully solid now (hidden-area pieces not counted), with its alpha: what a strip of frames prints. */
  fading(): Record<string, number> {
    const out: Record<string, number> = {};
    for (const { p, img } of this.pieces) if (!p.hiddenCover && !p.onlyOpen && img.alpha < HOLD_BELOW) out[p.key] = Number(img.alpha.toFixed(3));
    return out;
  }

  /** The alpha of every piece of the hidden area: what shows only while it is open, and what covers it. */
  hidden(): { onlyOpen: number[]; cover: number[] } {
    const alphas = (pick: (p: Piece) => boolean | undefined) => this.pieces.filter(({ p }) => pick(p)).map(({ img }) => img.alpha);
    return { onlyOpen: alphas((p) => p.onlyOpen), cover: alphas((p) => p.hiddenCover) };
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.shaders.dispose();
    for (const o of this.objects) o.destroy();
    this.objects = [];
    this.pieces = [];
    this.monsters = [];
    this.motes = [];
    this.alphas.clear();
    removePackTextures(this.scene.textures);
  }
}

/** Every texture of a pack in the game (its pictures and the view's own two). */
export const packTextures = (textures: Phaser.Textures.TextureManager): string[] => textures.getTextureKeys().filter((k) => k.startsWith(textureKey('')));

export function removePackTextures(textures: Phaser.Textures.TextureManager) {
  for (const key of packTextures(textures)) {
    // Phaser releases the GL texture but leaves the original decoded bitmap to GC.
    const source = textures.get(key).getSourceImage();
    textures.remove(key);
    if (typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap) source.close();
  }
}
