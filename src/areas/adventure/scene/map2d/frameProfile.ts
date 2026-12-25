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
  private cursor = 0;

  push(t: number, workMs: number, alphaMs: number, reads: number, warmLeft: number) {
    const now = performance.now();
    const dt = this.last > 0 ? now - this.last : 0;
    this.last = now;
    const memory = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
    const heapMB = memory ? Math.round(memory.usedJSHeapSize / 1e5) / 10 : 0;
    const old = this.samples[this.cursor];
    if (old) {
      old.t = t;
      old.dt = dt;
      old.workMs = workMs;
      old.alphaMs = alphaMs;
      old.reads = reads;
      old.warmLeft = warmLeft;
      old.heapMB = heapMB;
    } else this.samples.push({ t, dt, workMs, alphaMs, reads, warmLeft, heapMB });
    this.cursor = (this.cursor + 1) % KEEP;
  }

  /** Copy on inspection only. A caller's snapshot survives ring wraparound. */
  since(since = -Infinity): FrameSample[] {
    const out: FrameSample[] = [];
    const start = this.samples.length === KEEP ? this.cursor : 0;
    for (let i = 0; i < this.samples.length; i++) {
      const sample = this.samples[(start + i) % KEEP]!;
      if (sample.t >= since) out.push({ ...sample });
    }
    return out;
  }

  clear() {
    this.samples.length = this.cursor = this.last = 0;
  }
}
