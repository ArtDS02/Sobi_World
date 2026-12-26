import { describe, expect, it } from 'vitest';
import { AREAS } from '../../src/app/areas';
import { SAVE_CODEC } from '../../src/app/saveCodec';
import { adventureArea } from '../../src/areas/adventure';
import { mulberry32 } from '../../src/core/rng';
import type { WorldSave } from '../../src/core/save/world';
import type { ActionContext } from '../../src/core/types';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { battleAct, engage, startRun } from '../../src/areas/adventure/logic/actions/run';
import { tileCenter } from '../../src/areas/adventure/logic/maps';
import { adventureOf } from '../../src/areas/adventure/logic/save/lens';
import { ENTER_MS, holdEntrance, startEntrance, stepEffects } from '../../src/areas/adventure/ui/battleFxView';
import { statusCells } from '../../src/areas/adventure/ui/battlePlate';
import { sideSpots } from '../../src/areas/adventure/ui/battleSpots';
import type { StatusVm, UnitVm } from '../../src/areas/adventure/ui/battleVm';
import { crossingOf, inFight, onMap } from '../../src/areas/adventure/ui/fightMist';

describe('the badges of a plate', () => {
  const row = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `s${i}` }) as unknown as StatusVm);
  it('shows them all while they fit, else keeps the last cell for "+n"; none is lost', () => {
    expect(statusCells(row(4), 4)).toMatchObject({ shown: row(4), rest: [] });
    const many = statusCells(row(9), 4);
    expect(many.shown).toHaveLength(3);
    expect([...many.shown, ...many.rest]).toEqual(row(9));
  });
});

describe('where the fighters stand', () => {
  const units = (...ranks: UnitVm['rank'][]) => ranks.map((rank) => ({ rank }));
  it('gives every fighter its own place on its own half', () => {
    for (const [side, most] of [['ally', 3], ['enemy', 4]] as const)
      for (let n = 1; n <= most; n++) {
        const spots = sideSpots(side, units(...Array.from({ length: n }, () => 'normal' as const)));
        expect(new Set(spots.map((p) => `${p.x},${p.y}`)).size, `${side} ${n}`).toBe(n);
        for (const p of spots) expect(side === 'ally' ? p.x < 50 : p.x > 50, `${side} ${n}`).toBe(true);
      }
  });
  it('a giant has the front to itself, wherever it is in the list', () => {
    const [a, boss, b] = sideSpots('enemy', units('normal', 'boss', 'normal'));
    expect(boss).toEqual(sideSpots('enemy', units('boss', 'normal'))[0]);
    expect(new Set([a, boss, b]).size).toBe(3);
  });
});

describe('the mist into a fight', () => {
  const T0 = 20_000 * 86_400_000;
  const ctx = (seed = 7): ActionContext => ({ now: T0, rng: mulberry32(seed) });
  const ok = (r: { ok: boolean; state?: WorldSave }): WorldSave => {
    if (!r.ok) throw new Error('action failed');
    return r.state as WorldSave;
  };
  const entry = { key: 'sobi_farm:a', areaId: 'sobi_farm', id: 'a', kind: 'pig' as const, name: 'Mập', speciesId: 'PIG_KNIGHT', family: 'ADVENTURE', rarity: 'COMMON', hearts: 3, sick: false, adult: true, purpose: 'ADVENTURE', artId: 'pig_knight' };
  const F1 = MAPS.map_forest_edge!;
  const g = F1.groups.find((x) => x.kind === 'normal')!;
  const walking = () => {
    const fresh = SAVE_CODEC.newWorld({ now: T0 - 40 * 86_400_000, rng: mulberry32(7) });
    const rich = { ...fresh, progression: { ...fresh.progression, areas: { ...fresh.progression.areas, sobi_farm: { xp: 100_000 } } } };
    const open = AREAS.advance(rich, T0, mulberry32(3), 0, 'online').state;
    return ok(startRun(adventureArea.init(open, ctx()), { zoneId: 'zone_forest', keys: [entry.key], roster: [entry] }, ctx()));
  };
  const fight = (w: WorldSave, c: ActionContext) => engage(w, { ...tileCenter(F1, g.x, g.y), groupId: g.id }, c);

  it('veils the action that opens a fight and the one that ends it, never a turn; looking ahead changes nothing', () => {
    const w = walking();
    const before = JSON.stringify(w);
    expect(crossingOf(w, fight, T0)).toBe('enter');
    expect(JSON.stringify(w)).toBe(before);
    const inside = ok(fight(w, ctx()));
    expect([inFight(w), inFight(inside)]).toEqual([false, true]);
    // Leaving waits for a map only when there is one: a lost trip goes to the camp.
    expect([onMap(w), onMap(inside), onMap(null)]).toEqual([true, false, false]);
    expect(crossingOf(inside, (x, c) => battleAct(x, { action: { kind: 'guard' } }, c), T0)).toBeNull();
    // An action that is refused crosses nothing.
    expect(crossingOf(w, (x, c) => battleAct(x, { action: { kind: 'guard' } }, c), T0)).toBeNull();
  });

  it('the fighters wait for the mist: held, their entrance has not begun; let go, it plays from its first frame', () => {
    const run = adventureOf(ok(fight(walking(), ctx()))).run!;
    holdEntrance(true);
    expect(stepEffects(run, run.battle!).elapsed).toBeLessThan(-ENTER_MS * 100);
    startEntrance();
    const at = stepEffects(run, run.battle!).elapsed;
    expect(at).toBeGreaterThanOrEqual(-ENTER_MS);
    expect(at).toBeLessThan(-ENTER_MS + 500);
  });
});
