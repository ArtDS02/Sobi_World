// The creatures that hold no way (decision 103): kept where they stand when the spot is good, else spread far from each other; made
// up to the number the area should show (the surplus of plain ones comes out at night); and which way everything looks.
import { ENEMIES, type MapGroup } from '../../src/areas/adventure/logic/config/content';
import { beyond, foePic, thingPics } from './foeBoxes';
import { around, flood, xy } from './placeFoesGrid';
import { held, type Ctx } from './placeFoesGuards';
import { at, centred, cheb, dist, framed, goals, overEdge, roomy, watch, type Spot } from './placeFoesView';

type Touch = typeof import('../../src/areas/adventure/logic/touch');

const APART = 4;
const BIG: MapGroup['kind'][] = ['subboss', 'boss', 'special'];
const ORDER: MapGroup['kind'][] = ['boss', 'elite', 'subboss', 'special', 'mutant', 'normal'];
export const visible = (g: MapGroup) => !g.when && !g.disguise;

export function targetCount(ctx: Ctx): number {
  const wants = ctx.view.modes.map((m) => {
    const walk = ctx.rules.reachableTiles(m, m.spawn, new Set(m.gates.map((g) => g.id))).size;
    return Math.min(22, Math.max(10, Math.round(6 + walk * 0.0095)));
  });
  return Math.round(wants.reduce((a, b) => a + b, 0) / wants.length);
}

/** The ground on the party's side of the guards, every gate open. */
let open: { taken: ReadonlySet<number>; side: Set<number> } | undefined;
function facing(ctx: Ctx, g: MapGroup, taken: ReadonlySet<number>): 'left' | 'right' {
  const v = ctx.view;
  if (open?.taken !== taken) open = { taken, side: flood(v, [at(v, v.map.spawn)], (i) => v.free(i) && !taken.has(i)) };
  return watch(v, open.side, (g.guard?.cells ?? []).map(([x, y]) => at(v, { x, y })), g);
}

/** Has the creature all its feet on ground at `p`, its picture clear of the map's rim. */
export const stands = (ctx: Ctx, g: MapGroup, p: Spot) => overEdge(ctx.view, g, p, centred(ctx.view.map, p)) === 0 && roomy(ctx.view, g, p, centred(ctx.view.map, p));

/** The ground the party walks with every element gate shut and every guard standing: a guardian that holds nothing waits there. */
let road: { taken: ReadonlySet<number>; side: Set<number> } | undefined;
function roadSide(ctx: Ctx, taken: ReadonlySet<number>): Set<number> {
  const v = ctx.view;
  if (road?.taken !== taken) road = { taken, side: flood(v, [at(v, v.map.spawn)], (i) => v.shut(i) && !taken.has(i)) };
  return road.side;
}

/** May a creature stand at `p`, given the ones already placed. `fresh` = a new place, held to the stricter rules. */
export function good(ctx: Ctx, g: MapGroup, p: Spot, placed: MapGroup[], taken: ReadonlySet<number>, fresh: boolean): boolean {
  const v = ctx.view;
  const i = at(v, p);
  if (!v.ground(i) || v.painted(i) || taken.has(i)) return false;
  if ((g.kind === 'elite' || g.kind === 'boss') && (!roadSide(ctx, taken).has(i) || v.map.covers.some((c) => cheb(p, c) === 0))) return false;
  if (v.arrivals.some((a) => dist(p, a) < APART) || placed.some((o) => o !== g && dist(o, p) < APART)) return false;
  if (!framed(v, g, p, centred(v.map, p))) return false;
  const pic = foePic(g, p, centred(v.map, p));
  if (thingPics(v.map).some((t) => beyond(pic, t)) || placed.some((o) => o !== g && beyond(pic, foePic(o, o, facing(ctx, o, taken))))) return false;
  if (!fresh) return true;
  // A new place is never behind an element gate or under a cover.
  if (!v.shut(i) || v.map.covers.some((c) => cheb(p, c) === 0)) return false;
  const near = around(v, i, true);
  if (near.length < 8 || near.some((j) => !v.free(j))) return false;
  return !ctx.rules.thingsOf(v.map).some((t) => cheb(p, t) <= 1);
}

