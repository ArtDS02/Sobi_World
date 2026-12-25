// MP3 encoding of seamless loops (music and weather ambience). A plain MP3 adds silence at both ends (encoder delay and padding),
// which is heard as a gap on every repeat. Here the encoder is fed the loop with a run-up and a run-out taken from the other end,
// and an "Info" header frame (the LAME gapless fields) tells the decoder to cut exactly those parts off again.
import { Mp3Encoder } from '@breezystack/lamejs';

export const SR = 44100;
const FRAME = 1152;
const ENCODER_DELAY = 576;
const RUN_UP = FRAME * 2;
const RUN_OUT = FRAME;
const KBPS = 128;

const toPcm = (x: Float32Array, lead: number, tail: number): Int16Array => {
  const n = x.length;
  const out = new Int16Array(lead + n + tail);
  for (let i = 0; i < out.length; i++) out[i] = Math.round(Math.max(-1, Math.min(1, x[(((i - lead) % n) + n) % n]!)) * 32767);
  return out;
};

/** The header frame: silent for old players, gapless fields for the rest. */
function infoFrame(first: Uint8Array, mono: boolean, frames: number, bytes: number, delay: number, padding: number): Uint8Array {
  const size = Math.floor((144 * KBPS * 1000) / SR);
  const f = new Uint8Array(size);
  f.set(first.subarray(0, 4));
  f[2] = f[2]! & ~0x02; // no padding byte
  const view = new DataView(f.buffer);
  const text = (at: number, s: string) => [...s].forEach((c, i) => (f[at + i] = c.charCodeAt(0)));
  let at = 4 + (mono ? 17 : 32);
  text(at, 'Info');
  view.setUint32(at + 4, 0x0f); // frames, bytes, table of contents, quality
  view.setUint32(at + 8, frames);
  view.setUint32(at + 12, bytes + size);
  for (let i = 0; i < 100; i++) f[at + 16 + i] = Math.floor((i * 256) / 100);
  view.setUint32(at + 116, 50);
  at += 120;
  text(at, 'LAME3.100');
  f[at + 21] = delay >> 4;
  f[at + 22] = ((delay & 0x0f) << 4) | (padding >> 8);
  f[at + 23] = padding & 0xff;
  return f;
}

const countFrames = (mp3: Uint8Array): number => {
  let at = 0;
  let n = 0;
  const base = Math.floor((144 * KBPS * 1000) / SR);
  while (at + 4 <= mp3.length && mp3[at] === 0xff) {
    at += base + ((mp3[at + 2]! >> 1) & 1);
    n++;
  }
  return n;
};

/** One (mono) or two (stereo) channels of a loop → a gapless 128 kbps MP3. */
export function loopMp3(channels: readonly Float32Array[]): Buffer {
  const mono = channels.length === 1;
  const n = channels[0]!.length;
  const pcm = channels.map((c) => toPcm(c, RUN_UP, RUN_OUT));
  const enc = new Mp3Encoder(channels.length, SR, KBPS);
  const chunks: Uint8Array[] = [];
  for (let i = 0; i < pcm[0]!.length; i += FRAME)
    chunks.push(enc.encodeBuffer(pcm[0]!.subarray(i, i + FRAME), mono ? undefined : pcm[1]!.subarray(i, i + FRAME)));
  chunks.push(enc.flush());
  const body = Buffer.concat(chunks.map((c) => Buffer.from(c)));
  const frames = countFrames(body);
  const delay = ENCODER_DELAY + RUN_UP;
  const padding = frames * FRAME - delay - n;
  if (padding < 529 || padding > 4095) throw new Error(`gapless padding out of range: ${padding}`);
  return Buffer.concat([infoFrame(body, mono, frames, body.length, delay, padding), body]);
}
