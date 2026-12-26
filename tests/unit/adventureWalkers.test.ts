// Feet on the ground of all 41 areas (owner, 1.1: spots that look open must be open, creatures are solid): a walker driven by the game's own
// step (logic/walkStep.ts), in the eight directions of the keys, goes from the way in to everything there is, beating the creatures it can get to.
import { describe, expect, it } from 'vitest';
import { canStand, type CharacterState, type Rect, type Vec, type Walkable } from '../../src/systems/character';
import { startRun, takeExit } from '../../src/areas/adventure/logic/actions/run';
import { AB, ADVENTURE_CONTENT, ENEMIES, MAPS, MAP_LIST, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { atBody, bodyGap, foeBody, standingBodies } from '../../src/areas/adventure/logic/foeBody';
import { exitAt, gridRows, reachFrom, walkableOf } from '../../src/areas/adventure/logic/ground';
import { guardDistance } from '../../src/areas/adventure/logic/guards';
import { distanceToThing, groupPosition, thingsOf, tileCenter } from '../../src/areas/adventure/logic/maps';
import { inTouch } from '../../src/areas/adventure/logic/touch';
import { adventureOf, withAdventure } from '../../src/areas/adventure/logic/save/lens';
import { walkStep } from '../../src/areas/adventure/logic/walkStep';
import { T0, adventureWorld, ctxAt, keys, ok, squad, strong } from './adventureKit';

const STEP = 10;
const FRAME = 1000 / 60;
const FAR = { x: -999, y: -999 };
const artOf = (g: AreaMap['groups'][number]) => ENEMIES[g.pool[0]!.enemies[0]!]!.art;
const foesOf = (map: AreaMap, dead: ReadonlySet<string>) => map.groups.map((g) => ({ id: g.id, defeated: dead.has(g.id), art: artOf(g) }));
const bodies = (map: AreaMap, dead: ReadonlySet<string>, at: Vec = FAR): Rect[] => [...standingBodies(map, foesOf(map, dead), at).values()].flat();
const allGates = (map: AreaMap) => new Set(map.gates.map((g) => g.id));
const spawnOf = (map: AreaMap) => tileCenter(map, map.spawn.x, map.spawn.y);

/** Ways over a lattice of 10 px between spots the feet fit on. */
class Paths {
  private readonly cols: number;
  private readonly rows: number;
  private readonly free: Uint8Array;
  private back = new Int32Array(0);
  private order: number[] = [];

  constructor(private readonly walk: Walkable) {
    this.cols = Math.floor(walk.bounds.width / STEP) + 1;
    this.rows = Math.floor(walk.bounds.height / STEP) + 1;
    this.free = new Uint8Array(this.cols * this.rows).fill(1);
    const shut = (x0: number, y0: number, x1: number, y1: number) => {
      for (let y = Math.max(0, Math.floor(y0 / STEP) + 1); y * STEP < y1 && y < this.rows; y += 1) for (let x = Math.max(0, Math.floor(x0 / STEP) + 1); x * STEP < x1 && x < this.cols; x += 1) this.free[y * this.cols + x] = 0;
    };
    const b = walk.bounds;
    const [w, h] = [walk.halfW + 1, walk.halfH + 1]; // a gap that fits to the pixel is no way for a player
    for (const o of [...walk.obstacles, { x: -99, y: -99, width: 99, height: 9999 }, { x: b.width, y: -99, width: 99, height: 9999 }, { x: -99, y: -99, width: 9999, height: 99 }, { x: -99, y: b.height, width: 9999, height: 99 }])
      shut(o.x - w, o.y - h, o.x + o.width + w, o.y + o.height + h);
  }

  private spot = (i: number): Vec => ({ x: (i % this.cols) * STEP, y: Math.floor(i / this.cols) * STEP });

  /** Floods from `from`. */
  start(from: Vec) {
    this.back = new Int32Array(this.free.length).fill(-2);
    this.order = [];
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) {
      const i = (Math.floor(from.y / STEP) + dy) * this.cols + Math.floor(from.x / STEP) + dx;
      if (!this.free[i] || this.back[i] !== -2 || !canStand({ x: this.spot(i).x, y: from.y }, this.walk)) continue;
      this.back[i] = -1;
      this.order.push(i);
    }
    for (const i of this.order)
      for (const d of [1, -1, this.cols, -this.cols]) {
        const j = i + d;
        if (j < 0 || j >= this.free.length || !this.free[j] || this.back[j] !== -2 || (Math.abs(d) === 1 && Math.floor(j / this.cols) !== Math.floor(i / this.cols))) continue;
        this.back[j] = i;
        this.order.push(j);
      }
  }

  /** The way to the first spot `ok` accepts, nearest first. */
  to(ok: (p: Vec) => boolean): Vec[] | null {
    const end = this.order.find((i) => ok(this.spot(i)));
    if (end === undefined) return null;
    const way: Vec[] = [];
    for (let i = end; i >= 0; i = this.back[i]!) way.push(this.spot(i));
    return way.reverse();
  }
}

