// The pack's picture files, fetched once per session as compressed bytes (up to 5 MB a map, not the decoded
// pixels), starting as soon as the pack is known (Map2dGate, when the Adventure opens), so entering the map does not
// wait for 789 requests. On entering, `decodeAll` decodes them with createImageBitmap (off the main thread, in parallel)
// and the renderer hands the bitmaps to Phaser. The bytes stay for the next entry; the textures still go on `leave`.
import type { PackFile } from '../../logic/map2d/pack';

/** Requests at once (measured on the dev server, 777 files: 6 at once 2.0 s, 16 1.3 s, 32 1.3 s, 64 1.2 s). */
const FETCH_AT_ONCE = 32;
/** Bound simultaneous bitmap jobs for the larger maps. */
const DECODE_AT_ONCE = 32;

export interface Decoded {
  pictures: Map<string, ImageBitmap>;
  /** Urls that did not load or decode. */
  missing: string[];
}

/** Runs `job` over `items`, `atOnce` at a time. */
async function pool<T>(items: readonly T[], atOnce: number, job: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  const lane = async () => {
    while (next < items.length) await job(items[next++]!);
  };
  await Promise.all(Array.from({ length: Math.min(atOnce, items.length) }, lane));
}

/** Where every picture of a pack comes in one file: beside the scene of a shipped pack; from the dev server for one under review. */
function bundleUrl(folder: string): string | null {
  if (/(^|\/)assets\/maps2d\/map_[a-z0-9_]+\/$/.test(folder)) return `${folder}pictures.bin`;
  const id = import.meta.env.DEV ? /\/dot-codex-20261220-09\/(map_[a-z0-9_]+)\/web\/$/.exec(folder)?.[1] : undefined;
  return id ? '/__adventure/pack/' + id : null;
}

async function mapBundle(url: string): Promise<Map<string, Blob> | null> {
  try {
    const response = await fetch(url);
    if (!response.ok || !response.headers.get('content-type')?.startsWith('application/octet-stream')) return null;
    const bundle = await response.blob();
    // Only read the index into JS. Keep the compressed pictures as slices of one backing blob.
    const bytes = new Uint8Array(await bundle.slice(0, 65536).arrayBuffer());
    const end = bytes.indexOf(10);
    if (end < 0) return null;
    const index: [string, number][] = JSON.parse(new TextDecoder().decode(bytes.subarray(0, end)));
    const files = new Map<string, Blob>();
    let start = end + 1;
    for (const [name, length] of index) {
      if (typeof name !== 'string' || files.has(name) || !Number.isSafeInteger(length) ||
          length <= 0 || start + length > bundle.size) return null;
      files.set(name, bundle.slice(start, start + length, 'image/webp'));
      start += length;
    }
    return start === bundle.size ? files : null;
  } catch {
    return null;
  }
}

export class PackPictures {
  private readonly bytes = new Map<string, Blob | Promise<Blob | null>>();
  private prepared: Promise<void> | null = null;
  private fetched: Promise<void> | null = null;
  /** Dev numbers: when the fetch began and how long all of it took (ms, 0 until done). */
  startedAt = 0;
  fetchMs = 0;

  constructor(private readonly files: readonly PackFile[]) {}

  /** Starts fetching every file (once); resolves when all are in or failed. */
  fetchAll(): Promise<void> {
    if (this.fetched) return this.fetched;
    this.startedAt = performance.now();
    const urls = [...new Set(this.files.map(f => f.url))];
    // All entries in a bundle arrive together. Only allocate individual
    // promises for legacy servers and missing files fetched independently.
    const folder = urls[0]?.slice(0, urls[0].lastIndexOf('/') + 1);
    const at = folder ? bundleUrl(folder) : null;
    const bundle = at && urls.every(url => url.slice(0, url.lastIndexOf('/') + 1) === folder)
      ? mapBundle(at) : Promise.resolve(null);
    let fallback: Promise<void> | undefined;
    this.prepared = bundle.then(files => {
      const resolvers = new Map<string, (b: Blob | null) => void>();
      for (const url of urls) {
        const blob = files?.get(url.slice(url.lastIndexOf('/') + 1));
        this.bytes.set(url, blob ?? new Promise<Blob | null>(done => resolvers.set(url, done)));
      }
      if (resolvers.size) fallback = this.fetchMissing(resolvers);
    });
    this.fetched = this.prepared.then(() => fallback).then(() => {
      this.fetchMs = Math.round(performance.now() - this.startedAt);
    });
    return this.fetched;
  }

  private fetchMissing(resolvers: Map<string, (b: Blob | null) => void>) {
    return pool([...resolvers.keys()], FETCH_AT_ONCE, async (url) => {
      let blob: Blob | null = null;
      try {
        const res = await fetch(url);
        if (res.ok && (res.headers.get('content-type') ?? '').startsWith('image/')) blob = await res.blob();
      } catch {
        blob = null;
      }
      resolvers.get(url)!(blob);
    });
  }

  /** Decodes every picture (fetching what is not in yet, as it arrives). */
  async decodeAll(): Promise<Decoded> {
    void this.fetchAll();
    await this.prepared;
    const pictures = new Map<string, ImageBitmap>();
    const missing: string[] = [];
    await pool(this.files, DECODE_AT_ONCE, async (f) => {
      const source = this.bytes.get(f.url);
      const blob = source instanceof Blob ? source : await source;
      try {
        if (!blob) throw new Error('not loaded');
        // Premultiplied like the textures Phaser makes from an <img> (WebGL ignores its unpack flags for a bitmap).
        pictures.set(f.key, await createImageBitmap(blob, { premultiplyAlpha: 'premultiply' }));
      } catch {
        missing.push(f.url);
      }
    });
    return { pictures, missing };
  }
}
