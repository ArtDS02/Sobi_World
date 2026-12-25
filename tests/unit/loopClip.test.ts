import { describe, expect, it } from 'vitest';
import { createLoopClip } from '../../src/areas/farm/scene/audio/loopClip';

function rig() {
  const log: string[] = [];
  const node = { connect() {}, disconnect() {} };
  const context = {
    currentTime: 0,
    destination: node,
    resume: async () => {},
    decodeAudioData: async () => ({ duration: 10 }),
    createGain: () => ({ ...node, gain: { value: 1 } }),
    createBufferSource: () => ({ ...node, buffer: null, loop: false, start: (_: number, at: number) => void log.push(`start@${at}`), stop: () => void log.push('stop') }),
  };
  const clip = createLoopClip('u', { context: () => context as unknown as AudioContext, load: async () => new ArrayBuffer(0) });
  return { clip, log, context };
}

describe('the seamless loop clip', () => {
  it('goes on where it stopped, round the end of the loop', async () => {
    const r = rig();
    await r.clip.play();
    r.context.currentTime = 13;
    r.clip.pause();
    await r.clip.play();
    expect(r.log).toEqual(['start@0', 'stop', 'start@3']);
  });

  it('a pause while still loading starts nothing', async () => {
    const r = rig();
    const playing = r.clip.play();
    r.clip.pause();
    await playing;
    expect(r.log).toEqual([]);
  });
});
