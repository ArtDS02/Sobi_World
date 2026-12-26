// Adventure V2 trips (decision 037, spec §2–§3, §16): starting at the entrance or a lit portal, walking on the grid, using things within
// reach (treasure chest once per save, gates that need an element, springs once per trip), touching a group starts a battle, the area's
// boss lights its portal and clears the zone (SP the first time), fleeing, exits, portals, going home, losing, the quick trip,
// and that a saved trip plays on the same way.
import { describe, expect, it } from 'vitest';
import { engage, flee, interact, moveTo, returnToCamp, startRun, sweepZone, takeExit, travel } from '../../src/areas/adventure/logic/actions/run';
import { AB, MAPS } from '../../src/areas/adventure/logic/config/content';
import { canStartAt, portalLit } from '../../src/areas/adventure/logic/actions/trip';
import { keeperOf } from '../../src/areas/adventure/logic/keeper';
import { distanceToThing, thingsOf, tileCenter } from '../../src/areas/adventure/logic/maps';
import { adventureOf, withAdventure } from '../../src/areas/adventure/logic/save/lens';
import type { WorldSave } from '../../src/core/save/world';
import { T0, adventureWorld, ctxAt, err, fight, keys, ok, squad, standBy, strong, walkTrip } from './adventureKit';

const roster = squad;
const start = (w: WorldSave, zoneId = 'zone_forest', mapId?: string) => ok(startRun(w, { zoneId, keys, roster, ...(mapId ? { mapId } : {}) }, ctxAt(T0)));
const F1 = MAPS.map_forest_edge!;

describe('starting a trip', () => {
  it('starts at the entrance spawn, charges the energy, freezes the team', () => {
    const w = start(strong(adventureWorld()));
    const run = adventureOf(w).run!;
    expect(run).toMatchObject({ mapId: 'map_forest_edge', phase: 'explore' });
    expect({ x: run.x, y: run.y }).toEqual(tileCenter(F1, F1.spawn.x, F1.spawn.y));
    expect(adventureOf(w).fighters[squad[0]!.key]!.energy).toBe(AB.run.energyMax - AB.run.energyCost);
    expect(run.team).toHaveLength(3);
  });
  it('an unlit portal cannot be a starting point; a locked zone is refused', () => {
    expect(err(startRun(strong(adventureWorld()), { zoneId: 'zone_forest', mapId: 'map_forest_deep', keys, roster }, ctxAt(T0)))).toBe('PORTAL_INACTIVE');
    expect(err(startRun(strong(adventureWorld()), { zoneId: 'zone_mountain', keys, roster }, ctxAt(T0)))).toBe('ZONE_NOT_CLEARED');
  });
});

describe('walking and using things', () => {
  it('the walker cannot stand in a wall; things are used only within reach', () => {
    const w = start(strong(adventureWorld()));
    expect(err(moveTo(w, { x: 5, y: 5 }, ctxAt(T0)))).toBe('BLOCKED');
    const chest = F1.chests.find((c) => c.id === 'chest_f1_grove')!;
    expect(err(interact(w, { ...tileCenter(F1, F1.spawn.x, F1.spawn.y), id: chest.id }, ctxAt(T0)))).toBe('TOO_FAR');
  });
  it('a treasure chest opens once for the whole save; its loot waits for the end of the trip', () => {
    let w = start(strong(adventureWorld()));
    w = ok(interact(w, { ...standBy(w, F1.id, 'chest_f1_grove'), id: 'chest_f1_grove' }, ctxAt(T0)));
    expect(adventureOf(w).openedChests).toContain('chest_f1_grove');
    expect(Object.keys(adventureOf(w).run!.loot).length).toBeGreaterThan(0);
    expect(err(interact(w, { ...standBy(w, F1.id, 'chest_f1_grove'), id: 'chest_f1_grove' }, ctxAt(T0)))).toBe('ALREADY_OPENED');
  });
  it('a gate needs a companion of its element; a spring heals once per area per trip', () => {
    let w = start(strong(adventureWorld()));
    const gate = F1.gates[0]!;
    expect(err(interact(w, { ...standBy(w, F1.id, gate.id), id: gate.id }, ctxAt(T0)))).toBe('GATE_NEEDS_ELEMENT');
    const spring = F1.springs[0]!;
    const run = adventureOf(w).run!;
    w = withAdventure(w, { ...adventureOf(w), run: { ...run, team: run.team.map((m) => ({ ...m, hp: 1 })) } });
    w = ok(interact(w, { ...standBy(w, F1.id, spring.id), id: spring.id }, ctxAt(T0)));
    expect(adventureOf(w).run!.team[0]!.hp).toBeGreaterThan(1);
    expect(err(interact(w, { ...standBy(w, F1.id, spring.id), id: spring.id }, ctxAt(T0)))).toBe('SPRING_USED');
  });
});

