import type * as Phaser from 'phaser';

// A 6 ms window timer may be coalesced with unrelated timers. Use delayed
// interactive tasks where available, only on the disposable game's own clock.
// Keep Phaser in charge of sleep, wake, frame deltas and rendering.
export function scheduleReviewFrames(raf: Phaser.DOM.RequestAnimationFrame) {
  if (typeof scheduler === 'undefined' || !scheduler.postTask || !raf.isSetTimeOut || !raf.isRunning) return;
  const interval = raf.delay;
  const callback = raf.callback;
  raf.stop();
  raf.timeOutID = null;
  let generation = 0;
  raf.start = (step, _force, delay) => {
    if (raf.isRunning) return;
    raf.callback = step;
    raf.delay = delay;
    raf.isRunning = true;
    const current = ++generation;
    const options = { priority: 'user-blocking', delay } as const;
    const tick = () => {
      if (!raf.isRunning || current !== generation) return;
      void scheduler.postTask(tick, options);
      step(performance.now());
    };
    void scheduler.postTask(tick, options);
  };
  raf.start(callback, true, interval);
}
