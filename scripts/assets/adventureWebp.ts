// Static Adventure battle frames use extended WebP with a separate, lossless alpha plane.
export function battleFrameIssue(data: Buffer): string | null {
  const tag = (i: number) => data.toString('ascii', i, i + 4);
  if (data.length < 58 || tag(0) !== 'RIFF' || data.readUInt32LE(4) + 8 !== data.length ||
      tag(8) !== 'WEBP' || tag(12) !== 'VP8X' || data.readUInt32LE(16) !== 10)
    return 'invalid extended WebP';
  const side = data.readUIntLE(24, 3) + 1;
  if ((side !== 512 && side !== 1024) || data.readUIntLE(27, 3) + 1 !== side)
    return 'expected a 512 or 1024 square frame';
  if (data[20] !== 0x10 || tag(30) !== 'ALPH' || data.readUInt32LE(34) < 2)
    return 'expected a static WebP with alpha';
  const alpha = data.readUInt32LE(34);
  const pos = 38 + alpha + (alpha % 2);
  if (pos + 18 > data.length || tag(pos) !== 'VP8 ') return 'missing VP8 colour data';
  const size = data.readUInt32LE(pos + 4);
  if (pos + 8 + size + (size % 2) !== data.length || data.readUIntBE(pos + 11, 3) !== 0x9d012a ||
      data.readUInt16LE(pos + 14) !== side || data.readUInt16LE(pos + 16) !== side)
    return 'invalid VP8 frame or dimensions';
  return null;
}

// Opaque 1600 x 900 arenas are one lossy VP8 keyframe.
export function arenaIssue(data: Buffer): string | null {
  if (data.length < 30 || data.toString('ascii', 0, 4) !== 'RIFF' || data.readUInt32LE(4) + 8 !== data.length ||
      data.toString('ascii', 8, 16) !== 'WEBPVP8 ' || data.readUIntBE(23, 3) !== 0x9d012a ||
      data.readUInt16LE(26) !== 1600 || data.readUInt16LE(28) !== 900)
    return 'expected a 1600 x 900 WebP arena';
  const size = data.readUInt32LE(16);
  return size + 20 + (size % 2) === data.length ? null : 'invalid VP8 frame size';
}
