// What of a painted pack the game no longer shows at its ways out and portals (owner, 1.1): a path simply goes on off the edge, so the
// doorway pictures go; the picture of a real barrier (a guardian's gate, a shortcut to open from the far side, the thorns of the Deep
// Wood) stays for as long as it bars the way; a portal stands only beside the boss that keeps it, where maps.json has it. Pure, used by
// shipMap2d.ts; `npx tsx scripts/maps/trimPack.ts` does the same to the packs already in the game (again and again without harm).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { MAPS, type AreaMap } from '../../src/areas/adventure/logic/config/content';

interface RawObject {
  kind: string;
  id: string;
  state: string;
  file: string;
  chan: [number, number];
}
interface Piece {
  key: string;
  pic?: string;
  group?: string | null;
  file?: string;
  y?: number;
  layer?: number;
}
export interface RawPack {
  objects?: RawObject[];
  pieces: Piece[];
  files: Record<string, string>;
}

/** Barriers painted at ways that no guardian or shortcut locks: they bar the way while the region behind is shut. */
const THORNS = new Set(['f2_west', 'f2_east', 'f2_south'].map((id) => `exit_${id}`));

/**
 * Scenery painted as a gate over a pathway: the stone arch above the Deep Wood's southern way. The dark ground under its two pillars is
 * part of the painted floor, so a bush of the same map grows there.
 */
const ARCH = 'cong-vom';
const unarch = (pieces: readonly Piece[]): Piece[] => {
  const bushes = ['bui_a.png', 'bui_c.png'].map((f) => pieces.filter((p) => p.file === f && !p.pic && p.layer === 2 && !p.group).sort((a, b) => width(b) - width(a))[0]);
  let n = 0;
  if (!pieces.some((p) => p.group === ARCH)) return [...pieces];
  return pieces.flatMap((p) => {
    if (bushes.includes(p)) return [{ ...p, pic: p.key }]; // its picture is now shared: known by name to both
    if (p.group !== ARCH) return [p];
    const bush = p.layer === 2 ? bushes[n++] : undefined;
    return bush ? [{ ...bush, key: p.key, pic: bush.key, x: (p as { x?: number }).x, y: p.y! + 16 }] : [];
  });
};
const width = (p: Piece): number => (p as { w?: number }).w ?? 0;

export function trimPack<T extends RawPack>(raw: T, map: AreaMap): T {
  const barred = new Set(map.exits.filter((e) => e.lock || THORNS.has(e.id)).map((e) => e.id));
  const objects = (raw.objects ?? [])
    .filter((o) => (o.kind === 'exit' ? o.state === 'locked' && barred.has(o.id) : o.kind !== 'portal' || !!map.portal))
    .map((o): RawObject => (o.kind === 'portal' ? { ...o, chan: [(map.portal!.x + 1) * map.tile, (map.portal!.y + 2) * map.tile] } : o));
  const names = (list: RawPack['pieces']) => list.map((p) => p.pic ?? p.key);
  const pieces = unarch(raw.pieces);
  const kept = new Set([...objects.map((o) => o.file), ...names(pieces)]);
  const gone = new Set([...(raw.objects ?? []).map((o) => o.file), ...names(raw.pieces)].filter((f) => !kept.has(f)));
  return { ...raw, objects, pieces, files: Object.fromEntries(Object.entries(raw.files).filter(([k]) => !gone.has(k))) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const map of Object.values(MAPS)) {
    const file = join('public/assets/maps2d', map.id, 'scene.json');
    if (!existsSync(file)) continue;
    const before = readFileSync(file, 'utf8');
    const after = `${JSON.stringify(trimPack(JSON.parse(before) as RawPack, map))}\n`;
    if (after !== before) writeFileSync(file, after);
    console.log(`${map.id}: ${after === before ? 'as it was' : 'trimmed'}`);
  }
}
