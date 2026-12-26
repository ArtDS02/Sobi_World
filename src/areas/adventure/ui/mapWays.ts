// How the party gets from one area to another on screen (owner, 1.1): by a path off the edge, or by a lit portal. Both go behind the
// black sheet (mapCurtain.ts); a trip that has just begun, or one found under way, opens from under it too.
import type { WorldSave } from '../../../core/save/world';
import { takeExit, travel } from '../logic/actions/explore';
import { MAPS } from '../logic/config/content';
import { exitSide, type Side } from '../logic/keeper';
import { adventureOf } from '../logic/save/lens';
import type { ScenePos } from '../scene/sceneState';
import { createMapCurtain } from './mapCurtain';
import type { AdventureRun } from './vmKit';

export interface MapWaysDeps {
  host: HTMLElement;
  world: () => WorldSave | null;
  dispatch: (run: AdventureRun) => Promise<unknown>;
  reduce: () => boolean;
  sound?: ((key: 'adv_whoosh' | 'adv_teleport') => void) | undefined;
  wait?: ((ms: number) => Promise<void>) | undefined;
}

export function createMapWays(d: MapWaysDeps) {
  const curtain = createMapCurtain({ host: d.host, reduce: d.reduce, wait: d.wait });
  /** The area the scene last showed whole, and the trip and area the overlay last drew. */
  let shown: string | null = null;
  let trip = '';

  const here = () => {
    const w = d.world();
    const run = w ? adventureOf(w).run : null;
    return run?.phase === 'explore' && !run.rift && !run.report ? run : null;
  };
  const go = (side: Side, act: AdventureRun, sound: 'adv_whoosh' | 'adv_teleport') => {
    if (!curtain.busy()) d.sound?.(sound);
    return curtain.go(side, async () => {
      await d.dispatch(act);
      const run = here();
      trip = run ? `${run.startedAt}|${run.mapId}` : '';
      return run?.mapId ?? null;
    });
  };

  return {
    exit(exitId: string, pos: ScenePos): Promise<void> {
      const map = MAPS[here()?.mapId ?? ''];
      const exit = map?.exits.find((e) => e.id === exitId);
      return map && exit ? go(exitSide(map, exit), (w, c) => takeExit(w, { ...pos, exitId }, c), 'adv_whoosh') : Promise.resolve();
    },
    portal(to: string, pos: { x: number; y: number }): Promise<void> {
      return go('right', (w, c) => travel(w, { ...pos, to }, c), 'adv_teleport');
    },
    /** Every redraw of the overlay: an area nobody walked into (a new trip, a save opened in the middle of one) starts under the sheet. */
    follow(active: boolean) {
      if (!active) {
        trip = '';
        shown = null;
        curtain.settled(null);
        curtain.drop();
        return;
      }
      const run = here();
      if (!run || curtain.busy()) return;
      const key = `${run.startedAt}|${run.mapId}`;
      if (key === trip) return;
      const fresh = trip === '' || shown !== run.mapId;
      trip = key;
      if (fresh) curtain.cover(run.mapId);
    },
    settled(mapId: string | null) {
      shown = mapId;
      curtain.settled(mapId);
    },
    busy: () => curtain.busy(),
  };
}
