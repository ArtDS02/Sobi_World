import { FrameProfile } from '../../src/areas/adventure/scene/map2d/frameProfile';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PackPictures } from '../../src/areas/adventure/scene/map2d/packPictures';
import { AlphaMasks } from '../../src/areas/adventure/scene/map2d/alphaMasks';

const dir = '/art_inbox/review/dot-codex-20261220-09/map_coast_reef/web/';
const files = [
  { key: 'rock', url: dir + 'a.webp' },
  { key: 'rock2', url: dir + 'a.webp' },
  { key: 'dock', url: dir + 'b.webp' },
];
const pack = (index: unknown, data: string) =>
  new Response(JSON.stringify(index) + '\n' + data, { headers: { 'content-type': 'application/octet-stream' } });

afterEach(() => vi.unstubAllGlobals());

describe('review map pictures', () => {
  it('slices the bundle by file name and reuses compressed bytes between visits', async () => {
    const fetcher = vi.fn(async () => pack([['b.webp', 3], ['a.webp', 2]], 'abcde'));
    vi.stubGlobal('fetch', fetcher);
    vi.stubGlobal('createImageBitmap', async (blob: Blob) => ({ type: blob.type, bytes: await blob.text() }));
    const pictures = new PackPictures(files);
    await pictures.fetchAll();
    const first = await pictures.decodeAll();
    const again = await pictures.decodeAll();
    expect(fetcher).toHaveBeenCalledExactlyOnceWith('/__adventure/pack/map_coast_reef');
    expect(first.missing).toEqual([]);
    expect(first.pictures.get('dock')).toEqual({ type: 'image/webp', bytes: 'abc' });
    expect(first.pictures.get('rock2')).toEqual({ type: 'image/webp', bytes: 'de' });
    expect(first.pictures.get('rock2')).not.toBe(first.pictures.get('rock'));
    expect(first.pictures.get('rock')).not.toBe(again.pictures.get('rock'));
  });

  it('decodes bundled pictures while the one missing URL is still loading', async () => {
    let resolve!: (response: Response) => void;
    const pending = new Promise<Response>(done => { resolve = done; });
    const fetcher = vi.fn(async (url: string) =>
      url.startsWith('/__adventure/') ? pack([['a.webp', 2]], 'ab') : pending);
    vi.stubGlobal('fetch', fetcher);
    const bitmap = vi.fn((b: Blob) => b.text());
    vi.stubGlobal('createImageBitmap', bitmap);
    const pictures = new PackPictures(files);
    const first = pictures.decodeAll();
    const second = pictures.decodeAll();
    await vi.waitFor(() => expect(bitmap).toHaveBeenCalledTimes(4));
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher).toHaveBeenCalledWith(dir + 'b.webp');
    resolve(new Response('cd', { headers: { 'content-type': 'image/webp' } }));
    await pictures.fetchAll();
    for (const result of await Promise.all([first, second])) {
      expect(result.missing).toEqual([]);
      expect(result.pictures.get('rock2')).toBe('ab');
      expect(result.pictures.get('dock')).toBe('cd');
    }
  });

  it.each([
    { reason: 'duplicate', list: [['a.webp', 1], ['a.webp', 1]] },
    { reason: 'truncated', list: [['a.webp', 3]] },
    { reason: 'extra data', list: [['a.webp', 1]] },
    { reason: 'invalid', list: [['a.webp', -2]] },
  ])('falls back once per URL for a $reason bundle', async ({ list }) => {
    const fetcher = vi.fn(async (url: string) => {
      if (url.startsWith('/__adventure/')) return pack(list, 'xx');
      if (url.endsWith('/b.webp')) return new Response(null, { status: 404 });
      return new Response('single', { headers: { 'content-type': 'image/webp' } });
    });
    vi.stubGlobal('fetch', fetcher);
    vi.stubGlobal('createImageBitmap', (b: Blob) => b.text());
    const result = await new PackPictures(files).decodeAll();
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(result.pictures.get('rock')).toBe('single');
    expect(result.missing).toEqual([dir + 'b.webp']);
  });

  it('uses individual requests when not all files belong to the same map', async () => {
    const fetcher = vi.fn(async () => new Response(null, { status: 404 }));
    vi.stubGlobal('fetch', fetcher);
    const result = await new PackPictures([...files, { key: 'extra', url: '/other.webp' }]).decodeAll();
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(fetcher).toHaveBeenCalledWith('/other.webp');
    expect(result.missing).toHaveLength(4);
  });
});

it('warms incrementally and clears previous pixels before reusing the canvas', () => {
  let alpha = 0;
  const context = {
    clearRect: () => { alpha = 0; },
    drawImage: (image: { opaque: boolean }) => { if (image.opaque) alpha = 255; },
    getImageData: () => ({ data: [0, 0, 0, alpha] }),
  };
  const createElement = vi.fn(() => ({ width: 1, height: 1, getContext: () => context }));
  vi.stubGlobal('document', { createElement });
  const textures = {
    exists: () => true,
    get: (name: string) => ({ getSourceImage: () => ({ width: 1, height: 1, opaque: name === 'a' }) }),
  };
  const masks = new AlphaMasks(textures as unknown as ConstructorParameters<typeof AlphaMasks>[0]);
  const keys = ['a', 'b'];
  expect(masks.warm(keys, 0)).toBe(1);
  expect(masks.warm(keys, 0)).toBe(0);
  expect(masks.at('a', 0, 0)).toBe(255);
  expect(masks.at('b', 0, 0)).toBe(0);
  expect(createElement).toHaveBeenCalledTimes(1);
  masks.clear();
  expect(masks.warm(keys, 0)).toBe(1);
  expect(createElement).toHaveBeenCalledTimes(2);
});

it('retains alpha in pixel order and leaves shared storage intact', () => {
  const source = [9, 8, 7, 0, 6, 5, 4, 120, 3, 2, 1, 255, 0, 0, 0, 17];
  const backing = new Uint8ClampedArray([88, ...source, 77]);
  const reads = [new Uint8ClampedArray(source), backing.subarray(1, 17)];
  const context = { clearRect() {}, drawImage() {}, getImageData: () => ({ data: reads.shift() }) };
  vi.stubGlobal('document', { createElement: () => ({ width: 2, height: 2, getContext: () => context }) });
  const textures = { exists: () => true, get: () => ({ getSourceImage: () => ({ width: 2, height: 2 }) }) };
  const masks = new AlphaMasks(textures as unknown as ConstructorParameters<typeof AlphaMasks>[0]);
  for (const id of ['private', 'shared']) {
    expect([0, 1, 2, 3].map(i => masks.at(id, i % 2, Math.floor(i / 2)))).toEqual([0, 120, 255, 17]);
  }
  masks.clear();
  expect([...backing]).toEqual([88, ...source, 77]);
});

it('keeps the newest 900 frames in time order without mutating earlier snapshots', () => {
  const profile = new FrameProfile();
  for (let i = 0; i < 900; i++) profile.push(i, 1, 2, 3, 4);
  const first = profile.since()[0]!;
  profile.push(900, 2, 3, 4, 5);
  expect(first.t).toBe(0);
  expect(profile.since()).toHaveLength(900);
  expect(profile.since()[0]!.t).toBe(1);
  expect(profile.since(899).map(s => s.t)).toEqual([899, 900]);
  expect(profile.since(900)[0]).toMatchObject({ workMs: 2, alphaMs: 3, reads: 4, warmLeft: 5 });
  profile.clear();
  expect(profile.since()).toEqual([]);
  profile.push(1, 0, 0, 0, 0);
  expect(profile.since()[0]!.dt).toBe(0);
});
