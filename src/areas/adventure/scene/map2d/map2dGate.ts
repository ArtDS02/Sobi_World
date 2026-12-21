// Whether a content map is drawn by the layered 2D map in the game, and which renderer does it (dev flag only: `?dev&m2d`,
// logic/map2d/flag.ts). The default pack follows the current map; a map is drawn this way once the pack is checked, names that map
// and has a picture for every state of its objects. The pack's picture files start loading right then (PackPictures), so the
// first entry into the map does not wait for them all. Anything else (no flag, a pack that is still loading, a wrong pack, pictures
// that did not load) is the classic drawing, with a console.warn on the first refusal. A build has none of this: the dynamic
// import sits behind import.meta.env.DEV.
import type * as Phaser from 'phaser';
import type { AreaMap } from '../../logic/config/content';
import { trialMap } from '../../logic/config/reviewScope';
import scope from '../../logic/config/reviewScope.json';
import { bindPack } from '../../logic/map2d/bind';
import { DEFAULT_PACK_BASE, packBaseOf } from '../../logic/map2d/flag';
import { packFiles, parsePack, type Pack } from '../../logic/map2d/pack';
import type { MapRenderer } from '../mapRenderer';
import type { Walker } from '../walker';
import type { Map2dDeps, Map2dRenderer } from './map2dRenderer';
import { PackPictures } from './packPictures';

type Ctor = new (scene: Phaser.Scene, walker: Walker, deps: Map2dDeps, pack: Pack, pictures: PackPictures) => Map2dRenderer;

export class Map2dGate {
  private readonly base: string | null = import.meta.env.DEV ? packBaseOf(location.search) : null;
  private pack: Pack | null = null;
  private pictures: PackPictures | null = null;
  private Renderer: Ctor | null = null;
  private renderer: Map2dRenderer | null = null;
  private readonly refused = new Map<string, boolean>();

  private selectedId = '';
  private requested = '';
  private waitUntil = 0;

  // Review only. Avoid baking the full classic ground just to discard it
  // a frame later. A slow server still gets the usual playable fallback.
  get pendingReview(): boolean {
    return this.waitUntil > 0 && performance.now() < this.waitUntil;
  }

  get enabled(): boolean {
    return this.base !== null;
  }

  private select(map: AreaMap) {
    if (!import.meta.env.DEV || !this.base || this.selectedId === map.id) return;
    this.selectedId = map.id;
    const base = this.base === DEFAULT_PACK_BASE
      ? '/art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09/' + map.id + '/web'
      : this.base;
    if (base === this.requested) return;
    this.requested = base;
    this.pack = null;
    this.renderer = null;
    this.pictures = null;
    this.refused.clear();
    const review = trialMap() && this.base === DEFAULT_PACK_BASE && Object.hasOwn(scope.connections, map.id);
    this.waitUntil = trialMap() && this.base === DEFAULT_PACK_BASE ? performance.now() + 500 : 0;
    void this.prepare(base, review ? 'scene-review.json' : 'scene.json');
  }

  private async prepare(base: string, filename: string) {
    if (!import.meta.env.DEV) return;
    try {
      const raw: unknown = JSON.parse(await (await fetch(`${base}/${filename}`)).text());
      const result = parsePack(raw);
      if (!result.ok) throw new Error(result.reason);
      const Renderer = (await import('./map2dRenderer')).Map2dRenderer;
      if (base !== this.requested) return;
      this.pictures = new PackPictures(packFiles(result.pack, base));
      void this.pictures.fetchAll();
      this.Renderer = Renderer;
      this.pack = result.pack;
    } catch (e) {
      console.warn(`map2d: the pack at ${base} cannot be used: ${(e as Error).message}`);
    } finally {
      if (base === this.requested) this.waitUntil = 0;
    }
  }

  /** True when `map` is drawn by the layered 2D map now. */
  wants(map: AreaMap): boolean {
    if (import.meta.env.DEV) this.select(map);
    if (!this.pack || !this.Renderer || this.renderer?.failedIds.has(map.id)) return false;
    let fits = this.refused.get(map.id);
    if (fits === undefined) {
      const bound = bindPack(this.pack, map);
      if (!bound.ok && this.pack.mapId === map.id) console.warn(`map2d: the pack does not fit '${map.id}': ${bound.reason}`);
      this.refused.set(map.id, (fits = bound.ok));
    }
    return fits;
  }

  /** The renderer (built on first use; only after `wants` was true). */
  draw(scene: Phaser.Scene, walker: Walker, deps: Map2dDeps): MapRenderer {
    this.renderer ??= new this.Renderer!(scene, walker, deps, this.pack!, this.pictures!);
    return this.renderer;
  }

  get current(): MapRenderer | null {
    return this.renderer;
  }
}
