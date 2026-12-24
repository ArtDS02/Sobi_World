// npx tsx scripts/maps/placeFoes.ts [--from <maps.json>] [--only <id,id>] [--near <maps.json>] [--out <file>]: decides where the creatures of every Adventure area stand (decision 103) and
// writes content/adventure/maps.json: who guards which way (`guard`), who looks which way (`face`), how many show. The same input
// gives the same file. An area that already has guards is left as it is; to place again, start from a copy of the file with
// --from; with --only just those areas come from the copy, the others stay as they are in the content. --near = an earlier
// placing: whoever holds no way stays as near to its place there as it can. --out writes somewhere else.
import { readFileSync, writeFileSync } from 'node:fs';
import { mapsForGame, selectTrial } from '../../src/areas/adventure/logic/config/reviewScope';
import { hashSeed, mulberry32 } from '../../src/core/rng';
import { contentJson } from '../content/format';
import type { AreaMap, MapGroup } from '../../src/areas/adventure/logic/config/content';

const FILE = 'content/adventure/maps.json';
const arg = (name: string) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8')) as { maps: AreaMap[] };
const only = arg('--only')?.split(',');
const source = read(arg('--from') ?? FILE);
const earlier = arg('--near') ? read(arg('--near')!) : undefined;
const file = only ? read(FILE) : source;
if (only) file.maps = file.maps.map((m) => (only.includes(m.id) ? source.maps.find((s) => s.id === m.id)! : m));

selectTrial('map_forest_edge');
const rules = await import('../../src/areas/adventure/logic/maps');
const touch = await import('../../src/areas/adventure/logic/touch');
const { AB } = await import('../../src/areas/adventure/logic/config/content');
const { viewOf, cheb } = await import('./placeFoesView');
const { clearChests, guardTarget } = await import('./placeFoesGuards');
const { fill, tune, faces, targetCount, visible } = await import('./placeFoesFill');
type Ctx = import('./placeFoesGuards').Ctx;
type Target = import('./placeFoesGuards').Target;

const notes: string[] = [];
const moved: string[] = [];
const rows: string[] = [];
for (const map of file.maps) {
  const before = map.groups.filter(visible).length;
  if (!map.groups.some((g) => g.guard)) {
    const old = new Set(map.groups.map((g) => g.id));
    const pools = map.groups.filter((g) => g.kind === 'normal').map((g) => g.pool);
    const prefix = map.groups[0]!.id.replace(/_[a-z0-9]+$/, '');
    let added = 0;
    // A light one: a single creature a row and no corruption of its own (the class's lowest), so an area looks fuller, not harder.
    const nextPool = (n: number) => pools[(added + n) % pools.length]!.map((row) => ({ ...row, enemies: row.enemies.slice(0, 1) }));
    const newGroup = (): MapGroup => {
      const pool = nextPool(0);
      added += 1;
      const g = { id: `${prefix}_w${added}`, x: 0, y: 0, kind: 'normal' as const, pool };
      map.groups.push(g);
      return g;
    };
    const hints = new Map((earlier?.maps.find((m) => m.id === map.id)?.groups ?? []).map((g) => [g.id, { x: g.x, y: g.y }]));
    const ctx: Ctx = { rules, raw: map, all: file.maps, view: viewOf(rules, map, file.maps), guards: [], pinned: map.id === 'map_forest_deep', old, plain: AB.explore.touch, moved, notes, hints, newGroup, nextPool };
    const chest = (kind: 'gold' | 'silver' | 'hidden'): Target[] => map.chests.filter((c) => c.type === kind).map((c) => ({ id: c.id, kind, chest: c }));
    for (const e of map.exits.filter((x) => x.lock === 'guardian')) guardTarget(ctx, { id: e.id, kind: 'exit' });
    for (const t of [...chest('gold'), ...chest('silver')]) guardTarget(ctx, t);
    for (const t of chest('hidden')) {
      const c = t.chest!;
      const shut = ctx.view.modes.every((m) => {
        const reach = rules.reachableTiles(m, m.spawn);
        return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => reach.has((c.y + dy!) * m.cols + c.x + dx!));
      });
      if (shut && !map.covers.some((k) => cheb(c, k) === 0)) guardTarget(ctx, t);
    }
    clearChests(ctx);
    const seed = mulberry32(hashSeed('placeFoes', map.id));
    fill(ctx, () => seed.next());
    ctx.view = viewOf(rules, map, file.maps);
    tune(ctx, touch);
    faces(ctx);
    // The released world knows only its own areas' arrivals.
    selectTrial('');
    const released = mapsForGame({ maps: file.maps }).maps;
    selectTrial('map_forest_edge');
    for (const m of ctx.view.modes) for (const i of rules.mapIssues(m, m === map ? file.maps : released)) notes.push(`${map.id}: ${i.text}`);
    const guards = map.groups.filter((g) => g.guard).length;
    rows.push(`| ${map.id} | ${before} -> ${map.groups.filter(visible).length} (${targetCount(ctx)}) | ${guards} | ${map.groups.filter((g) => g.when === 'night' && g.kind === 'normal').length} |`);
  }
}
writeFileSync(arg('--out') ?? FILE, contentJson(file));
console.log(['| map | visible before -> after (target) | guards | night |', ...rows].join('\n'));
console.log(`moved chests (${moved.length}):\n${moved.join('\n')}`);
console.log(`notes (${notes.length}):\n${[...new Set(notes)].join('\n')}`);
