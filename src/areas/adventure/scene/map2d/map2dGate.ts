// Whether a content map is drawn by the layered 2D map in the game, and which renderer does it. The packs of the game lie in
// assets/maps2d/<map id> (written by scripts/maps/shipMap2d.ts); the dev flag `?dev&m2d` (logic/map2d/flag.ts) reads the ones under
// review instead. The pack follows the current map; a map is drawn this way once the pack is checked, names that map
// and has a picture for every state of its objects. The pack's picture files start loading right then (PackPictures), so the
// first entry into the map does not wait for them all. Anything else (a pack that is still loading, a wrong pack, pictures
// that did not load) is the classic drawing, with a console.warn on the first refusal.
import type * as Phaser from 'phaser';
import type { AreaMap } from '../../logic/config/content';
import { trialMap } from '../../logic/config/reviewScope';
import { bindPack } from '../../logic/map2d/bind';
import { placeObjects } from '../../logic/map2d/placeObjects';
import { DEFAULT_PACK_BASE, packBaseOf } from '../../logic/map2d/flag';
import { packFiles, parsePack, type Pack } from '../../logic/map2d/pack';
import type { MapRenderer } from '../mapRenderer';
import type { Walker } from '../walker';
import type { Map2dDeps, Map2dRenderer } from './map2dRenderer';
import { PackPictures } from './packPictures';

/** How long the first look at a map waits for its pack before the classic drawing stands in. */
const WAIT_MS = 2500;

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

  // Avoid baking the full classic ground just to discard it a frame
  // later. A slow disk still gets the usual playable fallback.
  get pending(): boolean {
    return this.waitUntil > 0 && performance.now() < this.waitUntil;
  }

  /** The pack of the area is still on its way, whatever stands in for it. */
  get loading(): boolean {
    return this.waitUntil > 0;
  }

  /** The dev flag asks for the packs under review. */
  get flagged(): boolean {
    return this.base !== null;
  }

  /** The Adventure opens: the drawing code and its shaders get ready while the player is still at the camp. */
  warm(game: Phaser.Game) {
    void import('./shaderPrecompile').then((m) => m.precompileShaders(game)).catch(() => undefined);
  }

  private select(map: AreaMap) {
    if (this.selectedId === map.id) return;
    this.selectedId = map.id;
    if (!import.meta.env.DEV || !this.base) return this.request(`assets/maps2d/${map.id}`, ['scene.json'], WAIT_MS);
    const base = this.base === DEFAULT_PACK_BASE
      ? '/art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09/' + map.id + '/web'
      : this.base;
    // The maps joined to one of the maps of decision 101 have their whole ground and exits in the first of the two files.
    const own = trialMap() && this.base === DEFAULT_PACK_BASE;
    this.request(base, ['scene-review.json', 'scene.json'], own ? 500 : 0);
  }

  private request(base: string, filenames: readonly string[], waitMs: number) {
    if (base === this.requested) return;
    this.requested = base;
    this.pack = null;
    this.renderer = null;
    this.pictures = null;
    this.refused.clear();
    this.waitUntil = waitMs ? performance.now() + waitMs : 0;
    void this.prepare(base, filenames);
  }

  /** The first of the files the pack has (the dev server answers a page for a missing one, which is no JSON). */
  private async read(base: string, [first, ...rest]: readonly string[]): Promise<unknown> {
    try {
      return JSON.parse(await (await fetch(`${base}/${first}`)).text());
    } catch (e) {
      if (rest.length === 0) throw e;
      return this.read(base, rest);
    }
  }

  private async prepare(base: string, filenames: readonly string[]) {
    try {
      const result = parsePack(await this.read(base, filenames));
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
    this.select(map);
    if (!this.pack || !this.Renderer || this.renderer?.failedIds.has(map.id)) return false;
    let fits = this.refused.get(map.id);
    if (fits === undefined) {
      const bound = bindPack(this.pack, map);
      if (!bound.ok && this.pack.mapId === map.id) console.warn(`map2d: the pack does not fit '${map.id}': ${bound.reason}`);
      if (bound.ok) this.pack = placeObjects(this.pack, map);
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
