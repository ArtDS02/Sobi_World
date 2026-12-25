// The "harvest hand" pointer (decision 057, B3): over a flower (Cloud) or a crop (Garden) that can be picked now — ripe, or
// wilted — the pointer becomes a small sickle; anywhere else it is whatever it was. It never shows while a dialog or panel
// covers the world or while the tier / zone is changing. The picture is an inline PNG (a data URI: no file, no network), so it
// works the same in Electron and in the browser.
import type * as Phaser from 'phaser';

/** A crop can be picked when it is ripe, and still when it has wilted (it gives less). */
export const canHarvest = (stage: string | null | undefined): boolean => stage === 'ripe' || stage === 'wilted';

/** The hand shows only over something to pick, with the pointer on the scene, and nothing in the way. */
export const harvestHandShown = (v: { over: boolean; blocked: boolean }): boolean => v.over && !v.blocked;

export const HARVEST_CURSOR_SIZE = 32;
/** The point of the picture that picks: the tip of the blade. */
export const HARVEST_CURSOR_HOTSPOT = { x: 6, y: 3 } as const;

// A small sickle, its tip up-left (batch missing-01, `ui_cursor_harvest`): a 32 × 32 PNG kept inline, no file and no network.
const PNG =
  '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';

/** A CSS `cursor` value: the picture with its hotspot, and the plain pointer for a browser that refuses it. */
export const HARVEST_CURSOR = `url("data:image/png;base64,${PNG}") ${HARVEST_CURSOR_HOTSPOT.x} ${HARVEST_CURSOR_HOTSPOT.y}, pointer`;

type Img = Phaser.GameObjects.Image;

export interface HarvestCursorDeps {
  /** A dialog or panel covers the world, or the tier / zone is changing. */
  blocked: () => boolean;
  /** The pictures (bed and plant) of every plot that can be picked now. */
  targets: () => readonly Img[];
}

/** Watches the pointer every frame of `scene` and swaps the canvas pointer; puts the old one back as soon as it leaves. */
export function watchHarvestCursor(scene: Phaser.Scene, d: HarvestCursorDeps) {
  let on = false;
  const canvas = () => scene.input.manager.canvas;
  /** What the pointer would be without the hand: the pointer of the object under it (Phaser's own rule), else the default. */
  const plain = (): string => {
    const hit = scene.input.hitTestPointer(scene.input.activePointer) as Phaser.GameObjects.GameObject[];
    const own = hit.find((o) => o.input?.cursor)?.input?.cursor;
    return typeof own === 'string' ? own : (scene.input.manager.defaultCursor ?? '');
  };
  const check = () => {
    const p = scene.input.activePointer;
    const at = p.positionToCamera(scene.cameras.main) as Phaser.Math.Vector2;
    const over = scene.input.manager.isOver && d.targets().some((img) => img.visible && img.getBounds().contains(at.x, at.y));
    const show = harvestHandShown({ over, blocked: d.blocked() });
    if (show) {
      // Phaser sets its own pointer on every "over" event, so the hand is put back each frame it should show.
      if (canvas().style.cursor !== HARVEST_CURSOR) canvas().style.cursor = HARVEST_CURSOR;
      on = true;
    } else if (on) {
      canvas().style.cursor = plain();
      on = false;
    }
  };
  scene.events.on('update', check);
  scene.events.once('shutdown', () => scene.events.off('update', check));
  scene.events.on('sleep', () => {
    if (on) canvas().style.cursor = scene.input.manager.defaultCursor ?? '';
    on = false;
  });
}
