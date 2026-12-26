// The sky of the world as the scenes draw it (ui/world/env): season, weather and hour from the save, the clock and the dev previews.
// Read every frame by a scene, so it is worked out at most once a second.
import type { WorldSave } from '../core/save/world';
import { weatherNow } from '../systems/weather/live';
import { localOffsetMs } from '../ui/localDay';
import { envStateAt, type EnvPreview, type EnvState } from '../ui/world/env/envState';

export interface WorldEnvDeps {
  save: () => WorldSave | null;
  now: () => number;
  preview: () => EnvPreview;
}

export function createWorldEnv(d: WorldEnvDeps): () => EnvState {
  let key = '';
  let shown: EnvState | null = null;
  return () => {
    const now = d.now();
    const save = d.save();
    const preview = d.preview();
    const next = `${Math.floor(now / 1000)}|${save?.live.dev.weather ?? ''}|${preview.phase}|${preview.season}`;
    if (shown && next === key) return shown;
    key = next;
    return (shown = envStateAt(now, save ? weatherNow(save, now, localOffsetMs(now)) : 'sunny', preview));
  };
}
