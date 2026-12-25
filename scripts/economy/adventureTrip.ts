// How the balance bot walks a trip (decision 037): along a route of areas it uses what it finds (gates, chests, spots, travellers,
// shrines), drinks the spring when the team is hurt, fights the guardians and as many other groups as its kind of player would, plays
// each battle on Auto (with potions when it drinks them), takes the exit to the next area of the route, and goes home at the end — or
// as soon as it is too hurt to go on. It stands where a player would walk to (the actions check the ground, not the path), and counts
// the time the walk and the battles would take.
import { battleAct, closeReport, engage, interact, returnToCamp, takeExit } from '../../src/areas/adventure/logic/actions/run';
import { stepNode } from '../../src/areas/adventure/logic/actions/growth';
import { MAPS, TREES, identityOf } from '../../src/areas/adventure/logic/config/content';
import { classOf } from '../../src/areas/adventure/logic/fighters';
import { foeOrder, isGuardian, optionalFoe } from '../../src/areas/adventure/logic/foes';
import { reachableTiles, thingsOf, tileCenter, type Thing } from '../../src/areas/adventure/logic/maps';
import { adventureOf } from '../../src/areas/adventure/logic/save/lens';
import { whyNotStep } from '../../src/areas/adventure/logic/tree';
import { AREAS } from '../../src/app/areas';
import { current } from '../../src/systems/combat';
import type { BattleAction } from '../../src/systems/combat/types';
import { levelOf } from './adventureParty';
import { TIME_COST, type Style } from './styles';
import type { Bot } from './week';

const run = (b: Bot) => adventureOf(b.world).run;

/** A walkable tile next to a thing (or on an exit), reachable from the spawn with the gates open now. */
function standBy(b: Bot, mapId: string, t: Pick<Thing, 'x' | 'y' | 'w' | 'h' | 'kind'>): { x: number; y: number } | null {
  const map = MAPS[mapId]!;
  const reach = reachableTiles(map, map.spawn, new Set(adventureOf(b.world).openedGates));
  for (let y = t.y - 1; y <= t.y + t.h; y += 1) {
    for (let x = t.x - 1; x <= t.x + t.w; x += 1) {
      const inside = x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h;
      if (inside !== (t.kind === 'exit')) continue;
      if (reach.has(y * map.cols + x)) return tileCenter(map, x, y);
    }
  }
  return null;
}

/** The potion a player who drinks them would use now, or Auto. */
function choose(b: Bot, boss: boolean): 'auto' | BattleAction {
  const battle = run(b)?.battle;
  const actor = battle ? current(battle) : null;
  if (!battle || !actor) return 'auto';
  const low = battle.combatants.filter((c) => c.side === 'ally' && c.hp > 0 && c.hp < c.stats.hp * 0.35)[0];
  if (low && b.bag('item_potion_healing') > 0) return { kind: 'item', itemId: 'item_potion_healing', target: low.id };
  if (boss && battle.round === 1 && b.bag('item_potion_battle') > 0 && !actor.statuses.some((s) => s.id === 'atkUp')) return { kind: 'item', itemId: 'item_potion_battle' };
  return 'auto';
}

function fight(b: Bot, style: Style, boss: boolean) {
  for (let guard = 0; guard < 300; guard += 1) {
    const r = run(b);
    if (!r || r.phase !== 'battle') break;
    const action = style.potions ? choose(b, boss) : 'auto';
    if (!b.act('adv battles', (w, c) => battleAct(w, { action }, c)) && !b.act('adv battles', (w, c) => battleAct(w, { action: 'auto' }, c))) break;
  }
}

const hurt = (b: Bot) => {
  const team = run(b)?.team ?? [];
  return team.reduce((n, m) => n + m.hp, 0) / Math.max(1, team.reduce((n, m) => n + m.stats.hp, 0));
};

function use(b: Bot, mapId: string, kinds: Thing['kind'][]) {
  for (const t of thingsOf(MAPS[mapId]!)) {
    if (!kinds.includes(t.kind)) continue;
    const at = standBy(b, mapId, t);
    if (at && b.act('adv chests', (w, c) => interact(w, { ...at, id: t.id }, c))) b.tripSec += TIME_COST.thing;
  }
}

