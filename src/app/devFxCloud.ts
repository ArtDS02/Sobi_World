// Dev-only helpers of the capture hook (devFx.ts) for the Cloud: the plot skin laid over the save, and the screen rects of the tier bar
// and the two buildings. Read-only: nothing here touches the store or the save.
import type * as Phaser from 'phaser';
import type { WorldSave } from '../core/save/world';
import { CLOUD_AREA_ID } from '../areas/cloud/logic/config/content';

export type Rect = { x: number; y: number; w: number; h: number };
type CloudHandles = Phaser.Scene & { tier?: number; bar?: { rects(): Rect[] }; buildings?: { tip: { shown: boolean }; list: Map<string, { img: Phaser.GameObjects.Image }> } };

/** The Cloud's slice with every tier wearing `skin` and no automatic change of skin (the scene reads it as it would a forged one). */
export function withCloudSkin(areas: WorldSave['areas'], skin: string): WorldSave['areas'] {
  const slice = areas[CLOUD_AREA_ID] as Record<string, unknown> | undefined;
  return slice ? { ...areas, [CLOUD_AREA_ID]: { ...slice, tierSkins: Array.from({ length: 10 }, () => skin), tierSkinAuto: [] } } : areas;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/**
 * The Cloud's banner / arrows / buildings in page px (the canvas box and the camera's view turn scene units into screen px), and each
 * building's foot point (the image's bottom centre) in page px and in design px.
 */
export function cloudParts(game: Phaser.Game) {
  const scene = game.scene.getScenes(false).find((x) => x.scene.key === 'cloud') as CloudHandles | undefined;
  const canvas = document.querySelector('.app__stage canvas')?.getBoundingClientRect();
  if (!scene?.bar || !scene.buildings || !canvas) return null;
  const view = scene.cameras.main.worldView;
  const k = canvas.width / view.width;
  const page = (b: Rect): Rect => ({ x: r1(canvas.left + (b.x - view.x) * k), y: r1(canvas.top + (b.y - view.y) * k), w: r1(b.w * k), h: r1(b.h * k) });
  const [banner, ...arrows] = scene.bar.rects();
  const building = (id: string) => {
    const img = scene.buildings!.list.get(id)?.img;
    if (!img) return null;
    const rect = page({ x: img.x - img.displayWidth / 2, y: img.y - img.displayHeight, w: img.displayWidth, h: img.displayHeight });
    return { rect, foot: { x: r1(canvas.left + (img.x - view.x) * k), y: r1(canvas.top + (img.y - view.y) * k) }, design: { x: r1(img.x), y: r1(img.y) } };
  };
  return { tipShown: scene.buildings.tip.shown, tier: scene.tier ?? null, banner: banner ? page(banner) : null, arrows: arrows.map(page), spring: building('spring'), cauldron: building('cauldron'), k: Math.round(k * 1000) / 1000, view: { x: r1(view.x), y: r1(view.y) }, canvas: { x: r1(canvas.left), y: r1(canvas.top) } };
}

/** The tier bar as one rect (banner + visible arrows), as the first capture of the dock measured it. */
export function cloudBarRect(parts: ReturnType<typeof cloudParts>): Rect | null {
  if (!parts?.banner) return null;
  const boxes = [parts.banner, ...parts.arrows];
  const x0 = Math.min(...boxes.map((b) => b.x));
  const y0 = Math.min(...boxes.map((b) => b.y));
  return { x: x0, y: y0, w: r1(Math.max(...boxes.map((b) => b.x + b.w)) - x0), h: r1(Math.max(...boxes.map((b) => b.y + b.h)) - y0) };
}

/** The Garden's mill in page px (a hover target for the capture of the shared name bubble). */
export function gardenMillRect(game: Phaser.Game): Rect | null {
  const scene = game.scene.getScenes(false).find((x) => x.scene.key === 'garden') as (Phaser.Scene & { workshops?: Map<string, { img: Phaser.GameObjects.Image }> }) | undefined;
  const img = scene?.workshops?.get('mill')?.img;
  const canvas = document.querySelector('.app__stage canvas')?.getBoundingClientRect();
  if (!scene || !img || !canvas) return null;
  const view = scene.cameras.main.worldView;
  const k = canvas.width / view.width;
  return { x: r1(canvas.left + (img.x - img.displayWidth / 2 - view.x) * k), y: r1(canvas.top + (img.y - img.displayHeight - view.y) * k), w: r1(img.displayWidth * k), h: r1(img.displayHeight * k) };
}
