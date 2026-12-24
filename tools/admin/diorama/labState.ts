// A plain scene state for the diorama lab: every group awake, every chest shut, exits and gates shut as in a fresh save (or all open), a
// team of three pigs. The lab has no game
// behind it; this is what the game would hand the view.
import { ENEMIES, type AreaMap } from '../../../src/areas/adventure/logic/config/content';
import { mapDrawing } from '../../../src/areas/adventure/logic/foeSizes';
import type { AdventureSceneState, SceneGroup } from '../../../src/areas/adventure/scene/sceneState';

/** Team shown in the lab (art ids from the manifest). */
export const LAB_TEAM = ['pig_knight', 'pig_ninja', 'pig_robot'];

export function labGroups(map: AreaMap): SceneGroup[] {
  return map.groups.map((gr) => {
    const art = ENEMIES[gr.pool[0]?.enemies[0] ?? '']?.art ?? '';
    const d = mapDrawing(art, gr.kind ?? 'normal');
    return {
      id: gr.id,
      kind: gr.kind ?? 'normal',
      size: d.h,
      drawn: { w: d.w, frameH: d.frameH, foot: d.foot },
      corruption: 0,
      asleep: false,
      disguised: false,
      name: ENEMIES[gr.pool[0]?.enemies[0] ?? '']?.nameVi ?? '',
      title: null,
      art,
      elements: [],
      count: 1,
      defeated: false,
      affix: null,
    };
  });
}

/** `open`: every exit open and every gate opened; else shut as in a fresh save (an exit with a lock is closed, no gate opened). `lit`: every element device lit (a water wheel turns). */
export function labState(map: AreaMap, open = false, lit = false): AdventureSceneState {
  return {
    mode: 'explore',
    mapId: map.id,
    placeKey: `lab:${map.id}`,
    pos: { x: 0, y: 0, facing: 'down' },
    leader: 'so',
    followers: LAB_TEAM.map((art) => ({ art, down: false })),
    groups: labGroups(map),
    exits: map.exits.map((e) => ({ id: e.id, open: open || !e.lock, lock: open ? null : (e.lock ?? null), forward: true })),
    openedGates: open ? map.gates.map((g) => g.id) : [],
    openedChests: [],
    litPuzzles: lit ? map.puzzles.map((p) => p.id) : [],
    corruption: 0,
    foundSecrets: [],
    usedSpots: [],
    springUsed: false,
    portalLit: false,
    now: 0,
    graceUntil: 0,
    sky: 'day',
    backdrop: '',
    paused: false,
  };
}