/** Follows `way` with the keys; the place it got stuck, or null when it arrived. */
function follow(at: CharacterState, way: readonly Vec[], walk: Walkable): { at: CharacterState; stuck: Vec | null } {
  let i = 0;
  let still = 0;
  while (i < way.length) {
    const goal = way[i]!;
    const dx = goal.x - at.x;
    const dy = goal.y - at.y;
    if (Math.abs(dx) <= 4 && Math.abs(dy) <= 4) {
      i = i === way.length - 1 ? way.length : Math.min(way.length - 1, i + 2);
      continue;
    }
    const next = walkStep(at, { x: Math.abs(dx) > 2 ? Math.sign(dx) : 0, y: Math.abs(dy) > 2 ? Math.sign(dy) : 0 }, FRAME, AB.explore.speed, walk);
    if (!canStand(next, walk)) return { at: next, stuck: next };
    still = Math.hypot(next.x - at.x, next.y - at.y) < 0.5 || Math.hypot(goal.x - next.x, goal.y - next.y) > Math.hypot(dx, dy) - 0.2 ? still + 1 : 0;
    at = next;
    if (still > 40) return { at, stuck: goal };
  }
  return { at, stuck: null };
}

describe('the ground cut to the painting (walk.json)', () => {
  it('every area has its grid, of its own size', () => {
    const { cell, maps } = ADVENTURE_CONTENT.walk;
    for (const map of MAP_LIST) {
      const rows = gridRows(maps[map.id]!.rows);
      expect(rows.length, map.id).toBe((map.rows * map.tile) / cell);
      expect(rows.every((r) => r.length === (map.cols * map.tile) / cell), map.id).toBe(true);
    }
    expect(gridRows(['000201', '', '03'])).toEqual(['110', '110', '000']);
  });

  it('the feet fit on every way in', () => {
    for (const map of MAP_LIST) {
      const arrivals = MAP_LIST.flatMap((m) => m.exits.filter((e) => e.to === map.id && e.arriveX !== undefined).map((e) => ({ x: e.arriveX, y: e.arriveY })));
      for (const p of [map.spawn, ...(map.spawns ?? []), ...arrivals]) expect(canStand(tileCenter(map, p.x, p.y), walkableOf(map)), `${map.id} ${p.x},${p.y}`).toBe(true);
    }
  });

  it('the bridge of Forest Edge is open over its whole width', () => {
    const map = MAPS.map_forest_edge!;
    const reach = reachFrom(spawnOf(map), walkableOf(map));
    for (const [x, y] of [[24, 15], [25, 15], [26, 15], [24, 16], [25, 16], [26, 14]] as const) expect(reach.has(tileCenter(map, x, y)), `${x},${y}`).toBe(true);
  });

  it('a grid is only for the shipped area: a draft under the same id walks on its tiles', () => {
    const map = MAPS.map_forest_edge!;
    expect(walkableOf({ ...map }).obstacles).not.toEqual(walkableOf(map).obstacles);
  });
});

describe('the mouth of a way out', () => {
  it('is as wide as its painted path: beside its tiles, at the edge of the area, the party leaves too', () => {
    const w = ok(startRun(strong(adventureWorld()), { zoneId: 'zone_forest', keys, roster: squad }, ctxAt(T0)));
    const a = adventureOf(w);
    let beside = 0;
    for (const map of MAP_LIST) {
      const reach = reachFrom(spawnOf(map), walkableOf(map, allGates(map)));
      for (const e of map.exits) {
        const spot = reach.nearest({ x: (e.x + e.w / 2) * map.tile, y: (e.y + e.h / 2) * map.tile }, 6 * map.tile, (p) => distanceToThing(map, p, e) > map.tile && exitAt(map, p) === e);
        if (!spot) continue;
        beside += 1;
        const there = { ...a, beaten: map.groups.map((g) => `${map.id}/${g.id}`), openedExits: map.exits.map((x) => `${map.id}/${x.id}`), openedGates: [...allGates(map)], run: { ...a.run!, mapId: map.id, ...spot } };
        const r = takeExit(withAdventure(w, there), { ...spot, exitId: e.id }, ctxAt(T0));
        expect(r.ok || r.error, `${map.id} ${e.id}`).not.toBe('TOO_FAR');
      }
    }
    expect(beside).toBeGreaterThan(0);
  });
});

