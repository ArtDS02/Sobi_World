export type Vote = { status: 'ok' | 'fix' | ''; note: string };
export type Votes = Record<string, Vote>;

export function parseVote(input: unknown) {
  if (!input || typeof input !== 'object') return null;
  const { key, value } = input as { key: unknown; value: Partial<Vote> };
  if (typeof key !== 'string' || key.length > 130 || !/^(map_[a-z0-9_]+|enemy_[a-z0-9_]+\/[a-z_]+)$/.test(key)) return null;
  if (!value || typeof value.note !== 'string' || value.note.length > 3000) return null;
  const { status, note } = value;
  if (status !== '' && status !== 'ok' && status !== 'fix') return null;
  const clean: Vote = { status, note };
  return { key, value: clean };
}