/** The good spot nearest to where a creature stood, with all its feet on ground if there is one. */
function nearest(ctx: Ctx, g: MapGroup, placed: MapGroup[], taken: ReadonlySet<number>, fresh = true): Spot | undefined {
  const v = ctx.view;
  const spots = Array.from({ length: v.cols * v.rows }, (_, i) => xy(v, i)).sort((a, b) => dist(a, g) - dist(b, g) || at(v, a) - at(v, b));
  const fits = (p: Spot) => good(ctx, g, p, placed, taken, fresh);
  return spots.find((p) => stands(ctx, g, p) && fits(p)) ?? spots.find(fits);
}

/** The free spot farthest from every other creature and way in. */
function farthest(ctx: Ctx, g: MapGroup, placed: MapGroup[], taken: ReadonlySet<number>, rng: () => number): Spot | undefined {
  const v = ctx.view;
  let best: Spot | undefined;
  let score = -1;
  for (let i = 0; i < v.cols * v.rows; i += 1) {
    const p = xy(v, i);
    const tie = rng() * 0.5;
    if (!stands(ctx, g, p) || !good(ctx, g, p, placed, taken, true)) continue;
    const s = Math.min(...placed.map((o) => dist(o, p)), ...v.arrivals.map((a) => dist(a, p) * 1.2), 40) + tie;
    if (s > score) {
      score = s;
      best = p;
    }
  }
  return best;
}

export function fill(ctx: Ctx, rng: () => number) {
  const map = ctx.raw;
  const taken = held(ctx);
  const placed: MapGroup[] = [...ctx.guards];
  const own = map.groups.filter((g) => !g.guard);
  const rank = (g: MapGroup) => ORDER.indexOf(g.kind) * 2 + (g.sleep ? 0 : 1);
  if (ctx.pinned) {
    // They keep their place, but for one on painted water or in front of a thing: that one steps aside, no farther than it must.
    const stay = own.filter((g) => ctx.old.has(g.id));
    placed.push(...stay);
    const things = thingPics(ctx.view.map);
    for (const g of stay.filter((o) => ctx.view.painted(at(ctx.view, o)) || things.some((t) => beyond(foePic(o, o, centred(map, o)), t)))) {
      const p = nearest(ctx, g, placed, taken, false);
      if (p) Object.assign(g, p);
    }
  }
  const settle = (g: MapGroup) => {
    if (placed.includes(g)) return;
    // A boss belongs to its own hall, wherever an earlier placing had it.
    const hint = BIG.includes(g.kind) ? undefined : ctx.hints.get(g.id);
    if (hint) {
      if (hint.x !== g.x || hint.y !== g.y) delete g.reach;
      Object.assign(g, { x: hint.x, y: hint.y });
    }
    const known = !!hint || ctx.old.has(g.id);
    if (!known || !stands(ctx, g, g) || !good(ctx, g, g, placed, taken, false)) {
      const near = !!hint || (known && (g.kind !== 'normal' || !stands(ctx, g, g)));
      const p = (near && nearest(ctx, g, placed, taken)) || farthest(ctx, g, placed, taken, rng);
      if (!p) {
        ctx.notes.push(`${map.id}: no room for ${g.id}`);
        return;
      }
      g.x = p.x;
      g.y = p.y;
      delete g.reach;
    }
    placed.push(g);
  };
  for (const g of [...own].sort((a, b) => rank(a) - rank(b))) settle(g);
  const want = targetCount(ctx);
  while (map.groups.filter(visible).length < want) settle(ctx.newGroup());
  // The surplus: the most crowded plain creatures come out at night only.
  while (map.groups.filter(visible).length > want) {
    const crowd = (g: MapGroup) => Math.min(...map.groups.filter((o) => o !== g && visible(o)).map((o) => dist(o, g)));
    const spare = map.groups.filter((g) => visible(g) && g.kind === 'normal' && !g.guard && !g.sleep).sort((a, b) => crowd(a) - crowd(b) || a.id.localeCompare(b.id))[0];
    if (!spare) break;
    spare.when = 'night';
  }
}

