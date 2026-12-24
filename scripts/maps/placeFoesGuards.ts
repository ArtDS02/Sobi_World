// Who holds which way (decision 103): for each thing to be held, the smallest cut near it, shared out among the guards by what each
// rank can hold. Every way to hold it is tried, at the chest's place and in the nooks a short walk away, and the cheapest is kept: no
// picture over another or over a chest (foeBoxes.ts), as few creatures a way as the ranks allow, the chest as near its place as can be.
import { isGuardian } from '../../src/areas/adventure/logic/foes';
import type { AreaMap, MapGroup } from '../../src/areas/adventure/logic/config/content';
import { beyond, foePic, minded, thingPics, type Foe } from './foeBoxes';
import { around, clusters, flood, minCut, split, xy } from './placeFoesGrid';
import { at, cheb, centred, dist, goals, keepsWays, framed, overEdge, roomy, viewOf, watch, type Spot, type View } from './placeFoesView';

type Rules = typeof import('../../src/areas/adventure/logic/maps');

export const CAP: Record<MapGroup['kind'], number> = { normal: 3, elite: 4, mutant: 5, subboss: 6, boss: 9, special: 0 };
/** The widest way held at a chest's new place, and the widest the flow looks for at all. */
const WIDE = 10;
const WIDEST = 24;
/** The most groups on one way, how many it should be, and how far a chest may be moved, in steps on foot (it stays in its part of the area). */
const CREW = 3;
const PAIR = 2;
const MOVE = 16;
/** How far from the tiles it holds a guard may stand, towards the party, tiles. */
export const LEAN = 1.5;
/** What a picture over another, and a creature more than PAIR on a way, cost against a step a chest is moved. */
const OVER_COST = 100;
const THIRD_COST = 8;
/** Each tile of a guard's stance on water, rock or cliff. */
const EDGE_COST = 5;
/** A chest that only something fixed hides steps aside, no farther than this. */
const ASIDE = 4;
const APART = 4;
/** How far from its place a boss is moved to hold a way out, and a subboss to hold a chest: farther, it stays home and holds nothing. */
const LEASH = 8;
const LEASH_CHEST = 20;
/** A chest's guards close off the place around it, never a stretch of the area: nothing farther than this is behind them, tiles. */
const NEAR = 12;

export interface Target {
  id: string;
  kind: 'exit' | 'gold' | 'silver' | 'hidden';
  chest?: AreaMap['chests'][number];
}

export interface Ctx {
  rules: Rules;
  raw: AreaMap;
  all: readonly AreaMap[];
  view: View;
  /** Groups that already stand guard, in the order they were set. */
  guards: MapGroup[];
  /** Areas whose other creatures keep their place (Deep Forest). */
  pinned: boolean;
  /** The ids the area had before. */
  old: ReadonlySet<string>;
  /** The plain touch radius, px. */
  plain: number;
  moved: string[];
  notes: string[];
  /** Where the groups stood in an earlier placing, to stay as near to it as the rules let them. */
  hints: ReadonlyMap<string, Spot>;
  newGroup: () => MapGroup;
  /** What the n-th group made from now on will look like. */
  nextPool: (n: number) => MapGroup['pool'];
}

export const heldBy = (v: View, g: MapGroup) => g.guard!.cells.map(([x, y]) => at(v, { x, y }));
export const held = (ctx: Ctx) => new Set(ctx.guards.flatMap((g) => heldBy(ctx.view, g)));

/** What must stay walkable to: the portal, every way out, the guardian and every arrival, but not the way the target itself locks. */
function ways(v: View, target: Target): number[][] {
  const map = v.map;
  const exit = map.exits.find((e) => e.id === target.id);
  const behind = (a: Spot & { from?: string }) => !!exit && a.from === exit.to && cheb(a, exit) <= 6;
  return [
    ...v.arrivals.filter((a) => !behind(a)).map((a) => [at(v, a)]),
    goals(v, { ...map.portal, w: 2, h: 2 }),
    ...map.exits.filter((e) => e.id !== target.id).map((e) => goals(v, e, true)),
    // No chest's guards between the party and the guardian: the main road asks for that one fight only (decision 103).
    ...(target.chest ? map.groups.filter(isGuardian).map((g) => meet(v, g)) : []),
  ];
}