describe('creatures are solid', () => {
  it('no living creature can be stood on, a beaten one can; right against it the party can always fight', () => {
    for (const map of MAP_LIST) {
      const open = walkableOf(map, allGates(map));
      const solid = walkableOf(map, allGates(map), [], bodies(map, new Set()));
      for (const g of map.groups) {
        const at = groupPosition(map, g);
        expect(canStand(at, solid), `${map.id} ${g.id}`).toBe(false);
        expect(standingBodies(map, foesOf(map, new Set(map.groups.map((x) => x.id))), at).size).toBe(0);
        // Pushed against from any side, it is in touch.
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
          let p: CharacterState = { x: at.x - dx * 170, y: at.y - dy * 170, facing: 'down', moving: false };
          const only: Walkable = { ...open, obstacles: foeBody(map, g, artOf(g)), bounds: { x: -999, y: -999, width: 9999, height: 9999 } };
          for (let i = 0; i < 90 && !inTouch(map, g, artOf(g), p, !!g.sleep); i += 1) p = walkStep(p, { x: dx, y: dy }, FRAME, AB.explore.speed, only);
          expect(inTouch(map, g, artOf(g), p, !!g.sleep), `${map.id} ${g.id} from ${dx},${dy}`).toBe(true);
        }
      }
    }
  });

  it('a creature that comes to stand where the party already is lets it out, then blocks', () => {
    const map = MAPS.map_forest_edge!;
    const g = map.groups[0]!;
    const at = groupPosition(map, g);
    const foe = [{ id: g.id, defeated: false, art: artOf(g) }];
    expect(standingBodies(map, foe, at).size).toBe(0);
    expect(standingBodies(map, foe, { x: at.x + 200, y: at.y }).size).toBe(1);
    expect(bodyGap(map, g, artOf(g), at)).toBe(0);
  });
});

describe('the walker', () => {
  it('slides round a creature pushed at off its middle, and stops dead in front of a wall', () => {
    const wall: Walkable = { bounds: { x: 0, y: 0, width: 800, height: 400 }, obstacles: [{ x: 400, y: 0, width: 40, height: 400 }], halfW: 14, halfH: 7 };
    let p: CharacterState = { x: 100, y: 200, facing: 'right', moving: false };
    for (let i = 0; i < 200; i += 1) p = walkStep(p, { x: 1, y: 0 }, FRAME, AB.explore.speed, wall);
    expect(p.x).toBeCloseTo(386);
    expect(p.y).toBe(200);
    const post: Walkable = { ...wall, obstacles: [{ x: 400, y: 180, width: 40, height: 40 }] };
    p = { x: 100, y: 176, facing: 'right', moving: false };
    for (let i = 0; i < 200; i += 1) p = walkStep(p, { x: 1, y: 0 }, FRAME, AB.explore.speed, post);
    expect(p.x).toBeGreaterThan(600);
  });

  for (const map of MAP_LIST)
    it(`${map.id}: gets to every way out, chest and creature, the creatures solid until beaten`, () => {
      const things = thingsOf(map);
      const exits = new Set(map.exits.map((e) => e.id));
      const dead = new Set<string>();
      const todo = new Set([...things.map((t) => t.id), ...map.groups.map((g) => g.id)]);
      let at: CharacterState = { ...spawnOf(map), facing: 'down', moving: false };
      const stuck: string[] = [];
      for (let round = 0; todo.size && round < 60; round += 1) {
        const walk = walkableOf(map, allGates(map), [], bodies(map, dead));
        const paths = new Paths(walk);
        let beaten = false;
        const go = (id: string, ok: (p: Vec) => boolean) => {
          paths.start(at);
          const way = paths.to(ok);
          if (!way) return false;
          const end = follow(at, way, walk);
          at = end.at;
          if (end.stuck) stuck.push(`${id} at ${Math.round(at.x)},${Math.round(at.y)}`);
          todo.delete(id);
          return true;
        };
        for (const t of things) if (todo.has(t.id)) go(t.id, (p) => (exits.has(t.id) ? exitAt(map, p)?.id === t.id : distanceToThing(map, p, t) < AB.explore.reach - 4));
        for (const g of map.groups) {
          if (!todo.has(g.id) || !go(g.id, (p) => atBody(map, g, artOf(g), p, !!g.sleep, -3) || guardDistance(map, g, p) < 20)) continue;
          dead.add(g.id);
          beaten = true;
          break;
        }
        if (!beaten) break;
      }
      expect(stuck).toEqual([]);
      expect([...todo]).toEqual([]);
    }, 60_000);
});
