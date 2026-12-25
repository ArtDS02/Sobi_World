// Decision 101. Imports are evaluated once. The shell opts in before loading content, only for a disposable review world.
import type { z } from 'zod';
import type { mapsFileSchema } from '../../../../../content/schemas/adventure/maps';
import type { zonesFileSchema } from '../../../../../content/schemas/adventure/zones';
import type { enemiesFileSchema } from '../../../../../content/schemas/adventure/enemies';
import type { engagementFileSchema } from '../../../../../content/schemas/adventure/engagement';
import type { battleFxFileSchema } from '../../../../../content/schemas/adventure/battleFx';
import data from './reviewScope.json';
import { trialEnemy, trialGroup } from './reviewBalance';

let trial: string | undefined;
export function selectTrial(mapId: string) {
  trial = mapId;
}
export const trialMap = () => trial;
const hidden = new Set<string>(data.maps);
const zones = new Set<string>(data.zones);
const events = new Set<string>(data.events);
const enemies = new Set<string>(data.enemies);
interface Door { restore: (number | string)[][]; spawns: string[] }
const doors: Record<string, Door> = data.connections;

export function mapsForGame(file: z.output<typeof mapsFileSchema>) {
  if (trial) return { ...file, maps: file.maps.map(m => ({ ...m, groups: m.groups.map(g => trialGroup(g, m.zoneId, m.id)) })) };
  const maps = file.maps.filter(m => !hidden.has(m.id)).map(m => {
    const patch = doors[m.id];
    if (!patch) return m;
    const terrain = [...m.terrain];
    for (const [x, y, c] of patch.restore) {
      const row = terrain[Number(y)]!;
      terrain[Number(y)] = row.slice(0, Number(x)) + String(c) + row.slice(Number(x) + 1);
    }
    return { ...m, terrain, exits: m.exits.filter(e => !hidden.has(e.to)), spawns: m.spawns?.filter(s => !patch.spawns.includes(s.id)) };
  });
  return { ...file, maps };
}

export function zonesForGame(file: z.output<typeof zonesFileSchema>) {
  if (trial) {
    const adjusted = file.zones.map(z => z.id === 'zone_darklamp' || z.id === 'zone_sleepless'
      ? { ...z, levels: [28, 30] as [number, number] }
      : z);
    return { ...file, zones: adjusted };
  }
  const released = file.zones.filter(z => !zones.has(z.id)).map(z => {
    if (!z.branches?.some(k => hidden.has(k))) return z;
    const branches = z.branches.filter(k => !hidden.has(k));
    const copy = { ...z, branches };
    if (!branches.length) Reflect.deleteProperty(copy, 'branches');
    return copy;
  });
  return { ...file, zones: released, events: file.events.filter(e => !events.has(e.id)) };
}

export function foesForGame(file: z.output<typeof enemiesFileSchema>) {
  return trial ? { ...file, enemies: file.enemies.map(trialEnemy) } : { ...file, enemies: file.enemies.filter(e => !enemies.has(e.id)) };
}

export function battleFxForGame(file: z.output<typeof battleFxFileSchema>) {
  if (trial) return file;
  const creatures = Object.fromEntries(Object.entries(file.creatures).filter(([art]) => !enemies.has(art)));
  return { ...file, creatures };
}

export function engagementForGame(file: z.output<typeof engagementFileSchema>) {
  if (trial) return file;
  const zoneScale = Object.fromEntries(Object.entries(file.rift.zoneScale).filter(([id]) => !zones.has(id)));
  return { ...file, rift: { ...file.rift, zoneScale } };
}
