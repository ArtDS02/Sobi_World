// Creatures on guard (decision 103, docs/agent-loop/map2d-song-dong/design.md §B1): the rule itself, and where the content puts the
// guards, the other creatures and the way they look, in the released world (18 areas) and the review world (41).
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { AreaMap, MapGroup } from '../../src/areas/adventure/logic/config/content';

/** The halls of the bosses that hold no way out (moved there they stood in a far corner, or lost their head to the map's edge). */
const HOME: Record<string, { x: number; y: number }> = { map_mountain_peak: { x: 41, y: 11 }, map_ruins_sanctum: { x: 35, y: 10 }, map_turtle_crown: { x: 24, y: 14 } };

const CAP: Record<MapGroup['kind'], number> = { normal: 3, elite: 4, mutant: 5, subboss: 6, boss: 9, special: 0 };
interface Spot {
  x: number;
  y: number;
}

async function load(review: boolean) {
  vi.resetModules();
  if (review) (await import('../../src/areas/adventure/logic/config/reviewScope')).selectTrial('map_forest_edge');
  const content = await import('../../src/areas/adventure/logic/config/content');
  return {
    ...content,
    rules: await import('../../src/areas/adventure/logic/maps'),
    guards: await import('../../src/areas/adventure/logic/guards'),
    touch: await import('../../src/areas/adventure/logic/touch'),
  };
}
type World = Awaited<ReturnType<typeof load>>;

const dist = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
const gap = (p: Spot, r: Spot & { w?: number; h?: number }) => Math.max(r.x - p.x, 0, p.x - (r.x + (r.w ?? 1) - 1), r.y - p.y, p.y - (r.y + (r.h ?? 1) - 1));
const four = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;

function kit(w: World, map: AreaMap) {
  const at = (p: Spot) => p.y * map.cols + p.x;
  const spot = (i: number) => ({ x: i % map.cols, y: Math.floor(i / map.cols) });
  const around = (i: number) => four.flatMap(([dx, dy]) => {
    const { x, y } = spot(i);
    return x + dx >= 0 && y + dy >= 0 && x + dx < map.cols && y + dy < map.rows ? [at({ x: x + dx, y: y + dy })] : [];
  });
  const blocked = w.rules.blockedTiles(map, new Set(map.gates.map((g) => g.id)));
  const flood = (from: Spot[], held: ReadonlySet<number>) => {
    const seen = new Set(from.map(at).filter((i) => !blocked[i] && !held.has(i)));
    for (const i of seen) for (const j of around(i)) if (!blocked[j] && !held.has(j)) seen.add(j);
    return seen;
  };
  const beside = (t: Spot & { w?: number; h?: number }, seen: ReadonlySet<number>, inside = false) => {
    for (let y = t.y - 1; y <= t.y + (t.h ?? 1); y += 1)
      for (let x = t.x - 1; x <= t.x + (t.w ?? 1); x += 1) {
        const outX = x < t.x || x >= t.x + (t.w ?? 1);
        const outY = y < t.y || y >= t.y + (t.h ?? 1);
        if ((outX && outY) || (!outX && !outY && !inside) || x < 0 || y < 0 || x >= map.cols || y >= map.rows) continue;
        if (seen.has(at({ x, y }))) return true;
      }
    return false;
  };
  const arrivals: (Spot & { from?: string })[] = w.MAP_LIST.flatMap((o) => o.exits.filter((e) => e.to === map.id).map((e) => ({ x: e.arriveX, y: e.arriveY, from: o.id })));
  const named = (map.spawns ?? []).map((s) => ({ x: s.x, y: s.y, from: arrivals.find((a) => a.x === s.x && a.y === s.y)?.from }));
  const sources: (Spot & { from?: string })[] = [map.spawn, ...named, ...arrivals];
  const guards = map.groups.filter((g) => g.guard);
  const cells = (list: readonly MapGroup[]) => new Set(list.flatMap((g) => g.guard!.cells.map(([x, y]) => at({ x, y }))));
  return { at, spot, around, blocked, flood, beside, sources, guards, cells };
}

