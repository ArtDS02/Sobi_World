// The season's look of the lobby (update 1.1, T3): the painting and every prop with a seasonal file show it; the rest keeps its own.
// The files of the season are fetched once when they are not in the cache yet; until then the old look stays.
import * as Phaser from 'phaser';
import type { AssetRegistry } from '../../../core/assets/registry';
import type { SeasonId } from '../../../core/config/seasons';
import { seasonFile } from '../../../core/engine/season';
import { textureKey } from '../../../ui/world/keys';

export class PlazaSeason {
  private readonly dressed: { id: string; show: (key: string) => void }[] = [];
  private season: SeasonId | null = null;
  private gone = false;

  constructor(private readonly scene: Phaser.Scene, private readonly assets: AssetRegistry) {
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => (this.gone = true));
  }

  /** `show` gets the texture key of `id` for the season, now and at every change. */
  track(id: string, show: (key: string) => void) {
    this.dressed.push({ id, show });
  }

  /** Called every frame; does something only when the season is another one. */
  set(season: SeasonId) {
    if (season === this.season) return;
    this.season = season;
    const file = seasonFile(season);
    const { load, textures } = this.scene;
    const missing = [...new Set(this.dressed.map((d) => d.id))].filter((id) => this.has(id, file) && !textures.exists(textureKey(id, file)));
    for (const id of missing) load.image(textureKey(id, file), this.assets.url(id, file)!);
    if (missing.length === 0) return this.dress();
    load.once(Phaser.Loader.Events.COMPLETE, () => this.dress());
    load.start();
  }

  private has(id: string, file: string): boolean {
    return this.assets.resolve(id)?.files[file] !== undefined && this.assets.url(id, file) !== null;
  }

  private dress() {
    if (!this.season || this.gone) return;
    const file = seasonFile(this.season);
    for (const { id, show } of this.dressed) {
      const key = textureKey(id, file);
      show(this.scene.textures.exists(key) ? key : textureKey(id));
    }
  }
}
