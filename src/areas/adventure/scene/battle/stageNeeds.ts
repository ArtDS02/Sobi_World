// What a fight will draw, fetched before it is drawn (owner, 1.1: the first skill must never play without its pictures): the pictures
// its fighters' skills name, the painting behind. The mist over the way in waits until all of it stands.
import type * as Phaser from 'phaser';
import { actImages } from '../../../../../content/schemas/adventure/battleScript';
import { textureKey } from '../../../../ui/world/keys';
import type { StageNeeds } from '../../ui/battleStageVm';
import { skillFx } from '../../ui/motionProfiles';

export class FightPictures {
  private last: StageNeeds | null = null;

  constructor(private readonly scene: Phaser.Scene, private readonly want: (id: string) => void) {}

  /** Asks for everything of a new fight; true the first time it sees one. */
  fetch(needs: StageNeeds | null | undefined): boolean {
    if (!needs || needs === this.last) return false;
    this.last = needs;
    for (const id of needs.skills) for (const cue of skillFx(id)?.script ?? []) for (const img of actImages(cue)) this.want(img);
    return true;
  }

  /** Nothing is on its way and the painting is in. */
  stand(): boolean {
    return !this.scene.load.isLoading() && this.scene.textures.exists(textureKey(this.last?.backdrop ?? ''));
  }
}
