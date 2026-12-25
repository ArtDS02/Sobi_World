// Where the weather overlay shows over the Aquarium (fx-polish U5, design §G.2): a place with a water surface keeps rain, snow,
// fog and the rainbow in the sky above the water (cut at the surface line); the deep sea (no surface) shows no weather at all,
// tint included. Pure: the scene passes the place, the world rect the screen shows and the canvas height; no Phaser here.
import type { SkyScope } from '../../../ui/live/skyLook';
import type { WorldRect } from '../../../systems/layout/camera';
import type { AquariumPlace } from './aquariumView';

/** The cut sits this far (design px) under the top of the swim box: the painted surface line, where the rain rings show. */
export const SURFACE_DIP = 4;

/** The scope of a place on screen: cut at the surface (px of the game canvas) or none at all. */
export function aquariumSkyScope(place: Pick<AquariumPlace, 'surface' | 'water'>, view: WorldRect, canvasHeight: number): SkyScope {
  if (!place.surface) return { suppressed: true };
  const zoom = view.height > 0 ? canvasHeight / view.height : 1;
  return { clipBottom: Math.round((place.water.top + SURFACE_DIP - view.y) * zoom) };
}

/** Sends the scope only when it changed (the scene asks every frame); `reset` hands the whole screen back. */
export class AquariumSky {
  private sent = '';

  constructor(private readonly send: (scope: SkyScope | null) => void) {}

  update(place: Pick<AquariumPlace, 'surface' | 'water'>, view: WorldRect, canvasHeight: number) {
    const scope = aquariumSkyScope(place, view, canvasHeight);
    const key = JSON.stringify(scope);
    if (key === this.sent) return;
    this.sent = key;
    this.send(scope);
  }

  reset() {
    this.sent = '';
    this.send(null);
  }
}
