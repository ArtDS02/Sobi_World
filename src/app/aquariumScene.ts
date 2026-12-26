// The Aquarium scene as the app wires it (split from start.ts): the tank and its clicks from the overlay, the player's settings
// and the sky of the world from the host.
import { AquariumScene } from '../areas/aquarium/scene/AquariumScene';
import type { createAquariumUi } from '../areas/aquarium/ui/aquariumUi';
import type { WorldHost } from '../ui/world/host';

export function createAquariumScene(ui: ReturnType<typeof createAquariumUi>, host: WorldHost): AquariumScene {
  return new AquariumScene({
    read: () => ui.sceneState(),
    onPick: (pick) => ui.pick(pick),
    catches: () => ui.takeCatches(),
    reduceMotion: () => host.reduceMotion(),
    effects: () => host.effects(),
    paused: () => host.paused(),
    env: () => host.env(),
  });
}
