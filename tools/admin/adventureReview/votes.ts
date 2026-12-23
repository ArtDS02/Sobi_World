/** A box on a map, in map px: what is good or not good there. `open`: drawn while chests, gates and exits were shown opened. */
export type Frame = { x: number; y: number; w: number; h: number; kind: 'good' | 'bad'; note: string; open: boolean };
export type Vote = { status: 'ok' | 'fix' | ''; note: string; frames?: Frame[] };
export type Votes = Record<string, Vote>;

export const MAX_FRAMES = 60;
export const MAX_FRAME_NOTE = 1000;

function parseFrame(input: unknown): Frame | null {
  if (!input || typeof input !== 'object') return null;
  const { x, y, w, h, kind, note, open } = input as Partial<Frame>;
  const px = (v: unknown, min: number): v is number => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= 20000;
  if (!px(x, 0) || !px(y, 0) || !px(w, 1) || !px(h, 1)) return null;
  if ((kind !== 'good' && kind !== 'bad') || typeof open !== 'boolean' || typeof note !== 'string' || note.length > MAX_FRAME_NOTE) return null;
  return { x, y, w, h, kind, note, open };
}

export function parseVote(input: unknown) {
  if (!input || typeof input !== 'object') return null;
  const { key, value } = input as { key: unknown; value: Partial<Vote> };
  if (typeof key !== 'string' || key.length > 130 || !/^(map_[a-z0-9_]+|enemy_[a-z0-9_]+\/[a-z_]+)$/.test(key)) return null;
  if (!value || typeof value.note !== 'string' || value.note.length > 3000) return null;
  const { status, note } = value;
  if (status !== '' && status !== 'ok' && status !== 'fix') return null;
  const clean: Vote = { status, note };
  if (value.frames !== undefined) {
    if (!Array.isArray(value.frames) || value.frames.length > MAX_FRAMES || !key.startsWith('map_')) return null;
    const frames = value.frames.map(parseFrame);
    if (!frames.every((f): f is Frame => f !== null)) return null;
    if (frames.length) clean.frames = frames;
  }
  return { key, value: clean };
}