describe('battles on the map', () => {
  it('touching a group starts a battle; winning removes it for the trip; a normal group can be fled', () => {
    let w = start(strong(adventureWorld()));
    const g = F1.groups.find((x) => x.kind === 'normal')!;
    w = ok(engage(w, { ...tileCenter(F1, g.x, g.y), groupId: g.id }, ctxAt(T0)));
    expect(adventureOf(w).run!.phase).toBe('battle');
    const fled = ok(flee(w, ctxAt(T0)));
    expect(adventureOf(fled).run).toMatchObject({ phase: 'explore', graceUntil: T0 + AB.explore.graceMs });
    w = fight(w);
    expect(adventureOf(w).run!.defeated).toContain(`${F1.id}/${g.id}`);
    expect(err(engage(w, { ...tileCenter(F1, g.x, g.y), groupId: g.id }, ctxAt(T0)))).toBe('ALREADY_OPENED');
  });
  it('the guardian can be fled too (decision 063): it stays unbeaten; beating it lights no portal (1.1: only a boss keeps one)', () => {
    let w = start(strong(adventureWorld()));
    const g = F1.groups.find((x) => x.kind === 'elite')!;
    w = ok(engage(w, { ...tileCenter(F1, g.x, g.y), groupId: g.id }, ctxAt(T0)));
    const fled = ok(flee(w, ctxAt(T0)));
    expect(adventureOf(fled).run).toMatchObject({ phase: 'explore', graceUntil: T0 + AB.explore.graceMs });
    expect(adventureOf(fled).run!.defeated).not.toContain(`${F1.id}/${g.id}`);
    w = fight(w);
    expect(adventureOf(w).beaten).toContain(`${F1.id}/${g.id}`);
    expect(portalLit(w, adventureOf(w), F1.id)).toBe(false);
  });
});

describe('a whole trip', () => {
  it('a strong team beats the forest: the zone is cleared, the portal of its boss lit, SP for the first time, a win', () => {
    let w = start(strong(adventureWorld(), 14));
    w = walkTrip(w);
    const a = adventureOf(w);
    expect(a.run!.result).toBe('win');
    expect(a.cleared.zone_forest).toBe(1);
    expect(portalLit(w, a, 'map_forest_heart')).toBe(true);
    expect(canStartAt(w, a, 'map_forest_edge') && canStartAt(w, a, 'map_forest_heart')).toBe(true);
    expect(canStartAt(w, a, 'map_forest_deep')).toBe(false);
    expect(a.fighters[squad[0]!.key]!.sp).toBeGreaterThanOrEqual(AB.sp.bossFirstClear);
    expect(a.fighters[squad[0]!.key]!.bossClears).toEqual(['zone_forest']);
    expect(Object.keys(a.pending).length).toBeGreaterThan(0);
  });
  it('a weak team loses: nobody is lost, everyone is exhausted, what was found is kept', () => {
    const w = walkTrip(start(strong(adventureWorld(), 1, { loadout: {} })));
    const a = adventureOf(w);
    expect(a.run!.result).toBe('lose');
    expect(a.fighters[squad[0]!.key]!.exhaustedUntil).toBe(T0 + AB.run.exhaustHours * 3_600_000);
  });
  it('the same seed walks the same trip; a trip saved halfway ends the same', () => {
    const a = walkTrip(start(strong(adventureWorld(), 12)));
    const b = walkTrip(JSON.parse(JSON.stringify(start(strong(adventureWorld(), 12)))));
    expect(adventureOf(a).run).toEqual(adventureOf(b).run);
  });
  it('exits lead to the next area; portals connect lit areas; going home is always allowed outside a battle', () => {
    let w = start(strong(adventureWorld(), 14));
    w = walkTrip(w);
    w = withAdventure(w, { ...adventureOf(w), run: null });
    w = start(w, 'zone_forest', 'map_forest_heart');
    expect(adventureOf(w).run!.mapId).toBe('map_forest_heart');
    const heart = MAPS.map_forest_heart!;
    // The trip began at the lit portal, in front of it; from there one may go to another lit portal only.
    const at = { x: adventureOf(w).run!.x, y: adventureOf(w).run!.y };
    expect(distanceToThing(heart, at, thingsOf(heart).find((t) => t.kind === 'portal')!)).toBeLessThanOrEqual(AB.explore.reach);
    expect(err(travel(w, { ...at, to: 'map_forest_edge' }, ctxAt(T0)))).toBe('PORTAL_INACTIVE');
    const falls = MAPS.map_forest_falls!;
    const both = withAdventure(w, { ...adventureOf(w), beaten: [...adventureOf(w).beaten, `${falls.id}/${keeperOf(falls)!.id}`] });
    const there = ok(travel(both, { ...at, to: falls.id }, ctxAt(T0)));
    const run = adventureOf(there).run!;
    expect(run).toMatchObject({ mapId: falls.id, phase: 'explore' });
    expect(distanceToThing(falls, run, thingsOf(falls).find((t) => t.kind === 'portal')!)).toBeLessThanOrEqual(AB.explore.reach);
    w = start(withAdventure(w, { ...adventureOf(w), run: null }));
    const exit = F1.exits[0]!;
    w = ok(takeExit(w, { ...standBy(w, F1.id, exit.id), exitId: exit.id }, ctxAt(T0)));
    expect(adventureOf(w).run!.mapId).toBe('map_forest_deep');
    w = ok(returnToCamp(w, ctxAt(T0)));
    expect(adventureOf(w).run!.result).toBe('retreat');
  });
  it('the quick trip needs a cleared zone and brings a share of the loot without walking', () => {
    const w0 = strong(adventureWorld(), 14);
    expect(err(sweepZone(w0, { zoneId: 'zone_forest', keys, roster }, ctxAt(T0)))).toBe('ZONE_NOT_CLEARED');
    const cleared = withAdventure(w0, { ...adventureOf(w0), cleared: { zone_forest: 1 } });
    const w = ok(sweepZone(cleared, { zoneId: 'zone_forest', keys, roster }, ctxAt(T0)));
    expect(adventureOf(w).run).toMatchObject({ phase: 'done', result: 'sweep' });
    expect(adventureOf(w).run!.expGained).toBeGreaterThan(0);
  });
});
