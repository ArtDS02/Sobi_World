// A loop that repeats to the sample. An <audio loop> element leaves a few milliseconds of silence at every repeat (measured in
// Chrome), heard as a tick in rain or a held chord; a Web Audio buffer source does not. The decoded sound is large (a minute of
// music is about 20 MB), so it is dropped on pause and read again on the next play, which goes on where it stopped.
import type { AudioClip } from './AudioManager';

export interface LoopClipDeps {
  context: () => AudioContext;
  load?: (url: string) => Promise<ArrayBuffer>;
  /** Where the sound goes (default: the speakers). */
  output?: (context: AudioContext) => AudioNode;
}

const fetchBytes = async (url: string): Promise<ArrayBuffer> => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.arrayBuffer();
};

export function createLoopClip(url: string, d: LoopClipDeps): AudioClip {
  let volume = 1;
  let gain: GainNode | null = null;
  let source: AudioBufferSourceNode | null = null;
  let startedAt = 0;
  let offset = 0;
  /** Counts play / pause calls: a load that finishes after a later call starts nothing. */
  let turn = 0;
  return {
    loop: true,
    get volume() {
      return volume;
    },
    set volume(v: number) {
      volume = v;
      if (gain) gain.gain.value = v;
    },
    async play() {
      const mine = ++turn;
      const context = d.context();
      void context.resume();
      const buffer = await context.decodeAudioData(await (d.load ?? fetchBytes)(url));
      if (mine !== turn || source) return;
      gain = context.createGain();
      gain.gain.value = volume;
      gain.connect(d.output?.(context) ?? context.destination);
      source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain);
      offset %= buffer.duration;
      startedAt = context.currentTime - offset;
      source.start(0, offset);
    },
    pause() {
      turn++;
      if (!source) return;
      offset = d.context().currentTime - startedAt;
      source.stop();
      source.disconnect();
      gain?.disconnect();
      source = null;
      gain = null;
    },
  };
}
