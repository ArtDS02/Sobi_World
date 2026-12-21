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
    // Aim at the next deadline instead of adding a full interval to a late
    // wake-up. Forget old debt after a stall. Never replay missed frames.
    let deadline = performance.now() + delay;
    const options: SchedulerPostTaskOptions = { priority: 'user-blocking', delay };
    const tick = () => {
      if (!raf.isRunning || current !== generation) return;
      const now = performance.now();
      deadline = Math.max(deadline + delay, now + 1);
      options.delay = Math.min(delay, deadline - now);
      void scheduler.postTask(tick, options);
      step(now);
    };
    void scheduler.postTask(tick, options);
  };
  raf.start(callback, true, interval);
}