/** The tiles a creature is met from: beside it, or beside the tiles it holds. */
const meet = (v: View, g: MapGroup) => (g.guard?.cells.map(([x, y]) => ({ x, y })) ?? [{ x: g.x, y: g.y }]).flatMap((p) => around(v, at(v, p), true));

/** May a guardian stand on the tile: no element gate shuts it off, no cover hides it (decision 045). */
export const plainSight = (v: View, i: number) => v.shut(i) && !v.map.covers.some((c) => cheb(xy(v, i), c) === 0);

interface Cut {
  cells: number[];
  /** Groups of older cuts that already close part of it. */
  shared: MapGroup[];
}

/** The cut of one target as things stand, or null when none within `limit` leaves the other ways open. */
function cutFor(ctx: Ctx, target: Target, limit: number, gap = 1, avoid: readonly Spot[] = []): Cut | null {
  const v = ctx.view;
  const map = v.map;
  const thing = target.chest ?? map.exits.find((e) => e.id === target.id)!;
  const things = ctx.rules.thingsOf(map);
  const taken = held(ctx);
  const keep = ways(v, target);
  const sinks = new Set(keep.flat());
  if (target.chest) for (let i = 0; i < v.cols * v.rows; i += 1) if (v.free(i) && dist(xy(v, i), thing) > NEAR) sinks.add(i);
  const still = ctx.pinned ? map.groups.filter((g) => !g.guard && g.kind === 'normal' && !g.when) : [];
  const from = goals(v, thing, target.kind === 'exit');
  const start = from.filter((i) => v.free(i) && !taken.has(i));
  if (!start.length && !from.some((i) => taken.has(i))) return null;
  // Apart from the other guards if it can; only on ground both worlds share where a released area's way is walled off.
  for (const [spaced, common] of [[true, false], [false, false], [true, true], [false, true]] as const) {
    const fixed = (i: number) => {
      const p = xy(v, i);
      return (
        things.some((t) => cheb(p, t) <= (t.id === target.id ? gap : 1)) ||
        v.arrivals.some((a) => dist(p, a) < APART) ||
        avoid.some((a) => dist(p, a) < 3) ||
        (common && !(v.ground(i) && v.shut(i))) ||
        still.some((g) => dist(p, g) < 1) ||
        (spaced && ctx.guards.some((g) => dist(p, g) < APART))
      );
    };
    const cells = minCut(v, (i) => v.free(i) && !taken.has(i), start, sinks, fixed, limit);
    if (!cells || (target.kind === 'exit' && cells.length > 0 && !cells.some((i) => v.ground(i) && v.shut(i)))) continue;
    if (!keepsWays(ctx.rules, v, taken, cells, keep)) continue;
    const inside = flood(v, start, (i) => v.free(i) && !taken.has(i) && !cells.includes(i));
    const edge = new Set([...from, ...[...inside, ...cells].flatMap((i) => around(v, i))]);
    return { cells, shared: ctx.guards.filter((g) => heldBy(v, g).some((i) => edge.has(i))) };
  }
  return null;
}

/** A free creature of a rank, the nearest to `p`; the guardian never where a cover hides all of `run` or a gate shuts it off. */
function pick(ctx: Ctx, kind: MapGroup['kind'], p: Spot, run: readonly number[], used: ReadonlySet<MapGroup>): MapGroup | undefined {
  const v = ctx.view;
  if ((kind === 'elite' || kind === 'boss') && !run.some((i) => plainSight(v, i))) return undefined;
  return ctx.raw.groups
    .filter((g) => g.kind === kind && !g.guard && !used.has(g) && !(g.kind === 'subboss' && dist(g, p) > LEASH_CHEST) && !g.when && !g.sleep && !g.disguise)
    .sort((a, b) => dist(a, p) - dist(b, p))[0];
}

