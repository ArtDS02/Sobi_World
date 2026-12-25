// The story films' pictures (decision 108): a still WebP no wider than the film's 16:9 paintings.
const MAX_SIDE = 1920;

export function storyPictureIssue(data: Buffer): string | null {
  const tag = (i: number) => data.toString('ascii', i, i + 4);
  if (data.length < 30 || tag(0) !== 'RIFF' || tag(8) !== 'WEBP' || data.readUInt32LE(4) + 8 !== data.length) return 'is not a whole WebP file';
  const kind = tag(12);
  if (kind !== 'VP8 ' && kind !== 'VP8X') return 'expected a lossy WebP';
  if (kind === 'VP8X' && (data[20]! & 0x02) !== 0) return 'must be a still picture';
  const width = kind === 'VP8X' ? data.readUIntLE(24, 3) + 1 : data.readUInt16LE(26) & 0x3fff;
  const height = kind === 'VP8X' ? data.readUIntLE(27, 3) + 1 : data.readUInt16LE(28) & 0x3fff;
  return width > MAX_SIDE || height > MAX_SIDE ? `is ${width}x${height}, at most ${MAX_SIDE} a side` : null;
}
