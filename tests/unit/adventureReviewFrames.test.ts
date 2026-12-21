import type * as Phaser from 'phaser';
import { expect, it, vi } from 'vitest';
import { scheduleReviewFrames } from '../../src/app/devReviewFrames';

it('never replays a delayed Adventure review tick after sleep, wake or stop', () => {
  const tasks: (() => void)[] = [];
  const callback = vi.fn();
  const delays: number[] = [];
  const clock = vi.spyOn(performance, 'now').mockReturnValue(0);
  const raf = {
    isRunning: true, isSetTimeOut: true, callback, delay: 1000 / 165,
    stop() { raf.isRunning = false; },
  } as unknown as Phaser.DOM.RequestAnimationFrame;
  vi.stubGlobal('scheduler', {
    postTask(tick: () => void, opts: SchedulerPostTaskOptions) {
      delays.push(opts.delay!);
      tasks.push(tick);
    },
  });
  try {
    scheduleReviewFrames(raf);
    clock.mockReturnValue(8);
    tasks.shift()!();
    expect(delays[0]).toBe(1000 / 165);
    expect(delays[1]).toBeCloseTo(2000 / 165 - 8);
    expect(callback).toHaveBeenCalledWith(8);
    raf.stop();
    const next = vi.fn();
    raf.start(next, true, raf.delay);
    raf.start(next, true, raf.delay);
    tasks.shift()!();
    expect(callback).toHaveBeenCalledOnce();
    expect(next).not.toHaveBeenCalled();
    clock.mockReturnValue(300);
    tasks.shift()!();
    expect(delays.at(-1)).toBe(1);
    expect(next).toHaveBeenCalledWith(300);
    raf.stop();
    tasks.shift()!();
    expect(tasks).toHaveLength(0);
    expect(next).toHaveBeenCalledOnce();
  } finally {
    clock.mockRestore();
    vi.unstubAllGlobals();
  }
});