const RANKS: Record<Target['kind'], MapGroup['kind'][]> = { exit: ['elite', 'boss'], gold: ['subboss', 'mutant'], silver: ['mutant', 'elite'], hidden: ['mutant'] };

interface Post {
  /** The creature, or null for one made for it. */
  g: MapGroup | null;
  look: Foe;
  kind: MapGroup['kind'];
  cells: number[];
  spot: Spot;
}

interface Plan {
  posts: Post[];
  cost: number;
}

/** Who holds a run of tiles: the free creatures of `ranks` one after the other, then normal ones, no more than it takes. */
function crewOf(ctx: Ctx, run: number[], ranks: MapGroup['kind'][], used: Set<MapGroup>): Post[] {
  const mid = xy(ctx.view, run[Math.floor(run.length / 2)]!);
  const crew: { g: MapGroup | null; kind: MapGroup['kind'] }[] = [];
  let room = 0;
  while (room < run.length) {
    let g: MapGroup | undefined;
    while (!g && ranks.length) g = pick(ctx, ranks.shift()!, mid, run, used);
    g ??= pick(ctx, 'normal', mid, run, used);
    if (g) used.add(g);
    crew.push({ g: g ?? null, kind: g?.kind ?? 'normal' });
    room += CAP[g?.kind ?? 'normal'];
  }
  const sizes = crew.map((c) => Math.floor((run.length * CAP[c.kind]) / room));
  for (let k = 0; sizes.reduce((a, b) => a + b, 0) < run.length; k = (k + 1) % crew.length) if (sizes[k]! < CAP[crew[k]!.kind]) sizes[k]! += 1;
  return split(ctx.view, run, sizes).map((cells, k) => ({ ...crew[k]!, look: crew[k]!.g ?? { kind: 'normal', pool: [] }, cells, spot: xy(ctx.view, cells[0]!) }));
}

/** Finds each of a crew its place, on its tiles or a little towards the party; returns how much the pictures lie over each other. */
function stand(ctx: Ctx, posts: Post[], target: Target): number {
  const v = ctx.view;
  const taken = new Set([...held(ctx), ...posts.flatMap((p) => p.cells)]);
  const side = flood(v, [at(v, v.map.spawn)], (i) => v.free(i) && !taken.has(i));
  const things = thingPics(v.map);
  // The others that stand already: the guards of other ways, and creatures that keep their place.
  const others = [...ctx.guards, ...v.map.groups.filter((g) => !g.guard && ctx.old.has(g.id) && (ctx.pinned || g.kind === 'boss'))].filter((o) => !posts.some((q) => q.g === o));
  const facing = (o: MapGroup) => (o.guard ? watch(v, side, heldBy(v, o), o) : centred(v.map, o));
  const pics = others.map((o) => foePic(o, o, facing(o)));
  const pic = (q: Post, p: Spot) => foePic(q.look, p, watch(v, side, q.cells, p));
  const clash = (post: Post, p: Spot) => {
    const own = pic(post, p);
    return (
      (framed(v, post.look, p, watch(v, side, post.cells, p)) ? 0 : 1) +
      things.reduce((n, t) => n + beyond(own, t), 0) +
      pics.reduce((n, o) => n + beyond(own, o), 0) +
      others.filter((o) => !o.guard?.of.includes(target.id) && dist(o, p) < APART).length
    );
  };
  const places = posts.map((post) => {
    const own = post.cells.map((i) => xy(v, i));
    const mid = { x: own.reduce((n, p) => n + p.x, 0) / own.length, y: own.reduce((n, p) => n + p.y, 0) / own.length };
    const near = new Set(post.cells);
    for (const c of own)
      for (let y = Math.max(0, c.y - 1); y <= Math.min(v.rows - 1, c.y + 1); y += 1)
        for (let x = Math.max(0, c.x - 1); x <= Math.min(v.cols - 1, c.x + 1); x += 1) if (dist(c, { x, y }) <= LEAN && side.has(at(v, { x, y }))) near.add(at(v, { x, y }));
    const guardian = post.kind === 'elite' || post.kind === 'boss';
    return [...near]
      .filter((i) => v.ground(i) && !v.painted(i) && (!guardian || plainSight(v, i)) && !v.arrivals.some((a) => dist(a, xy(v, i)) < APART))
      .map((i) => ({ spot: xy(v, i), cost: clash(post, xy(v, i)) * OVER_COST + overEdge(v, post.look, xy(v, i), watch(v, side, post.cells, xy(v, i))) * EDGE_COST + (roomy(v, post.look, xy(v, i), watch(v, side, post.cells, xy(v, i))) ? 0 : EDGE_COST) + dist(xy(v, i), mid) }))
      .sort((a, b) => a.cost - b.cost || at(v, a.spot) - at(v, b.spot));
  });
  if (places.some((p) => !p.length)) return Infinity;
  const mates = (k: number, p: Spot) => posts.reduce((n, o, j) => n + (j === k ? 0 : beyond(pic(posts[k]!, p), pic(o, o.spot)) * OVER_COST), 0);
  posts.forEach((post, k) => (post.spot = places[k]![0]!.spot));
  const total = () => posts.reduce((n, post, k) => n + places[k]!.find((p) => p.spot === post.spot)!.cost + mates(k, post.spot) / 2, 0);
  // One after the other finds the best place beside the rest; begun from each place of the first, for the rest not to box it in.
  let best = { cost: Infinity, spots: posts.map((p) => p.spot) };
  for (const first of places[0]!.slice(0, 12)) {
    posts[0]!.spot = first.spot;
    for (let pass = 0; pass < 3; pass += 1)
      posts.forEach((post, k) => {
        if (k === 0 && pass === 0) return;
        post.spot = places[k]!.reduce((a, b) => (b.cost + mates(k, b.spot) < a.cost + mates(k, a.spot) ? b : a)).spot;
      });
    const cost = total();
    if (cost < best.cost - 1e-9) best = { cost, spots: posts.map((p) => p.spot) };
  }
  posts.forEach((post, k) => (post.spot = best.spots[k]!));
  return best.cost;
}

