import { ADVENTURE_SCENE_KEY } from '../areas/adventure/scene/AdventureScene';
import { AQUARIUM_SCENE_KEY } from '../areas/aquarium/scene/AquariumScene';
import { CLOUD_SCENE_KEY } from '../areas/cloud/scene/CloudScene';
import { SCENE_KEYS } from '../areas/farm/scene/config/phaser';
import type { FarmView } from '../areas/farm/scene/farmView';
import type { FarmStore } from '../areas/farm/store';
import type { Place } from '../areas/farm/ui/appTypes';
import { GARDEN_SCENE_KEY } from '../areas/garden/scene/GardenScene';
import { PLAZA_SCENE_KEY } from '../areas/plaza/scene/PlazaScene';
import { t } from '../i18n/format';
import { vi } from '../i18n/vi';
import type { WorldLoading } from '../ui/components/worldLoading';
import type { ControlInput } from '../ui/world/controlInput';

const placeScenes: Record<Place, string> = {
  plaza: PLAZA_SCENE_KEY,
  area: SCENE_KEYS.farm,
  garden: GARDEN_SCENE_KEY,
  aquarium: AQUARIUM_SCENE_KEY,
  cloud: CLOUD_SCENE_KEY,
  adventure: ADVENTURE_SCENE_KEY,
};
const TRAVEL_LOADING_DELAY = 140;

export function createWorldLoadingFlow(screen: WorldLoading, input: ControlInput, store: FarmStore) {
  let openingPlaza = true;
  let sharedArtStarted = false;
  let cancelTravel: (() => void) | undefined;

  screen.setInputSuspension(input.suspend);
  store.subscribe((snapshot) => {
    screen.setReducedMotion(!!snapshot.save?.settings.reduceMotion);
    if (snapshot.status !== 'ready' && snapshot.status !== 'loading') {
      cancelTravel?.();
      cancelTravel = undefined;
      screen.hide(false); // recovery or an error screen takes over
    } else if (openingPlaza) {
      screen.show();
    }
  });

  return {
    firstScene: () => ({ key: PLAZA_SCENE_KEY, from: null }),
    onLoadProgress(fraction: number) {
      if (!sharedArtStarted) {
        sharedArtStarted = true;
        screen.describe(vi.app.worldLoading.plaza);
      }
      screen.progress(fraction);
    },
    watchPlaza(view: FarmView) {
      view.afterSceneRender(PLAZA_SCENE_KEY, () => {
        openingPlaza = false;
        screen.hide();
      });
    },
    travel(view: FarmView | null, destination: Place, name: string) {
      cancelTravel?.();
      if (!view) return;
      screen.describe(destination === 'plaza' ? vi.app.worldLoading.return :
        t(vi.app.worldLoading.travel, { name }), destination);
      screen.progress(null);
      // A scene already in memory can be drawn before the loading screen would appear.
      const timer = window.setTimeout(() => screen.show(), TRAVEL_LOADING_DELAY);
      const off = view.afterSceneRender(placeScenes[destination], () => {
        window.clearTimeout(timer);
        cancelTravel = undefined;
        screen.hide();
      }, screen.progress);
      cancelTravel = () => {
        window.clearTimeout(timer);
        off();
        screen.hide(false);
      };
    },
  };
}