/** The things and creatures that cannot be walked up to when `inside` is off the ground too, with every guard standing. */
function cutOff(ctx: Ctx, g: MapGroup, taken: ReadonlySet<number>, inside: (p: Spot) => boolean): string[] {
  const v = ctx.view;
  return v.modes.flatMap((m) => {
    const blocked = ctx.rules.blockedTiles(m, new Set(m.gates.map((x) => x.id)));
    const seen = flood(v, [at(v, m.spawn)], (i) => !blocked[i] && !taken.has(i) && !inside(xy(v, i)));
    const beside = (t: Spot & { w: number; h: number }) => goals(v, t, true).some((i) => seen.has(i));
    return [...ctx.rules.thingsOf(m).filter((t) => !beside(t)).map((t) => t.id), ...m.groups.filter((o) => o.id !== g.id && !seen.has(at(v, o))).map((o) => o.id)];
  });
}

/** A big creature's touch takes no way in and nothing from the player (decision 090): narrowed with `reach` where it would. */
export function tune(ctx: Ctx, touch: Touch) {
  const map = ctx.view.map;
  for (const g of ctx.raw.groups.filter((o) => BIG.includes(o.kind) && !o.disguise)) {
    const art = ENEMIES[g.pool[0]!.enemies[0]!]!.art;
    const centre = ctx.rules.groupPosition(map, g);
    // Judged with every guard standing, and with every guard beaten.
    const states = [held(ctx), new Set<number>()].map((taken) => ({ taken, plain: cutOff(ctx, g, taken, (p) => dist(ctx.rules.tileCenter(map, p.x, p.y), centre) < ctx.plain) }));
    const fine = () => {
      const oval = touch.groupReach(map, g, art);
      const hit = (p: Spot) => touch.inReach(centre, oval, ctx.rules.tileCenter(map, p.x, p.y), false);
      return !ctx.view.arrivals.some(hit) && states.every(({ taken, plain }) => cutOff(ctx, g, taken, hit).every((id) => plain.includes(id)));
    };
    const before = g.reach;
    delete g.reach;
    if (fine()) continue;
    let r = 4;
    for (; r >= 0.85; r -= 0.15) {
      g.reach = Math.round(r * 100) / 100;
      if (fine()) break;
    }
    if (r < 0.85) {
      g.reach = before ?? 0.85;
      ctx.notes.push(`${map.id}: ${g.id} still cuts off something at its narrowest`);
    }
  }
}

/** The way everything looks: a guard towards where the party comes from, the rest into the area; a chest towards its path. */
export function faces(ctx: Ctx) {
  const v = ctx.view;
  const map = ctx.raw;
  const taken = held(ctx);
  const turn = (o: { face?: 'left' | 'right' }, face: 'left' | 'right') => {
    if (face === 'left') o.face = 'left';
    else delete o.face;
  };
  for (const g of map.groups) turn(g, facing(ctx, g, taken));
  // The path: walking back from the chest, the fourth tile towards the spawn.
  const from = new Map([[at(v, map.spawn), at(v, map.spawn)]]);
  for (const i of from.keys()) for (const j of around(v, i)) if (v.free(j) && !from.has(j)) from.set(j, i);
  const order = [...from.keys()];
  for (const c of map.chests) {
    let i = order.find((j) => goals(v, c).includes(j));
    for (let k = 0; k < 4 && i !== undefined; k += 1) i = from.get(i);
    const dx = i === undefined ? 0 : xy(v, i).x - c.x;
    turn(c, dx ? (dx > 0 ? 'right' : 'left') : centred(map, c));
  }
}
