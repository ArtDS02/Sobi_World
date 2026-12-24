// npx tsx scripts/maps/mendFoes.ts --from <maps.json> --move <group,group> [--out <file>]: moves only the groups named, no farther than it
// takes, to where neither they nor what stands around them is hidden (decision 103), and leaves the rest of the file as it is. Judged with
// the outlines of foePictures.py, the standing scenery of the packs included (foeScenery.json); each species a pool may draw counts. A
// creature on guard keeps its tiles and steps about on them. The same input gives the same file. Check the result with foeHidden.ts.
import { readFileSync, writeFileSync } from 'node:fs';
import { selectTrial } from '../../src/areas/adventure/logic/config/reviewScope';
import { contentJson } from '../content/format';
import type { AreaMap, MapGroup } from '../../src/areas/adventure/logic/config/content';
import type { Pic } from './foeBoxes';
import scenery from './foeScenery.json';

const FILE = 'content/adventure/maps.json';
const arg = (name: string) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
const file = JSON.parse(readFileSync(arg('--from') ?? FILE, 'utf8')) as { maps: AreaMap[] };
const moving = arg('--move')!.split(',');
/** What may stay hidden of a picture before it counts, and what each tile of the way costs against it. */
const FINE = 0.05;
const STEP = 0.004;

selectTrial('map_forest_edge');
const rules = await import('../../src/areas/adventure/logic/maps');
const touch = await import('../../src/areas/adventure/logic/touch');
const { AB } = await import('../../src/areas/adventure/logic/config/content');
const { buried, foePic, hidden, leaders, outline, outside, thingPics } = await import('./foeBoxes');
const { viewOf, at, centred, cheb, dist, overEdge, roomy, watch } = await import('./placeFoesView');
const { flood, xy } = await import('./placeFoesGrid');
const { held, heldBy, LEAN, plainSight } = await import('./placeFoesGuards');
const { faces, good, stands, tune } = await import('./placeFoesFill');
type Ctx = import('./placeFoesGuards').Ctx;
type Spot = import('./placeFoesView').Spot;

const outlines = (scenery.masks as [number, number, number, string][]).map((m, id) => outline(m, id + 1e6));
const areas = scenery.areas as unknown as Record<string, [n: number, left: number, top: number, foot: number, cover?: 1][]>;

/** A picture and the line its feet stand on, which decides what is drawn over what. */
interface Standing {
  id: string;
  foot: number;
  pics: Pic[];
  /** Does it matter how much of it is seen. */
  seen: boolean;
  /** The cover of a hidden place: it hides only who stands beside the place. */
  cover?: boolean;
}

