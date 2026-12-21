import type * as Phaser from 'phaser';
import { expect, it, vi } from 'vitest';
import { scheduleReviewFrames } from '../../src/app/devReviewFrames';

it('never replays a delayed Adventure review tick after sleep, wake or stop', () => {
  const tasks: (() => void)[] = [];
  const callback = vi.fn();
  const raf = {
    isRunning: true, isSetTimeOut: true, callback, delay: 1000 / 165,
    stop() { raf.isRunning = false; },
  } as unknown as Phaser.DOM.RequestAnimationFrame;
  vi.stubGlobal('scheduler', {
    postTask(tick: () => void, opts: SchedulerPostTaskOptions) {
      expect(opts.delay).toBe(1000 / 165);
      tasks.push(tick);
    },
  });
  try {
    scheduleReviewFrames(raf);
    tasks.shift()!();
    expect(callback).toHaveBeenCalledOnce();
    raf.stop();
    const next = vi.fn();
    raf.start(next, true, raf.delay);
    raf.start(next, true, raf.delay);
    tasks.shift()!();
    expect(callback).toHaveBeenCalledOnce();
    expect(next).not.toHaveBeenCalled();
    tasks.shift()!();
    expect(next).toHaveBeenCalledOnce();
    raf.stop();
    tasks.shift()!();
    expect(tasks).toHaveLength(0);
    expect(next).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});