/** Is a chest one a guard must hold (#1, #2)? */
function held(w: World, map: AreaMap, c: AreaMap['chests'][number]): boolean {
  if (c.type === 'gold' || c.type === 'silver') return true;
  if (c.type !== 'hidden' || map.covers.some((k) => gap(c, k) === 0)) return false;
  const shut = w.rules.reachableTiles(map, map.spawn);
  return four.some(([dx, dy]) => shut.has((c.y + dy) * map.cols + c.x + dx));
}

type Check = (w: World, map: AreaMap) => string[];

const CHECKS: Record<string, Check> = {
  '#1 #2 gold, silver and open hidden chests are shut in by guards and open once they fall': (w, map) => {
    const k = kit(w, map);
    const closed = k.flood(k.sources, k.cells(k.guards));
    const open = k.flood([map.spawn], new Set());
    return map.chests.filter((c) => held(w, map, c)).flatMap((c) => {
      const out: string[] = [];
      if (k.beside(c, closed)) out.push(`${c.id} is reached past its guards`);
      if (!k.beside(c, open)) out.push(`${c.id} cannot be reached with the guards beaten`);
      return out;
    });
  },
  // A boss may keep to its hall instead: the lock itself waits for it.
  '#3 a guardian gate has the elite or the boss on guard, holding the way, or its boss at home': (w, map) => {
    const k = kit(w, map);
    return map.exits.filter((e) => e.lock === 'guardian').flatMap((e) => {
      const keeper = k.guards.find((g) => (g.kind === 'elite' || g.kind === 'boss') && g.guard!.of.includes(e.id));
      if (!keeper && HOME[map.id] && map.groups.some((g) => g.kind === 'boss' && !g.guard && dist(g, HOME[map.id]!) <= 3)) return [];
      if (!keeper) return [`${e.id} has no keeper`];
      const from = k.sources.filter((a) => !(a.from === e.to && gap(a, e) <= 6));
      return k.beside(e, k.flood(from, k.cells(k.guards)), true) ? [`${e.id} is reached past its keeper`] : [];
    });
  },
  '#4 a guard holds no more than its rank, in one run, standing on it or a step towards the party': (w, map) => {
    const k = kit(w, map);
    const side = k.flood(k.sources, k.cells(k.guards));
    return map.groups.filter((g) => g.guard).flatMap((g) => {
      const list = g.guard!.cells;
      const run = [list[0]!];
      for (const a of run) for (const b of list) if (!run.includes(b) && gap({ x: a[0], y: a[1] }, { x: b[0], y: b[1] }) <= 1) run.push(b);
      const out: string[] = [];
      if (list.length > CAP[g.kind]) out.push(`${g.id} (${g.kind}) holds ${list.length}`);
      if (run.length !== list.length) out.push(`${g.id} holds a broken run`);
      const off = Math.min(...list.map(([x, y]) => dist(g, { x, y })));
      if (off > 1.5 || (off > 0 && !side.has(k.at(g)))) out.push(`${g.id} stands off its tiles`);
      return out;
    });
  },
  '#5 optional fights never bar the road, and no guard sits on a way in or a thing': (w, map) => {
    const k = kit(w, map);
    const optional = k.flood([map.spawn], k.cells(k.guards.filter((g) => g.kind === 'subboss' || g.kind === 'special')));
    const all = k.flood([map.spawn], k.cells(k.guards));
    const things = w.rules.thingsOf(map);
    const out: string[] = [];
    for (const t of [...map.exits, { ...map.portal, w: 2, h: 2, id: map.id }]) {
      if (!k.beside(t, optional, true)) out.push(`${t.id} is barred by an optional fight`);
      if (!('lock' in t && t.lock === 'guardian') && !k.beside(t, all, true)) out.push(`${t.id} is barred`);
    }
    for (const g of k.guards) {
      if (g.when || g.sleep || g.disguise) out.push(`${g.id} may not stand guard`);
      for (const [x, y] of g.guard!.cells) {
        if (things.some((t) => gap({ x, y }, t) === 0)) out.push(`${g.id} holds a thing's tile`);
        if (k.sources.some((a) => dist(a, { x, y }) < 2)) out.push(`${g.id} holds a way in at ${x},${y}`);
      }
    }
    return out;
  },
  '#6 the area shows its number of creatures, spread out, none at a way in': (w, map) => {
    const k = kit(w, map);
    const walk = w.rules.reachableTiles(map, map.spawn, new Set(map.gates.map((g) => g.id))).size;
    const want = Math.min(22, Math.max(10, Math.round(6 + walk * 0.0095)));
    const shown = map.groups.filter((g) => !g.when && !g.disguise).length;
    const out = Math.abs(shown - want) > 2 ? [`shows ${shown}, wants ${want}`] : [];
    map.groups.forEach((a, i) => {
      if (k.sources.some((s) => dist(s, a) < 4)) out.push(`${a.id} stands at a way in`);
      for (const b of map.groups.slice(i + 1)) {
        if (a.guard && b.guard && a.guard.of.some((id) => b.guard!.of.includes(id))) continue;
        if (dist(a, b) < 4) out.push(`${a.id} and ${b.id} crowd each other`);
      }
    });
    return out;
  },
  '#8 the map still passes every check, and a party saved on guarded ground walks out': (w, map) => {
    const k = kit(w, map);
    const out = w.rules.mapIssues(map, w.MAP_LIST).map((i) => i.text);
    const standing = map.groups.map((g) => ({ id: g.id, defeated: false }));
    for (const g of k.guards)
      for (const [x, y] of g.guard!.cells) {
        const closed = new Set(w.guards.guardCells(map, standing, w.rules.tileCenter(map, x, y)).map((c) => k.at(c)));
        const guarded = k.cells(k.guards);
        if (!k.blocked[k.at({ x, y })] && ![...k.flood([{ x, y }], closed)].some((i) => !guarded.has(i))) out.push(`${g.id}: stuck at ${x},${y}`);
      }
    return out;
  },
};

