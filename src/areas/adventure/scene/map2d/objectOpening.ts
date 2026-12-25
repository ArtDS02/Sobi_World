// The soft opening of the see-through pieces (coverPipeline.ts) for the objects of the map that a member of the party can stand
// behind: the spring, the portal and the shrine. Their moving light (objectFx.ts) dims by the same amount.
import type * as Phaser from 'phaser';
import { fadeStep, hiddenBodies, type Body } from '../../logic/map2d/layers';
import type { ObjectKind, PackObject } from '../../logic/map2d/pack';
import { AlphaMasks } from './alphaMasks';
import { setCover, type Cover } from './coverPipeline';

const OPENS: readonly ObjectKind[] = ['spring', 'portal', 'shrine'];

/** An object is a landmark: this much of the way it stays (a ghost of it is left in the opening). */
const LEFT = 0.56;

export const canOpen = (kind: ObjectKind): boolean => OPENS.includes(kind);

export class ObjectOpening {
  private readonly masks: AlphaMasks;
  private readonly covers = new Map<string, Cover & { see: number }>();

  constructor(textures: Phaser.Textures.TextureManager) {
    this.masks = new AlphaMasks(textures);
  }

  /** Opens or closes the picture `img` of object `o` round who stands behind it; `base`: how solid the picture is besides. */
  frame(key: string, img: Phaser.GameObjects.Image, o: PackObject, bodies: readonly Body[], dtMs: number, base: number) {
    const piece = { x: img.x, y: o.chan[1], ax: 0, ay: o.ay, w: o.w, h: o.h, layer: o.lop };
    let cover = this.covers.get(key);
    const see = cover?.see ?? 1;
    const alpha = (x: number, y: number) => this.masks.at(img.texture.key, (x * img.width) / o.w, (y * img.height) / o.h);
    const hides = hiddenBodies(piece, bodies, alpha, see < 1) !== 0;
    if (!hides && see === 1) return;
    if (!cover) this.covers.set(key, (cover = { x: 0, y: 0, w: 1, h: 1, foot: 0, bodies, see: 1 }));
    const next = fadeStep(see, hides, dtMs);
    cover.see = !hides && next > 0.999 ? 1 : Math.max(LEFT, next);
    Object.assign(cover, { x: img.x, y: img.y, w: o.w, h: o.h, foot: o.lop === 3 ? Infinity : o.chan[1], bodies, base });
    setCover(img, cover.see === 1 ? null : cover);
  }

  /** 1 = solid. */
  see(key: string): number {
    return this.covers.get(key)?.see ?? 1;
  }

  dispose() {
    this.masks.clear();
    this.covers.clear();
  }
}
