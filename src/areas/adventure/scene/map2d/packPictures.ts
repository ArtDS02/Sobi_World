// The pack's picture files, fetched once per session as compressed bytes (34 MB for the Deep Forest, not the decoded
// pixels), starting as soon as the pack is known (Map2dGate, when the Adventure opens), so entering the map does not
// wait for 789 requests. On entering, `decodeAll` decodes them with createImageBitmap (off the main thread, in parallel)
// and the renderer hands the bitmaps to Phaser. The bytes stay for the next entry; the textures still go on `leave`.
import type { PackFile } from '../../logic/map2d/pack';

/** Requests at once (measured on the dev server, 777 files: 6 at once 2.0 s, 16 1.3 s, 32 1.3 s, 64 1.2 s). */
const FETCH_AT_ONCE = 32;
/** Decodes at once (each runs off the main thread; 8 / 16 / 32 at once: 283 / 238 / 262 ms for all of them). */
const DECODE_AT_ONCE = 16;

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

async function forestBundle(): Promise<Map<string, Blob> | null> {
  try {
    const response = await fetch('/__adventure/deep-webp');
    if (!response.ok || !response.headers.get('content-type')?.startsWith('application/octet-stream')) return null;
    const bytes = new Uint8Array(await response.arrayBuffer());
    const end = bytes.indexOf(10);
    if (end < 0) return null;
    const index: [string, number][] = JSON.parse(new TextDecoder().decode(bytes.subarray(0, end)));
    const files = new Map<string, Blob>();
    let start = end + 1;
    for (const [name, length] of index) {
      if (!Number.isSafeInteger(length) || length <= 0 || start + length > bytes.length) return null;
      files.set(name, new Blob([bytes.subarray(start, start + length)], { type: 'image/webp' }));
      start += length;
    }
    return start === bytes.length ? files : null;
  } catch {
    return null;
  }
}

export class PackPictures {
  private readonly bytes = new Map<string, Promise<Blob | null>>();
  private fetched: Promise<void> | null = null;
  /** Dev numbers: when the fetch began and how long all of it took (ms, 0 until done). */
  startedAt = 0;
  fetchMs = 0;

  constructor(private readonly files: readonly PackFile[]) {}

  /** Starts fetching every file (once); resolves when all are in or failed. */
  fetchAll(): Promise<void> {
    if (this.fetched) return this.fetched;
    this.startedAt = performance.now();
    // Several pictures may share one file: it is fetched once.
    const resolvers = new Map<string, (b: Blob | null) => void>();
    const byUrl = new Map<string, Promise<Blob | null>>();
    for (const f of this.files) {
      if (!byUrl.has(f.url)) byUrl.set(f.url, new Promise((done) => resolvers.set(f.url, done)));
      this.bytes.set(f.key, byUrl.get(f.url)!);
    }
    const urls = [...byUrl.keys()];
    const batch = urls[0]?.includes('/dot-codex-20261220-09/map_forest_deep/web/') ? forestBundle() : null;
    this.fetched = pool(urls, FETCH_AT_ONCE, async (url) => {
      const bundled = batch && (await batch)?.get(url.slice(url.lastIndexOf('/') + 1));
      if (bundled) {
        resolvers.get(url)!(bundled);
        return;
      }
      let blob: Blob | null = null;
      try {
        const res = await fetch(url);
        if (res.ok && (res.headers.get('content-type') ?? '').startsWith('image/')) blob = await res.blob();
      } catch {
        blob = null;
      }
      resolvers.get(url)!(blob);
    }).then(() => {
      this.fetchMs = Math.round(performance.now() - this.startedAt);
    });
    return this.fetched;
  }

  /** Decodes every picture (fetching what is not in yet, as it arrives). */
  async decodeAll(): Promise<Decoded> {
    void this.fetchAll();
    const pictures = new Map<string, ImageBitmap>();
    const missing: string[] = [];
    await pool(this.files, DECODE_AT_ONCE, async (f) => {
      const blob = await this.bytes.get(f.key)!;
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