/** The cheapest crew for a cut: the ranks the target asks for, or whatever is big enough to need fewer. */
function planFor(ctx: Ctx, target: Target, cut: Cut): Plan | null {
  let best: Plan | null = null;
  const all: MapGroup['kind'][] = ['subboss', 'mutant', 'elite'];
  for (const ranks of target.chest ? [RANKS[target.kind], all, ['mutant', 'elite'], ['elite'], []] : [RANKS.exit]) {
    const left = [...ranks] as MapGroup['kind'][];
    const used = new Set<MapGroup>();
    const runs = clusters(ctx.view, cut.cells).map((run) => crewOf(ctx, run, left, used));
    if (target.chest && runs.some((r) => r.length > CREW)) continue;
    const posts = runs.flat();
    posts.filter((p) => !p.g).forEach((p, k) => (p.look = { kind: 'normal', pool: ctx.nextPool(k) }));
    // Rather the ranks the target asks for (a gold chest its subboss), when it costs nothing else.
    const cost = stand(ctx, posts, target) + runs.reduce((n, r) => n + Math.max(0, r.length - PAIR) * THIRD_COST, 0) + posts.length + (ranks === RANKS[target.kind] ? 0 : 2);
    if (cost < (best?.cost ?? Infinity)) best = { posts, cost };
  }
  return best;
}

/** Sets a plan's guards on their tiles. */
function post(ctx: Ctx, target: Target, plan: Plan) {
  const v = ctx.view;
  for (const p of plan.posts) {
    const g = p.g ?? ctx.newGroup();
    g.x = p.spot.x;
    g.y = p.spot.y;
    delete g.reach;
    g.guard = { cells: p.cells.map((i) => [xy(v, i).x, xy(v, i).y] as [number, number]), of: [target.id] };
    ctx.guards.push(g);
  }
}

/** Is there room for a chest at `p`: open ground off things and arrivals, and no tile cut off by standing it there.
 * A chest in the niche of an element gate may stay as close to it, and as boxed in, as it was at `home`. */
