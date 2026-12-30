import { FISH_LIST, MAX_TANK_LEVEL } from '../areas/aquarium/logic/config/content';
import { aquariumOf, withAquarium } from '../areas/aquarium/logic/save/lens';
import { cloudOf, withCloud } from '../areas/cloud/logic/save/lens';
import type { WorldSave } from '../core/save/world';
import { WORLD_LEVELS } from '../core/config/progression';
import { PLAZA_ID } from '../core/player/player';
import { mulberry32 } from '../core/rng';
import type { Platform } from '../platform';
import type { AreaFlow } from './areaFlow';
import { AREAS } from './areas';
import type { LayoutPreview } from './devLayoutPreview';
import { SAVE_CODEC } from './saveCodec';

const DAY = 86_400_000;

/** A temporary world with every Area open and everything a layout can move in sight. */
export function layoutPreviewWorld(now: number, view: number): WorldSave {
  const ctx = { now, rng: mulberry32(7), dayOffsetMs: 0 };
  const fresh = SAVE_CODEC.newWorld(ctx);
  const grown = AREAS.unlockReady({
    ...fresh,
    settings: { ...fresh.settings, tutorialDone: true },
    progression: { ...fresh.progression, areas: { ...fresh.progression.areas, sobi_farm: { xp: 1_000_000 } } },
  }, ctx).state;
  const a = aquariumOf(grown);
  const eggs = [1, 2, 3].map((n) => ({
    id: `preview-egg-${n}`, species: FISH_LIST[0]!.id, startedAt: now, hatchAt: now + DAY, gender: 'MALE' as const, generation: 1, traits: [],
  }));
  const tank = { ...a.tank, level: Math.min(view + 1, MAX_TANK_LEVEL), scales: 12 };
  const cloud = cloudOf(grown);
  return withCloud(withAquarium(grown, { ...a, tank, eggs }), { ...cloud, cauldron: { ...cloud.cauldron, built: true } });
}

/** A new player at a Sobi World level, by the curve of the draft: the doors that level opens are open, the others are not. */
export function balancePreviewWorld(now: number, { level, coins }: { level: number; coins: number }): WorldSave {
  const ctx = { now, rng: mulberry32(7), dayOffsetMs: 0 };
  const fresh = SAVE_CODEC.newWorld(ctx);
  const xp = WORLD_LEVELS.xp[Math.min(Math.max(1, level), WORLD_LEVELS.maxLevel) - 1]!;
  return AREAS.unlockReady({
    ...fresh,
    wallet: { ...fresh.wallet, coins },
    settings: { ...fresh.settings, tutorialDone: true },
    // The rewards of the levels skipped are not paid: the purse holds what was asked for.
    progression: { ...fresh.progression, levelRewardsPaid: Math.max(1, level), areas: { ...fresh.progression.areas, sobi_farm: { xp } } },
  }, ctx).state;
}

export const layoutPreviewPlatform = (now: number, preview: LayoutPreview): Platform => {
  if (!preview.start) return memoryPlatform(layoutPreviewWorld(now, preview.view));
  const world = balancePreviewWorld(now, preview.start);
  // A place still closed at that level: the trial stays on the plaza, where its door says what it needs.
  if (!world.world.unlockedAreas.includes(preview.area)) preview.area = PLAZA_ID;
  return memoryPlatform(world);
};

/** Opens the edited place once the plaza is up. `__layoutPreview` lets the hidden-browser check read where the game drew things. */
export function enterPreview(game: import('phaser').Game, flow: AreaFlow, area: string) {
  (window as unknown as { __layoutPreview: import('phaser').Game }).__layoutPreview = game;
  requestAnimationFrame(() => flow.go(area));
}

export function memoryPlatform(initial: WorldSave): Platform {
  let save = initial;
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