/** #7: who looks where. A guard towards the side the party comes from, the others, and a guard of a way that runs
 * up or down, into the area. */
const facing: Check = (w, map) => {
  const k = kit(w, map);
  const side = k.flood([map.spawn], k.cells(k.guards));
  const centred = (p: Spot) => (p.x + 0.5 <= map.cols / 2 ? 'right' : 'left');
  const out = map.groups.flatMap((g) => {
    const steps = (g.guard?.cells ?? []).flatMap(([x, y]) => k.around(k.at({ x, y })).filter((j) => side.has(j)).map((j) => k.spot(j).x - x));
    const lean = steps.length ? steps.reduce((a, b) => a + b, 0) / steps.length : 0;
    const want = Math.abs(lean) >= 0.5 ? (lean > 0 ? 'right' : 'left') : centred(g);
    return (g.face ?? 'right') === want ? [] : [`${g.id} looks away (${want})`];
  });
  // A chest looks at the path: four steps back from it towards the spawn.
  const from = new Map([[k.at(map.spawn), k.at(map.spawn)]]);
  for (const i of from.keys()) {
    const { x, y } = k.spot(i);
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]] as const) {
      const n = { x: x + dx, y: y + dy };
      if (n.x >= 0 && n.y >= 0 && n.x < map.cols && n.y < map.rows && !k.blocked[k.at(n)] && !from.has(k.at(n))) from.set(k.at(n), i);
    }
  }
  for (const c of map.chests) {
    let i = [...from.keys()].find((j) => k.beside(c, new Set([j])));
    for (let n = 0; n < 4 && i !== undefined; n += 1) i = from.get(i);
    const dx = i === undefined ? 0 : k.spot(i).x - c.x;
    const want = dx ? (dx > 0 ? 'right' : 'left') : centred(c);
    if ((c.face ?? 'right') !== want) out.push(`${c.id} looks away (${want})`);
  }
  return out;
};