function nook(ctx: Ctx, chest: AreaMap['chests'][number], p: Spot, home: Spot): boolean {
  const v = ctx.view;
  const i = at(v, p);
  if (p.x < 1 || p.y < 1 || p.x >= v.cols - 1 || p.y >= v.rows - 1 || !v.ground(i) || v.painted(i)) return false;
  if (ctx.rules.thingsOf(v.map).some((t) => t.id !== chest.id && cheb(p, t) <= 1 && !(v.map.gates.some((g) => g.id === t.id) && cheb(home, t) <= 1))) return false;
  if (v.arrivals.some((a) => dist(p, a) < APART) || ctx.raw.groups.some((g) => (g.guard || ctx.pinned) && dist(g, p) < 1.5)) return false;
  if (v.map.props.some((q) => cheb(p, q) <= 1) || held(ctx).has(i)) return false;
  // Never on a bridge or a flight of steps.
  if ('=s'.includes(v.map.terrain[p.y]![p.x]!)) return false;
  // Never in a doorway: what is walkable around the tile stays one piece.
  const ring = around(v, i, true).filter((j) => v.free(j));
  if (flood(v, ring.slice(0, 1), (j) => ring.includes(j)).size !== ring.length) return false;
  return ring.length >= Math.min(3, around(v, at(v, home), true).filter((j) => v.free(j)).length);
}

/** Steps on foot from a tile (a chest's own), on its side of every element gate. */
function steps(ctx: Ctx, from: number, taken: ReadonlySet<number> = new Set()): Map<number, number> {
  const v = ctx.view;
  const open = around(v, from).some((j) => v.shut(j));
  const out = new Map([[from, 0]]);
  for (const [i, n] of out) for (const j of around(v, i)) if (v.free(j) && !taken.has(j) && v.shut(j) === open && !out.has(j)) out.set(j, n + 1);
  return out;
}

interface Choice {
  cut: Cut;
  plan: Plan;
  cost: number;
  spot?: Spot;
}

/** How badly a chest and what stands already (fixed things, the guards so far) hide each other. */
function crowded(ctx: Ctx, chest: AreaMap['chests'][number]): number {
  const v = ctx.view;
  const all = thingPics(v.map);
  const own = all.find((t) => t.id === chest.id);
  if (!own) return 0;
  const taken = held(ctx);
  const side = flood(v, [at(v, v.map.spawn)], (i) => v.free(i) && !taken.has(i));
  return (
    all.reduce((n, t) => n + (t !== own && minded(own, t) ? beyond(own, t) : 0), 0) +
    ctx.guards.reduce((n, g) => n + beyond(own, foePic(g, g, watch(v, side, heldBy(v, g), g))), 0)
  );
}

/** A chest nobody guards that something fixed hides, or that hides it, steps aside: the nearest clear nook on its side of gates and guards. */
export function clearChests(ctx: Ctx) {
  for (const chest of ctx.raw.chests.filter((c) => !ctx.guards.some((g) => g.guard!.of.includes(c.id)))) {
    let most = crowded(ctx, chest);
    if (!most) continue;
    const v = ctx.view;
    const home = { x: chest.x, y: chest.y };
    let best: Spot | undefined;
    const taken = held(ctx);
    for (const [i, n] of [...steps(ctx, at(v, home), taken)].sort((a, b) => a[1] - b[1] || a[0] - b[0])) {
      if (!n || n > ASIDE || !most || !nook(ctx, chest, xy(v, i), home)) continue;
      Object.assign(chest, xy(v, i));
      const now = crowded(ctx, chest);
      if (now < most) [most, best] = [now, xy(v, i)];
      Object.assign(chest, home);
    }
    if (most) ctx.notes.push(`${ctx.raw.id}: ${chest.id} still crowded`);
    if (!best) continue;
    Object.assign(chest, best);
    ctx.view = viewOf(ctx.rules, ctx.raw, ctx.all);
    ctx.moved.push(`${ctx.raw.id} ${chest.id} ${home.x},${home.y} -> ${best.x},${best.y} (aside)`);
  }
}

