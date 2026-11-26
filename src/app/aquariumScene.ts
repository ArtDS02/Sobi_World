// The Aquarium scene as the app wires it (split from start.ts): the tank and its clicks from the overlay, the player's settings
// from the host, and the weather overlay's scope (above the water surface, none in the deep sea; fx-polish U5).
import { AquariumScene } from '../areas/aquarium/scene/AquariumScene';
import type { createAquariumUi } from '../areas/aquarium/ui/aquariumUi';
import type { WorldHost } from '../ui/world/host';

/** The place id of the Aquarium on screen, as the sky layer knows it (areaOverlays.enter). */
const SKY_PLACE = 'aquarium';

export function createAquariumScene(ui: ReturnType<typeof createAquariumUi>, host: WorldHost): AquariumScene {
  return new AquariumScene({
    read: () => ui.sceneState(),
    onPick: (pick) => ui.pick(pick),
    catches: () => ui.takeCatches(),
    reduceMotion: () => host.reduceMotion(),
    effects: () => host.effects(),
    paused: () => host.paused(),
    weatherScope: (scope) => host.weatherScope(SKY_PLACE, scope),
  });
}