const failures = (w: World, check: Check) => w.MAP_LIST.flatMap((map) => check(w, map).map((t) => `${map.id}: ${t}`));

describe.each([
  ['released', false, 18],
  ['review', true, 41],
] as const)('guards and places, %s world', (_name, review, count) => {
  let w: World;
  beforeAll(async () => {
    w = await load(review);
  }, 60_000);

  it(`has its ${count} areas`, () => expect(w.MAP_LIST).toHaveLength(count));
  for (const [name, check] of Object.entries(CHECKS)) it(name, () => expect(failures(w, check)).toEqual([]));
  // The way a picture looks is one value per area, judged on the whole (review) ground it was set on.
  it.runIf(review)('#7 every creature and chest looks the right way', () => expect(failures(w, facing)).toEqual([]));
});

describe('a creature on guard', () => {
  let w: World;
  let map: AreaMap;
  let g: MapGroup;
  beforeAll(async () => {
    w = await load(false);
    map = w.MAPS.map_forest_edge!;
    g = map.groups.find((x) => x.guard)!;
  }, 60_000);
  const standing = (defeated: string[] = []) => map.groups.map((x) => ({ id: x.id, defeated: defeated.includes(x.id) }));
  const tiles = (list: { x: number; y: number }[]) => list.map((c) => `${c.x},${c.y}`);
  const own = () => g.guard!.cells.map(([x, y]) => `${x},${y}`);

  it('holds its tiles while it stands and lets go once beaten; a creature off guard holds nothing', () => {
    const away = w.rules.tileCenter(map, map.spawn.x, map.spawn.y);
    expect(tiles(w.guards.guardCells(map, standing(), away))).toEqual(expect.arrayContaining(own()));
    for (const t of own()) expect(tiles(w.guards.guardCells(map, standing([g.id]), away))).not.toContain(t);
    const others = standing(map.groups.filter((x) => x.guard).map((x) => x.id));
    expect(w.guards.guardCells(map, others, away)).toEqual([]);
    const [x, y] = g.guard!.cells[0]!;
    const shut = w.rules.walkableOf(map, new Set(), w.guards.guardCells(map, standing(), away));
    expect(shut.obstacles.some((o) => x * map.tile >= o.x && x * map.tile < o.x + o.width && y * map.tile === o.y)).toBe(true);
  });

  it('never traps a party already on its ground, feet half on it included', () => {
    const [x, y] = g.guard!.cells[0]!;
    const half = w.AB.explore.feetHalfWidth;
    for (const p of [w.rules.tileCenter(map, x, y), { x: x * map.tile - half + 1, y: (y + 0.5) * map.tile }])
      expect(tiles(w.guards.guardCells(map, standing(), p))).not.toContain(`${x},${y}`);
    const beside = { x: x * map.tile - half, y: (y + 0.5) * map.tile };
    if (!g.guard!.cells.some(([cx, cy]) => cx === x - 1 && cy === y)) expect(tiles(w.guards.guardCells(map, standing(), beside))).toContain(`${x},${y}`);
  });

  it('is touched from every edge of the tiles it holds', () => {
    const t = map.tile;
    for (const [x, y] of g.guard!.cells)
      for (const [dx, dy] of four) {
        const p = { x: (x + 0.5 + dx * 0.9) * t, y: (y + 0.5 + dy * 0.6) * t };
        expect(w.touch.inTouch(map, g, w.ENEMIES[g.pool[0]!.enemies[0]!]!.art, p, false), `${x},${y} ${dx},${dy}`).toBe(true);
      }
  });
});