function mend(ctx: Ctx, ids: string[]) {
  const v = ctx.view;
  const map = ctx.raw;
  const taken = held(ctx);
  const side = flood(v, [at(v, map.spawn)], (i) => v.free(i) && !taken.has(i));
  const faceAt = (g: MapGroup, p: Spot) => (g.guard ? watch(v, side, heldBy(v, g), p) : centred(map, p));
  const foe = (g: MapGroup, p: Spot): Standing => {
    const pics = leaders(g).map((l) => foePic(l, p, faceAt(g, p)));
    return { id: g.id, foot: pics[0]!.y, pics, seen: !g.disguise };
  };
  const fixed: Standing[] = [
    ...thingPics(map).map((t) => ({ id: t.id, foot: t.y, pics: [t], seen: true })),
    ...(areas[map.id] ?? []).map(([n, left, top, foot, cover], i) => ({ id: `scenery${i}`, foot, pics: [{ mask: outlines[n]!, x: left, y: top }], seen: false, cover: !!cover })),
  ];
  const apart = (p: Pic, q: Pic) => {
    const [dx, dy] = [q.x - q.mask.left - (p.x - p.mask.left), q.y - q.mask.up - (p.y - p.mask.up)];
    return dx >= p.mask.w || -dx >= q.mask.w || dy >= p.mask.h || -dy >= q.mask.h;
  };
  const near = (a: Standing, b: Standing) => a.pics.some((p) => b.pics.some((q) => !apart(p, q)));
  /** What the group hides at `p` and what is hidden of it. */
  const cost = (g: MapGroup, p: Spot) => {
    const own = foe(g, p);
    const others = [...fixed, ...map.groups.filter((o) => o !== g).map((o) => foe(o, o))].filter((o) => near(own, o));
    const inside = map.covers.some((c) => cheb(p, c) === 0);
    const over = others.filter((o) => (o.foot > own.foot || (o.foot === own.foot && o.seen)) && !(inside && o.cover)).flatMap((o) => o.pics);
    let n = Math.max(0, Math.max(...own.pics.map((q) => buried(q, over))) - FINE);
    for (const o of others.filter((q) => q.seen && q.foot <= own.foot)) n += Math.max(0, Math.max(...o.pics.flatMap((q) => own.pics.map((k) => hidden(q, k)))) - FINE);
    return n;
  };
  const places = (g: MapGroup): Spot[] => {
    const all = Array.from({ length: v.cols * v.rows }, (_, i) => xy(v, i));
    if (!g.guard) return all.filter((p) => stands(ctx, g, p) && good(ctx, g, p, map.groups, taken, true));
    const cells = heldBy(v, g).map((i) => xy(v, i));
    const guardian = g.kind === 'elite' || g.kind === 'boss';
    const edge = overEdge(v, g, g, faceAt(g, g));
    return all.filter((p) => {
      const i = at(v, p);
      if (!cells.some((c) => dist(c, p) <= LEAN) || !v.ground(i) || v.painted(i) || (guardian && !plainSight(v, i))) return false;
      if (!cells.some((c) => c.x === p.x && c.y === p.y) && !side.has(i)) return false;
      if (map.covers.some((c) => cheb(p, c) === 0)) return false;
      if (v.arrivals.some((a) => dist(a, p) < 4) || overEdge(v, g, p, faceAt(g, p)) > edge || outside(map, g, p, faceAt(g, p)) > 0.03) return false;
      if (roomy(v, g, g, faceAt(g, g)) && !roomy(v, g, p, faceAt(g, p))) return false;
      return map.groups.every((o) => o === g || dist(o, p) >= (o.guard?.of.some((t) => g.guard!.of.includes(t)) ? 1.5 : 4));
    });
  };
  const before = new Map(ids.map((id) => [id, { ...map.groups.find((g) => g.id === id)! }]));
  // One after the other, until none finds better: a pair makes room for each other.
  for (let pass = 0; pass < 3; pass += 1)
    for (const id of ids) {
      const g = map.groups.find((o) => o.id === id)!;
      const home = before.get(id)!;
      const now = { x: g.x, y: g.y };
      let best = { p: now, n: cost(g, now) + dist(now, home) * STEP };
      if (best.n < STEP) continue;
      for (const p of places(g).sort((a, b) => dist(a, home) - dist(b, home) || at(v, a) - at(v, b))) {
        if (dist(p, home) * STEP >= best.n) break;
        const n = cost(g, p) + dist(p, home) * STEP;
        if (n < best.n - 1e-9) best = { p, n };
      }
      Object.assign(g, best.p);
    }
  for (const id of ids) {
    const g = map.groups.find((o) => o.id === id)!;
    const was = before.get(id)!;
    console.log(`${map.id} ${id} ${was.x},${was.y} -> ${g.x},${g.y}${g.guard ? ' (guard)' : ''}: ${cost(g, g).toFixed(2)}`);
  }
  tune(ctx, touch);
  faces(ctx);
}

for (const map of file.maps) {
  const ids = moving.filter((id) => map.groups.some((g) => g.id === id));
  if (!ids.length) continue;
  const ctx: Ctx = { rules, raw: map, all: file.maps, view: viewOf(rules, map, file.maps), guards: map.groups.filter((g) => g.guard), pinned: false, old: new Set(map.groups.map((g) => g.id)), plain: AB.explore.touch, moved: [], notes: [], hints: new Map(), newGroup: () => { throw new Error('nothing new here'); }, nextPool: () => [] };
  mend(ctx, ids);
  for (const n of ctx.notes) console.log('note', n);
}
writeFileSync(arg('--out') ?? FILE, contentJson(file));
