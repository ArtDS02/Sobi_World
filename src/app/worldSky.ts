// The sky layer as the app wires it (split from start.ts): the weather overlay over the place on screen, re-read from the save,
// and the scope channel an Area scene uses to narrow where the weather shows (fx-polish U2b; WorldHost.weatherScope).
import type { WorldSave } from '../core/save/world';
import type { PanelId } from '../ui/components/popup';
import { createSkyLayer } from '../ui/live/skyLayer';
import type { SkyScope } from '../ui/live/skyLook';

export interface WorldSkyDeps {
  save: () => WorldSave | null;
  now: () => number;
  open: (panel: PanelId) => void;
  /** The place on screen: `plaza` or an Area id. */
  place: () => string;
}

export interface WorldSky {
  root: HTMLElement;
  /** Re-reads the world and the player's settings. */
  show: () => void;
  /** Area `place` lets the weather show only above `clipBottom` (px of the game canvas) or nowhere; null = everywhere. */
  weatherScope: (place: string, scope: SkyScope | null) => void;
}

export function createWorldSky(d: WorldSkyDeps): WorldSky {
  const sky = createSkyLayer({ save: d.save, now: d.now, open: d.open });
  // A line in canvas px becomes a line in px of the sky layer (both are laid over the same stage; offsets differ by the shell).
  const toLayer = (scope: SkyScope): SkyScope => {
    if (scope.clipBottom === undefined) return scope;
    const canvas = document.querySelector('.app__stage canvas')?.getBoundingClientRect();
    const layer = sky.root.getBoundingClientRect();
    const shift = canvas ? canvas.top - layer.top : 0;
    return { ...scope, clipBottom: scope.clipBottom + shift };
  };
  return {
    root: sky.root,
    show: () => {
      const settings = d.save()?.settings;
      sky.update(d.place(), settings?.reduceMotion ?? false, settings?.effects ?? 'full');
    },
    weatherScope: (place, scope) => sky.setScope(place, scope ? toLayer(scope) : null),
  };
}
