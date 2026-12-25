// Where the open dock stands, for the canvas (ui-update-01 U3-X): presentation state, never saved. The Cloud's DOM layer registers a
// probe while the Area is shown (it reads the dock's own slide, so the canvas follows the CSS animation frame by frame and reduced
// motion needs no case of its own); the scene reads it each frame to lift the tier bar clear of the dock. Like viewedTier, this is
// how the scene and the UI meet without importing each other.
export interface DockBand {
  /** Screen y (px) of the dock's top edge once it is fully open. */
  top: number;
  /** 0 = away below the frame, 1 = fully open; follows the slide. */
  progress: number;
}

let probe: (() => DockBand | null) | null = null;

/** The UI sets (or, with null, clears) the probe; it answers null while the dock is closed and still. */
export function setDockProbe(next: (() => DockBand | null) | null): void {
  probe = next;
}

export const readDockBand = (): DockBand | null => probe?.() ?? null;

/** Space kept between the lifted bar and the dock's top edge (screen px). */
export const DOCK_GAP_PX = 8;

/**
 * How far (design px) the tier bar sits above its place while the dock is `band.progress` open: the whole way is just enough to
 * clear the dock's top edge by DOCK_GAP_PX, and the share of it follows the dock's own slide. `rest` is the bar's bottom edge at
 * its place (design px); `canvas` and `view` turn design px into screen px.
 */
export function dockLiftPx(band: DockBand | null, canvas: { top: number; height: number }, view: { y: number; height: number }, rest: number): number {
  if (!band || band.progress <= 0) return 0;
  const k = canvas.height / view.height;
  const barBottom = canvas.top + (rest - view.y) * k;
  const need = barBottom - (band.top - DOCK_GAP_PX);
  return Math.max(0, need) * Math.min(1, band.progress) / k;
}
