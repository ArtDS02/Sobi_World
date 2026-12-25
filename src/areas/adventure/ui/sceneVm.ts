// The plain state the Adventure's scene draws (scene/sceneState.ts), built from the world: where the party stands and when it must be put
// back, the leader and followers, the groups of the area (their look, elements, beaten or not), what is opened or used. Pure.
import { HOUR_MS, isNight } from '../../../core/clock';
import { TIME } from '../../../core/config/time';
import type { WorldSave } from '../../../core/save/world';
import { exitLock, groupEnemies, groupKey, portalLit } from '../logic/actions/trip';
import { arenaOf } from '../logic/arena';
import { CAMP_ART } from '../logic/art';
import { ENEMIES, MAPS, RIFT, ZONES, ZONE_LIST } from '../logic/config/content';
import { adventureOf } from '../logic/save/lens';
import { areaCorruption, corruptionOf, foeClass, groupNow, grownElement, zonePurified, foePresent, foeSky, staysBeaten } from '../logic/foes';
import { mapDrawing } from '../logic/foeSizes';
import { groupAffix } from '../logic/variants';
import { localOffsetMs } from '../../../ui/localDay';
import type { AdventureSceneState } from '../scene/sceneState';

/** The light of the game clock: night, the game hour before it (golden), else day. */
export function skyOf(now: number, dayOffsetMs: number): AdventureSceneState['sky'] {
  if (isNight(now, dayOffsetMs, TIME)) return 'night';
  return isNight(now + HOUR_MS, dayOffsetMs, TIME) ? 'golden' : 'day';
}

/** One immutable store snapshot can span hundreds of review frames. The clock, pause
 * state, ambient light and the weather that controls group presence are live inputs. */
export function reviewSceneReader(): typeof sceneVm {
  let snapshot: WorldSave | null = null;
  let previous: AdventureSceneState | null = null;
  let lastZone = '';
  let raining = false;
  return (world, now, paused, zoneId) => {
    if (!world) {
      snapshot = previous = null;
      return null;
    }
    const offset = localOffsetMs(now);
    const rain = foeSky(world, now, offset).rain;
    if (world === snapshot && lastZone === zoneId && previous && rain === raining && previous.sky === skyOf(now, offset)) {
      return { ...previous, now, paused };
    }
    snapshot = world;
    lastZone = zoneId;
    raining = rain;
    previous = sceneVm(world, now, paused, zoneId);
    return previous;
  };
}

export function sceneVm(world: WorldSave | null, now: number, paused: boolean, zoneId: string): AdventureSceneState | null {
  if (!world) return null;
  const a = adventureOf(world);
  const run = a.run;
  const zone = ZONES[run?.zoneId ?? zoneId] ?? ZONE_LIST[0]!;
  // A battle, and the board of the one just won, stand on the zone's arena; the walk and the summary keep the card's picture.
  const fought = run?.report ? run.report.kind === 'boss' : run?.phase === 'battle' ? MAPS[run.mapId]?.groups.find((g) => `${run.mapId}/${g.id}` === run.fighting)?.kind === 'boss' : null;
  const picture = run && fought !== null ? arenaOf(zone, run.mapId, fought === true) : zone.backdrop;
  const base = {
    leader: a.leader,
    followers: (run?.team ?? []).map((m) => ({ art: m.art, down: m.hp <= 0 })),
    openedGates: a.openedGates,
    openedChests: a.openedChests,
    foundSecrets: a.foundSecrets,
    litPuzzles: a.litPuzzles,
    backdrop: run?.rift ? RIFT.backdrop : run ? picture : CAMP_ART.backdrop,
    now,
    sky: skyOf(now, localOffsetMs(now)),
    paused,
  };
  // The board of a battle just won keeps the battle's picture behind it.
  if (!run || run.phase !== 'explore' || run.rift || run.report) {
    return { ...base, corruption: 0, mode: !run ? 'camp' : run.phase === 'battle' ? 'battle' : 'done', mapId: null, placeKey: '', pos: { x: 0, y: 0, facing: 'down' }, groups: [], exits: [], usedSpots: [], springUsed: false, portalLit: false, graceUntil: 0 };
  }
  const map = MAPS[run.mapId];
  const prefix = `${run.mapId}/`;
  const sky = foeSky(world, now, localOffsetMs(now));
  const purified = zonePurified(a, run.zoneId);
  return {
    ...base,
    mode: 'explore',
    corruption: map ? areaCorruption(map, a) : 0,
    mapId: run.mapId,
    placeKey: `${run.startedAt}|${run.mapId}`,
    pos: { x: run.x, y: run.y, facing: run.facing },
    groups: (map?.groups ?? []).map((g) => {
      const ids = groupEnemies(run.seed, run.mapId, g);
      const enemies = ids.map((id) => ENEMIES[id]!).filter(Boolean);
      const affix = groupAffix(run.seed, run.mapId, g);
      const drawing = mapDrawing(enemies[0]?.art ?? '', g.kind);
      return {
        affix: affix ? { name: affix.nameVi, golden: affix.escapeAfterRounds !== null } : null,
        id: g.id,
        kind: g.kind,
        size: drawing.h,
        drawn: { w: drawing.w, frameH: drawing.frameH, foot: drawing.foot },
        corruption: corruptionOf(groupNow(g, purified)),
        asleep: !!g.sleep,
        disguised: g.disguise === 'chest',
        name: enemies[0]?.nameVi ?? '',
        title: g.kind === 'normal' ? null : foeClass(g.kind).nameVi,
        art: enemies[0]?.art ?? '',
        elements: [...new Set(enemies.flatMap((e) => [e.element, ...(grownElement(g, e.element) ? [grownElement(g, e.element)!] : [])]))],
        count: enemies.length,
        // A normal or mutant group is gone until the party changes area; the other classes are gone for good. A special group away
        // from its sky (rain, night) is not there.
        defeated: run.defeated.includes(groupKey(run.mapId, g.id)) || (staysBeaten(g) && a.beaten.includes(groupKey(run.mapId, g.id))) || !foePresent(g, sky),
      };
    }),
    exits: (map?.exits ?? []).map((e) => {
      const lock = map ? exitLock(world, a, map, e) : 'zone';
      return { id: e.id, open: lock === null, lock, forward: e.lock === 'guardian' };
    }),
    usedSpots: run.harvested.filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length)),
    springUsed: run.springs.includes(run.mapId),
    portalLit: portalLit(world, a, run.mapId),
    graceUntil: run.graceUntil ?? 0,
  };
}
