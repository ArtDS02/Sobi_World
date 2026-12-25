// Where the weather shows over the Aquarium (aquariumWeather.ts, fx-polish U5, design §G.2): cut at the water surface in a place
// that has one (in px of the game canvas, following the camera), nothing at all in the deep sea; the scope is sent only on change.
import { describe, expect, it } from 'vitest';
import { aquariumSkyScope, AquariumSky, SURFACE_DIP } from '../../src/areas/aquarium/scene/aquariumWeather';
import { aquariumPlace } from '../../src/areas/aquarium/scene/aquariumView';
import type { SkyScope } from '../../src/ui/live/skyLook';

const view = { x: 0, y: 0, width: 1600, height: 900 };

describe('aquariumSkyScope', () => {
  it('cuts the weather at the surface of a place with water', () => {
    const p = aquariumPlace(4);
    expect(p.surface).toBe(true);
    expect(aquariumSkyScope(p, view, 900)).toEqual({ clipBottom: p.water.top + SURFACE_DIP });
  });

  it('follows the camera: a zoomed, shifted view moves the line in canvas px', () => {
    const p = aquariumPlace(2);
    const scope = aquariumSkyScope(p, { x: 100, y: 50, width: 800, height: 450 }, 900);
    expect(scope.clipBottom).toBe(Math.round((p.water.top + SURFACE_DIP - 50) * 2));
  });

  it('shows no weather in the deep sea', () => {
    const deep = aquariumPlace(5);
    expect(deep.surface).toBe(false);
    expect(aquariumSkyScope(deep, view, 900)).toEqual({ suppressed: true });
  });
});

describe('AquariumSky', () => {
  it('sends only changes, and hands the screen back on reset', () => {
    const sent: (SkyScope | null)[] = [];
    const sky = new AquariumSky((s) => sent.push(s));
    sky.update(aquariumPlace(4), view, 900);
    sky.update(aquariumPlace(4), view, 900);
    sky.update(aquariumPlace(5), view, 900);
    sky.reset();
    sky.update(aquariumPlace(5), view, 900);
    expect(sent).toEqual([{ clipBottom: aquariumPlace(4).water.top + SURFACE_DIP }, { suppressed: true }, null, { suppressed: true }]);
  });
});