/** One fight with a group, its time counted and the board read. */
function meet(b: Bot, style: Style, mapId: string, groupId: string): void {
  const map = MAPS[mapId]!;
  const g = map.groups.find((x) => x.id === groupId)!;
  if (!b.act('adv battles', (w, c) => engage(w, { ...tileCenter(map, g.x, g.y), groupId }, c))) return;
  fight(b, style, g.kind === 'boss');
  const report = run(b)?.report;
  b.tripSec += report?.battle ? TIME_COST.battle + TIME_COST.battleRound * report.battle.round : report ? TIME_COST.quickBattle : TIME_COST.battle;
  const zone = map.zoneId;
  const won = run(b)?.result !== 'lose';
  const tally = (b.adv.battles[zone] ??= { won: 0, lost: 0 });
  tally[won ? 'won' : 'lost'] += 1;
  if (!won) {
    const team = run(b)?.team ?? [];
    const level = team.reduce((n, m) => n + levelOf(b, m.key), 0) / Math.max(1, team.length);
    b.adv.defeats.push({ map: mapId, kind: g.kind, level: Math.round(level), size: team.length });
  }
  if (g.kind === 'boss') b.adv.bossTries[zone] = (b.adv.bossTries[zone] ?? 0) + 1;
  if (report) b.act('adventure', (w, c) => closeReport(w, c));
}

/**
 * Walks the trip that just started along `route` (map ids joined by exits, the first one being where the party stands); returns when it
 * is over. `subbosses`: whether this team takes the optional hard fights.
 */
export function walkTrip(b: Bot, style: Style, route: readonly string[], subbosses: boolean, guardians = true) {
  for (let i = 0; i < route.length; i += 1) {
    const mapId = route[i]!;
    if (run(b)?.mapId !== mapId || run(b)?.phase !== 'explore') break;
    b.tripSec += TIME_COST.area;
    use(b, mapId, ['gate']);
    use(b, mapId, ['chest', 'node', 'npc', 'lore', 'shrine']);
    const map = MAPS[mapId]!;
    let normals = 0;
    for (const g of [...map.groups].sort((x, y) => foeOrder(x.kind) - foeOrder(y.kind))) {
      if (run(b)?.phase !== 'explore') return;
      if (hurt(b) < 0.5) use(b, mapId, ['spring']);
      if (optionalFoe(g) && !subbosses) continue;
      if (!isGuardian(g)) {
        if (normals >= style.normals || hurt(b) < style.retreat) continue;
        normals += 1;
      } else if (!guardians || hurt(b) < style.retreat) continue; // not up to it, or too hurt: it waits for another day
      meet(b, style, mapId, g.id);
    }
    if (run(b)?.phase !== 'explore') return;
    const exit = map.exits.find((e) => e.to === route[i + 1]);
    if (!exit || hurt(b) < style.retreat) break;
    const at = standBy(b, mapId, { ...exit, kind: 'exit' });
    if (!at || !b.act('adventure', (w, c) => takeExit(w, { ...at, exitId: exit.id }, c))) break;
  }
  if (run(b)?.phase === 'explore') b.act('adventure', (w, c) => returnToCamp(w, c));
}

/** Spends every fighter's SP along its class tree (lower tiers first). */
export function spendSp(b: Bot) {
  const roster = AREAS.roster(b.world);
  for (const entry of roster) {
    const identity = identityOf(entry);
    const f = adventureOf(b.world).fighters[entry.key];
    if (!identity || !f || f.sp <= 0) continue;
    const classId = classOf(f, identity);
    for (let guard = 0; guard < 30; guard += 1) {
      const now = adventureOf(b.world).fighters[entry.key]!;
      const node = [...TREES[classId]].sort((a, c) => a.tier - c.tier).find((n) => whyNotStep(now, classId, n.id) === null);
      if (!node || !b.act('adventure', (w, c) => stepNode(w, { key: entry.key, nodeId: node.id, roster }, c))) break;
    }
  }
}
