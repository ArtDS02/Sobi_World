// The 2D map's camera (design map-2d U6a): eases after the party like the classic one (mapCamera.ts) but never shows past the picture.
// A frame that fits inside the picture along an axis stops at the picture's edge on that axis (the HUD may cover the edge); a frame
// bigger than the picture along an axis is centred on it (the flat surround and the picture's ramp fill the rest, see edgeFill.ts).
import type * as Phaser from 'phaser';
import { clampCentre, keepScroll } from '../../logic/map2d/edge';
import { snapToPixel } from '../../logic/walkMotion';

const EXPLORE_ZOOM = 1;
/** How fast the camera catches up with the party (ms to close ~63 % of the gap); the classic camera's. */
const FOLLOW_MS = 110;

export class Map2dCamera {
  private at: { x: number; y: number } | null = null;
  private zoom = 0;

  constructor(private readonly cam: Phaser.Cameras.Scene2D.Camera) {}

  /** Forgets the zoom and the spot, so the next `fit` and `follow` start over (another area, or back to the camp). */
  reset() {
    this.zoom = 0;
    this.at = null;
  }

  /** Jumps to the party on the next `follow`. */
  snapNext() {
    this.at = null;
  }

  /** Zooms to the fitted frame; the camera's own bounds are off (the picture's edges are kept by `follow`). */
  fit(fitZoom: number) {
    const zoom = fitZoom * EXPLORE_ZOOM;
    if (zoom === this.zoom) return;
    this.zoom = zoom;
    this.cam.setZoom(zoom).removeBounds();
  }

  /** Eases after the party, inside a picture of `size` (game px); `snap` jumps there (reduced motion). */
  follow(pos: { x: number; y: number }, size: { width: number; height: number }, delta: number, snap: boolean) {
    if (!this.at || snap) this.at = { x: pos.x, y: pos.y };
    else {
      const k = 1 - Math.exp(-delta / FOLLOW_MS);
      this.at.x += (pos.x - this.at.x) * k;
      this.at.y += (pos.y - this.at.y) * k;
    }
    const { cam, zoom } = this;
    const viewW = cam.width / zoom;
    const viewH = cam.height / zoom;
    cam.centerOn(clampCentre(this.at.x, viewW, size.width), clampCentre(this.at.y, viewH, size.height));
    // Whole screen pixels only, so the sprites do not shimmer against the ground; then back inside the picture (a rounded scroll may overshoot).
    cam.setScroll(keepScroll(snapToPixel(cam.scrollX, zoom), viewW, cam.width, size.width, zoom), keepScroll(snapToPixel(cam.scrollY, zoom), viewH, cam.height, size.height, zoom));
  }
}
