// The lobby's camera (update 1.1, S1): the painting fills the window at every shape. It zooms as far as every door and sign stays in
// view; what a taller or wider window shows beyond that is painted too (backdrop `at`, scripts/art/plaza). Pure.
import type { WorldRect } from '../../../systems/layout/camera';

/** Everything that must stay in view: the doors with their signs, the main house, the trees (design px). */
export const PLAZA_SAFE: WorldRect = { x: 26, y: 28, width: 1880, height: 848 };
/** Of the spare height, the share above the island: the HUD's bars are there. */
const ABOVE = 0.62;

export function plazaCamera(stageW: number, stageH: number, art: WorldRect, safe: WorldRect = PLAZA_SAFE): { zoom: number; view: WorldRect } {
  const zoom = Math.max(1e-6, Math.min(stageW / safe.width, stageH / safe.height));
  const width = stageW / zoom;
  const height = stageH / zoom;
  const inside = (at: number, size: number, from: number, room: number) => (size >= room ? from + (room - size) / 2 : Math.max(from, Math.min(from + room - size, at)));
  return {
    zoom,
    view: {
      x: inside(safe.x + (safe.width - width) / 2, width, art.x, art.width),
      y: inside(safe.y - (height - safe.height) * ABOVE, height, art.y, art.height),
      width,
      height,
    },
  };
}