/** The cheapest way to hold a target as things stand, no wider than `limit`. */
function choose(ctx: Ctx, target: Target, limit: number): Choice | null {
  const v = ctx.view;
  let best: Choice | null = null;
  const under = target.chest ? crowded(ctx, target.chest) * OVER_COST : 0;
  const seen = new Set<string>();
  // A chest is ringed closer or wider. An exit stays where it is: another place on its way, while the last one crowds the pictures.
  const avoid: Spot[] = [];
  for (const gap of [1, 2, 3, 4]) {
    if (!target.chest && best && best.cost < OVER_COST) break;
    const cut = target.chest ? cutFor(ctx, target, limit, gap) : cutFor(ctx, target, limit, 1, avoid);
    if (!cut || (target.chest && gap > 3)) break;
    if (!target.chest) avoid.push(...cut.cells.map((i) => xy(v, i)));
    if (seen.has(cut.cells.join())) continue;
    seen.add(cut.cells.join());
    const plan = cut.cells.length ? planFor(ctx, target, cut) : { posts: [], cost: 0 };
    if (plan && plan.cost + under < (best?.cost ?? Infinity)) best = { cut, plan, cost: plan.cost + under };
  }
  return best;
}

/** The cheapest choice for a chest moved to a nook on foot; each step from its place counts. `than` = what its own place costs. */
function relocate(ctx: Ctx, target: Target, than: number): Choice | null {
  const chest = target.chest!;
  const home = { x: chest.x, y: chest.y };
  const v = ctx.view;
  const walk = steps(ctx, at(v, home));
  // What fixed things alone ask for is a step aside; a longer walk is for guards that find no room.
  const far = than - crowded(ctx, chest) * OVER_COST < THIRD_COST ? ASIDE : MOVE;
  const spots = [...walk].filter(([i, n]) => n > 0 && n <= far && nook(ctx, chest, xy(v, i), home)).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  let best: Choice | null = null;
  let most = than;
  for (const [now, n] of spots) {
    if (n >= most) break;
    const p = xy(v, now);
    Object.assign(chest, p);
    // Only the chest's own tiles change: no need to judge the whole area again for a try.
    const was = at(v, home);
    ctx.view = { ...v, free: (i) => i !== now && (i === was || v.free(i)) };
    const choice = choose(ctx, target, WIDE);
    if (choice?.cut.cells.length && choice.cost + n < most) {
      best = { ...choice, spot: p };
      most = choice.cost + n;
    }
    Object.assign(chest, home);
  }
  ctx.view = v;
  if (!best) return null;
  Object.assign(chest, best.spot);
  ctx.view = viewOf(ctx.rules, ctx.raw, ctx.all);
  ctx.moved.push(`${ctx.raw.id} ${chest.id} ${home.x},${home.y} -> ${best.spot!.x},${best.spot!.y} (${walk.get(at(v, best.spot!))} steps)`);
  return best;
}

export function guardTarget(ctx: Ctx, target: Target) {
  let choice = choose(ctx, target, WIDEST);
  // Moving the chest is the last resort: only where pictures would lie over each other, or a way would take a third creature.
  if (target.chest && (!choice || choice.cost >= THIRD_COST)) choice = relocate(ctx, target, choice?.cost ?? Infinity) ?? choice;
  if (!choice) {
    ctx.notes.push(`${ctx.raw.id}: no way to hold ${target.id}`);
    return;
  }
  // The lock of the way out waits for the boss anyway: rather the boss in its hall than the way held.
  const strayed = choice.plan.posts.find((p) => p.g?.kind === 'boss' && dist(p.g, p.spot) > LEASH);
  if (strayed) {
    ctx.notes.push(`${ctx.raw.id}: ${strayed.g!.id} stays home, ${target.id} is not held`);
    return;
  }
  if (choice.cut.cells.length) post(ctx, target, choice.plan);
  for (const g of choice.cut.shared) if (!g.guard!.of.includes(target.id)) g.guard!.of.push(target.id);
}
