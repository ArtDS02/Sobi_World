// The state objects of a pack on the trial page: one picture per object, showing one of its states. An object that is a
// scene piece (a prop already standing in the scene) is drawn by the scene and has nothing to switch.
import type * as Phaser from 'phaser';
import { REQUIRED_STATES } from '../../src/areas/adventure/logic/map2d/bind';
import { depthOf } from '../../src/areas/adventure/logic/map2d/layers';
import type { Pack, PackObject } from '../../src/areas/adventure/logic/map2d/pack';

interface Shown {
  states: Map<string, PackObject>;
  order: readonly string[];
  state: string;
  img: Phaser.GameObjects.Image;
}

/** The object pictures to load: those that are not already a piece of the scene. */
export function objectFiles(pack: Pack): { key: string; path: string }[] {
  const pieces = new Set(pack.pieces.map((p) => p.key));
  return (pack.objects ?? []).filter((o) => !pieces.has(o.file)).map((o) => ({ key: o.file, path: pack.files[o.file]! }));
}

export class TrialObjects {
  private shown = new Map<string, Shown>();

  constructor(scene: Phaser.Scene, pack: Pack) {
    const pieces = new Set(pack.pieces.map((p) => p.key));
    for (const o of pack.objects ?? []) {
      if (pieces.has(o.file)) continue;
      const id = `${o.kind}:${o.id}`;
      let one = this.shown.get(id);
      if (!one) {
        one = { states: new Map(), order: REQUIRED_STATES[o.kind], state: REQUIRED_STATES[o.kind][0], img: scene.add.image(0, 0, o.file).setOrigin(0) };
        this.shown.set(id, one);
      }
      one.states.set(o.state, o);
    }
    for (const id of this.shown.keys()) this.show(id, this.shown.get(id)!.state);
  }

  get count(): number {
    return this.shown.size;
  }

  /** `id` = `<kind>:<object id>`; false when there is no such object or state. */
  show(id: string, state: string): boolean {
    const one = this.shown.get(id);
    const o = one?.states.get(state);
    if (!one || !o) return false;
    one.state = state;
    one.img
      .setTexture(o.file)
      .setPosition(o.chan[0] - o.ax, o.chan[1] - o.ay)
      .setDisplaySize(o.w, o.h)
      .setDepth(depthOf({ layer: o.lop, y: o.chan[1] }));
    return true;
  }

  /** Every object in its first state (closed, locked, off) or its last one (open, on). */
  setAll(open: boolean) {
    for (const [id, one] of this.shown) this.show(id, one.order[open ? one.order.length - 1 : 0]!);
  }

  states(): Record<string, string> {
    return Object.fromEntries([...this.shown].map(([id, one]) => [id, one.state]));
  }
}
