// Dev numbers of the 2D map's last frames (window.map2dGame.profile()): how long each frame was, how much of it the
// renderer's own work took and how much of that was copying alpha masks, with the JS heap (Chrome) to tell a GC apart.
// A script reads them around a slow frame to name its cause instead of guessing.

export interface FrameSample {
  /** The scene's clock at the frame (ms). */
  t: number;
  /** Real time since the frame before (ms, performance.now(); Phaser's own delta is smoothed): what the player feels. */
  dt: number;
  /** The renderer's own work in this frame (ms). */
  workMs: number;
  /** Of which copying alpha masks (ms) and how many were copied. */
  alphaMs: number;
  reads: number;
  /** Masks still to warm after this frame. */
  warmLeft: number;
  /** Used JS heap (MB, Chrome only; 0 elsewhere). */
  heapMB: number;
}

const KEEP = 900;

export class FrameProfile {
  private samples: FrameSample[] = [];
  private last = 0;

  push(sample: Omit<FrameSample, 'heapMB' | 'dt'>) {
    const now = performance.now();
    const dt = this.last > 0 ? now - this.last : 0;
    this.last = now;
    const memory = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
    this.samples.push({ ...sample, dt, heapMB: memory ? Math.round(memory.usedJSHeapSize / 1e5) / 10 : 0 });
    if (this.samples.length > KEEP) this.samples.splice(0, this.samples.length - KEEP);
  }

  /** The samples since the scene clock `since` (all kept ones by default). */
  since(since = -Infinity): FrameSample[] {
    return this.samples.filter((s) => s.t >= since);
  }

  clear() {
    this.samples = [];
    this.last = 0;
  }
}
