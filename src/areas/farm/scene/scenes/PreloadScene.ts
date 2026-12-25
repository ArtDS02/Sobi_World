// Preload shared scene art and report the file loader's progress to the app. Failed files use fallbacks.
import * as Phaser from 'phaser';
import { SCENE_KEYS } from '../config/phaser';
import { registerLateArt } from '../../../../ui/world/lateArt';
import { farmLoadList, fxAnimKey, lateArtUrls, type LoadList, type SheetItem } from '../view/textureKeys';
import type { FarmBridge, FarmDeps } from '../farmView';
import { farmSeason } from '../state/seasonClock';

/** Queue a load list; returns how many files were queued. */
export function queueLoadList(load: Phaser.Loader.LoaderPlugin, list: LoadList): number {
  // A pig may be in already: it walks in the Adventure's party (ui/world/lateArt.ts).
  const images = list.images.filter((i) => !load.textureManager.exists(i.key));
  for (const i of images) load.image(i.key, i.url);
  for (const j of list.json) load.json(j.key, j.url);
  for (const sh of list.sheets) {
    load.spritesheet(sh.key, sh.url, { frameWidth: sh.frameWidth, frameHeight: sh.frameHeight });
  }
  return images.length + list.json.length + list.sheets.length;
}

/** One looping animation per multi-frame fx that loaded (missing files keep the fallback). */
export function createFxAnims(scene: Phaser.Scene, sheets: readonly SheetItem[]) {
  for (const sh of sheets) {
    const key = fxAnimKey(sh.key);
    if (!scene.textures.exists(sh.key) || scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: scene.anims.generateFrameNumbers(sh.key, { start: 0, end: sh.count - 1 }),
      frameRate: sh.fps,
      repeat: -1,
    });
  }
}

/** Dev builds log each failed file once (spec §11.4); the renderer uses the fallback texture. */
export function warnLoadErrors(load: Phaser.Loader.LoaderPlugin) {
  load.on(Phaser.Loader.Events.FILE_LOAD_ERROR, (file: Phaser.Loader.File) => {
    if (import.meta.env.DEV) console.warn(`[assets] fallback for ${file.key} (${file.url})`);
  });
}

export class PreloadScene extends Phaser.Scene {
  private list: LoadList | null = null;

  constructor(
    private readonly deps: FarmDeps,
    private readonly bridge: FarmBridge,
  ) {
    super(SCENE_KEYS.preload);
  }

  preload() {
    const season = farmSeason(this.deps.now(), this.bridge.seasonPreview);
    warnLoadErrors(this.load);

    registerLateArt(this.game, lateArtUrls(this.deps.assets));
    // The pigs' pictures (about 1 MB each in memory, three per species) are loaded by the farm, for the species it has (PigArt).
    this.list = farmLoadList(this.deps.assets, [], season); // only this season's variants (SE-1)
    queueLoadList(this.load, this.list);
    this.load.on(Phaser.Loader.Events.PROGRESS, this.deps.onLoadProgress);
    this.load.once(Phaser.Loader.Events.COMPLETE, () =>
      this.load.off(Phaser.Loader.Events.PROGRESS, this.deps.onLoadProgress));
  }

  create() {
    createFxAnims(this, this.list?.sheets ?? []);
    this.deps.onLoadProgress(1);
    // Dev only: `?loading=hold` keeps the loading screen up to look at it (AM-2).
    if (import.meta.env.DEV && new URLSearchParams(location.search).get('loading') === 'hold') return;
    // The first scene reads the saved player, so it waits for the save (a recovery screen may come first).
    const open = () => {
      const first = this.deps.firstScene();
      this.scene.start(first.key, { from: first.from });
    };
    if (this.deps.store.getSnapshot().status === 'ready') return open();
    const off = this.deps.store.subscribe((s) => {
      if (s.status !== 'ready') return;
      off();
      open();
    });
  }
}
