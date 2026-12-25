// Where the words over a locked exit stand on the 2D map (an exit lies on the map's edge): whole inside the part of the picture
// that is on screen, and clear of the notice bell, which the page draws over the stage's top right corner. Pure.

/** The words' anchor: the middle of their bottom edge. */
export interface Spot { x: number; y: number }
export interface Area { left: number; top: number; right: number; bottom: number }

/** The bell's corner of the page (CSS px: from the page's right edge, between these heights), with a little air (styles/features/_guide.scss). */
export const BELL = { width: 68, top: 80, bottom: 148 } as const;

/**
 * Moves `at` (written in place, nothing is made per frame) so that words of `w` x `h` lie inside `area` with `room` to spare and,
 * when they would touch `bell`, to its left. All in one unit (game px).
 */
export function keepWords(at: Spot, w: number, h: number, area: Area, bell: Area, room: number): void {
  let right = area.right - room;
  at.y = Math.min(Math.max(at.y, area.top + room + h), area.bottom - room);
  at.x = Math.max(Math.min(at.x, right - w / 2), area.left + room + w / 2);
  if (at.y > bell.top && at.y - h < bell.bottom && at.x + w / 2 > bell.left && at.x - w / 2 < bell.right) {
    right = Math.min(right, bell.left);
    at.x = Math.max(Math.min(at.x, right - w / 2), area.left + room + w / 2);
  }
}
