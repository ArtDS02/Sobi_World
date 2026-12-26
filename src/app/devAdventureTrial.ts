// Only loaded by the dev shell. The review world never touches save, backup or settings adapters.
import { adventureArea } from '../areas/adventure';
import { startRun } from '../areas/adventure/logic/actions/start';
import { MAPS, ZONES } from '../areas/adventure/logic/config/content';
import { tileCenter } from '../areas/adventure/logic/maps';
import { newFighter } from '../areas/adventure/logic/fighters';
import { adventureOf, withAdventure } from '../areas/adventure/logic/save/lens';
import { trialProgress } from '../areas/adventure/logic/trialProgress';
import type { RosterEntry } from '../core/area-registry/registry';
import { mulberry32 } from '../core/rng';
import type { Platform } from '../platform';
import { scheduleReviewFrames } from './devReviewFrames';
import { SAVE_CODEC } from './saveCodec';

// Use Phaser's timer in the review shell. An uncapped browser can issue thousands
// of animation callbacks per second, while hidden Electron windows can receive only one.
export const reviewFps = { target: 165, forceSetTimeOut: true };

function member(id: string, family: string): RosterEntry {
  const artId = 'pig_' + id;
  return {
    key: 'sobi_farm:' + id, areaId: 'sobi_farm', id, kind: 'pig', name: id, artId,
    speciesId: artId.toUpperCase(), family, rarity: 'COMMON', hearts: 0,
    sick: false, adult: true, purpose: 'ADVENTURE',
  };
}

export function trialWorld(mapId: string, now: number) {
  const map = MAPS[mapId];
  if (!map) throw new Error('Unknown review map ' + mapId);
  const zone = ZONES[map.zoneId]!;
  const ctx = { now, rng: mulberry32(7) };
  const fresh = SAVE_CODEC.newWorld(ctx);
  const world = adventureArea.init({
    ...fresh,
    settings: { ...fresh.settings, tutorialDone: true },
    progression: { ...fresh.progression, areas: { ...fresh.progression.areas, sobi_farm: { xp: 1_000_000 } } },
  }, ctx);
  // A light striker counters the sanctuary boss without changing the zone or party level.
  const lead = zone.id === 'zone_ruins' ? member('valkyrie', 'FANTASY') : member('knight', 'ADVENTURE');
  const roster = [lead, member('sunflower', 'MEADOW'), member('hedgehog', 'WILD')];
  const keys = roster.map(r => r.key);
  const { level, cleared } = trialProgress(zone.id);
  const loadout = { weapon: 'item_equip_iron_sword', armor: 'item_equip_bark_armor', charm: 'item_equip_wind_feather' };
  const fighters = Object.fromEntries(keys.map(key => [key, { ...newFighter(now), level, loadout }]));
  const ready = withAdventure(world, {
    ...adventureOf(world), fighters, cleared, starterClaimed: true,
  });
  const trip = startRun(ready, { zoneId: zone.id, keys, roster }, ctx);
  if (!trip.ok) throw new Error(trip.error);
  // The review looks at any area, one with no portal to start from too: the trip is set down on its spawn.
  const at = tileCenter(map, map.spawn.x, map.spawn.y);
  const a = adventureOf(trip.state);
  return withAdventure(trip.state, { ...a, run: { ...a.run!, mapId, ...at } });
}

export function trialPlatform(mapId: string, now: number): Platform {
  let save = trialWorld(mapId, now);
  return {
    kind: 'web', version: null, backups: null,
    storage: {
      load: async () => ({ kind: 'ok', save, source: 'primary', fromVersion: save.schemaVersion }),
      save: async (value) => { save = value; },
    },
    instanceGuard: { start: async () => true, isReadOnly: () => false, close() {} },
    settings: { load: async () => null, save: async () => {} },
    dialogs: { exportSave: async () => false, importSave: async () => null, openSaveFolder: () => null },
    onFlushRequest() {}, logError: (where, error) => console.error(where, error),
  };
}

// Prepare the water shader once while still on the loading screen, before the first walk.
export async function enter(game: import('phaser').Game, flow: import('./areaFlow').AreaFlow) {
  const { waterPipeline } = await import('../areas/adventure/scene/map2d/waterPipeline');
  waterPipeline(game);
  scheduleReviewFrames(game.loop.raf);
  requestAnimationFrame(() => flow.go('sobi_adventure'));
}
