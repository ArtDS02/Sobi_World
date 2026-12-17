import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { scriptSchema, type Act } from '../../content/schemas/adventure/battleScript';
import { V6_TRACKS, type V6Id } from '../../content/schemas/adventure/v6';
import { v6Gap, v6Tier } from '../../content/schemas/adventure/v6Stage';
import { GAP_BY_N, GAP_REBUILT } from '../../content/schemas/adventure/v6StageTables';
import { Cue } from '../../src/areas/adventure/scene/battle/vfx3d/v6/cue';
import { v6Effects } from '../../src/areas/adventure/scene/battle/vfx3d/v6';
import { BATTLE_FX } from '../../src/areas/adventure/logic/config/content';
import { previewMotion, v6ScriptInput } from '../../tools/admin/v6Lab';

vi.mock('phaser', () => ({}));
vi.mock('../../src/areas/adventure/scene/battle/vfx3d/atlas', async (original) => ({
  ...(await original<typeof import('../../src/areas/adventure/scene/battle/vfx3d/atlas')>()),
  atlas: () => null,
}));

function scriptOf(fx: V6Id) {
  const motion = previewMotion(fx, ['a', 'b', 'c'], ['x', 'y', 'z'], false)!;
  return BATTLE_FX.skills[motion.beats[0]!.skillId!]!.script! as Act[];
}
const of = <K extends Act['do']>(script: Act[], kind: K) => script.filter((a): a is Extract<Act, { do: K }> => a.do === kind);
describe('V6 staging layer', () => {
  it('gives every key a valid, bounded script with its drawing first', () => {
    for (const [fx, t] of V6_TRACKS) {
      const script = scriptOf(fx);
      expect(scriptSchema.safeParse(v6ScriptInput(fx, ['a', 'b', 'c'], ['x', 'y', 'z'])).success, fx).toBe(true);
      expect(script[0], fx).toMatchObject({ do: 'vfx3d', fx, dur: t.end });
      expect(script.length, fx).toBeLessThanOrEqual(60);
      for (const a of script) expect(a.at + ('dur' in a && a.dur !== undefined ? a.dur : 0), fx + ' ' + a.do).toBeLessThanOrEqual(t.end);
    }
  });

  it('obeys the force of each tier', () => {
    const seen = new Set<string>();
    for (const [fx, t] of V6_TRACKS) {
      const script = scriptOf(fx);
      const support = script[0]!.who === 'allyside';
      const tier = v6Tier(t, support);
      seen.add(tier);
      const shakes = of(script, 'shake'), flashes = of(script, 'flash'), stops = of(script, 'stop');
      const strong = of(script, 'move').filter((m) => m.who === 'targets');
      if (tier === 'T0') {
        expect(shakes, fx).toHaveLength(0);
        expect(stops, fx).toHaveLength(0);
        for (const f of flashes) expect(f.alpha, fx).toBeLessThanOrEqual(0.15);
      }
      if (tier === 'T4') {
        expect(of(script, 'letterbox').length, fx).toBeGreaterThan(0);
        expect(of(script, 'cutin').length, fx).toBeGreaterThan(0);
        expect(of(script, 'punch').length, fx).toBeGreaterThan(0);
        expect(stops.some((s) => s.tier === 'ultimate'), fx).toBe(true);
      }
      if (tier === 'tell') {
        expect(stops, fx).toHaveLength(0);
        expect(shakes, fx).toHaveLength(0);
        expect(flashes, fx).toHaveLength(0);
        expect(strong, fx).toHaveLength(0);
      }
      // One hit-stop at most, on the very last blow (the last hit of the last struck unit).
      expect(stops.length, fx).toBeLessThanOrEqual(1);
      const lastHit = Math.max(...of(script, 'sound').filter((x) => x.who === 'target').map((x) => x.at), 0);
      for (const st of t.card.original ? [] : stops) expect([0, 1, 2].map((k) => lastHit + k * v6Gap(t)), fx).toContain(st.at);
      // The last hit is the strongest.
      const byTime = (list: { at: number }[]) => [...list].sort((a, b) => a.at - b.at);
      const s = byTime(shakes) as typeof shakes, f = byTime(flashes) as typeof flashes;
      for (const x of t.card.original ? [] : s) expect(s.at(-1)?.amount ?? 0, fx).toBeGreaterThanOrEqual(x.amount);
      for (const x of t.card.original ? [] : f) expect(f.at(-1)?.alpha ?? 0, fx).toBeGreaterThanOrEqual(x.alpha);
      // Flashes: none above 0.5, at most two strong ones in any second.
      const hard = flashes.filter((x) => x.alpha >= 0.25).map((x) => x.at);
      for (const x of flashes) expect(x.alpha, fx).toBeLessThanOrEqual(0.5);
      for (const at of hard) expect(hard.filter((y) => y >= at && y < at + 1000).length, fx).toBeLessThanOrEqual(2);
      for (const m of t.card.original ? [] : strong) expect(m.stagger, fx).toBe(v6Gap(t));
      // Gathering starts at 0 and is over soon after the release.
      for (const a of script) if (!t.card.original && a.do === 'move' && a.move.startsWith('cast_')) expect(a.at === 0 && a.dur <= t.release + 150, fx).toBe(true);
    }
    expect([...seen].sort()).toEqual(['T0', 'T2', 'T3', 'T4', 'tell']);
  });

  it('moves a struck unit more the stronger the tier is', () => {
    const knock = (fx: V6Id) => of(scriptOf(fx), 'move').find((m) => m.move === 'knock')!.x!;
    expect(knock('v6_002')).toBe(26);
    expect(knock('v6_005')).toBe(38);
    expect(knock('v6_040')).toBe(54);
    expect(of(scriptOf('v6_008'), 'move').some((m) => m.move === 'hop')).toBe(true);
  });

  it('carries the original script of a take over to the key beats and adds what it lacks', () => {
    const t = V6_TRACKS.get('v6_126')!;
    const script = scriptOf('v6_126');
    const orig = BATTLE_FX.skills['skill_tg_steel_slash']!;
    const dash = of(script, 'move').find((m) => m.move === 'dash_through')!;
    expect(dash).toBeDefined();
    expect(dash.at).toBe(Math.round((260 * t.release) / orig.timing!.release));
    for (const a of script) expect(a.at).toBeLessThanOrEqual(t.end);
    expect(of(script, 'shake')).toHaveLength(1);
    expect(of(script, 'shake')[0]!.amount).toBe(5);
    expect(of(script, 'move').some((m) => m.who === 'targets' && m.move === 'knock')).toBe(true);
    expect(of(script, 'move').filter((m) => m.who === 'actor' && m.move.startsWith('lunge'))).toHaveLength(0);
  });

  it('keeps v6Gap equal to the offset the drawing really leaves between two targets', () => {
    expect(v6Gap(V6_TRACKS.get('v6_043')!)).toBe(120);
    expect(v6Gap(V6_TRACKS.get('v6_005')!)).toBe(90);
    expect(v6Gap(V6_TRACKS.get('v6_120')!)).toBe(90);
    expect(v6Gap(V6_TRACKS.get('v6_037')!)).toBe(110);
    const dir = 1;
    const run = (fx: V6Id, struckCount: number) => {
      const t = V6_TRACKS.get(fx)!;
      const scene = new THREE.Scene();
      const from = new THREE.Vector3(-2 * dir, 0, 0);
            const all = [new THREE.Vector3(2, 0, 0), new THREE.Vector3(3, 0, -1), new THREE.Vector3(3, 0, 1)];
      const handle = v6Effects[fx]({
        scene, from, tall: 1, unit: 1, origin: all[0]!, friends: [from, new THREE.Vector3(-3, 0, 1)], targets: all,
        struck: all.slice(0, struckCount), durationMs: t.end, quality: 1, color: null, row: true,
      });
      return { t, scene, handle };
    };
    // R3 draws every unit through Cue.row(draw, gap) (100 when left out): read the gap each score really passes.
    const row = vi.spyOn(Cue.prototype, 'row');
    const off: string[] = [];
    for (const [n, gap] of Object.entries(GAP_BY_N)) {
      if (GAP_REBUILT.includes(Number(n))) continue;
      row.mockClear();
      const real = new Set<number>();
      for (const [fx, t] of V6_TRACKS) {
        if (t.n !== Number(n) || t.mode === 'proc') continue;
        const { handle } = run(fx, 3);
        handle.update(t.impact + 50);
        handle.dispose();
        for (const c of row.mock.calls) real.add(c[1] ?? 100);
        row.mockClear();
      }
      // 5, 37 and 43 are rebuilt in R4 without Cue; they must keep the table's number when they do.
      if (real.size === 0 ? ![5, 37, 43].includes(Number(n)) : real.size !== 1 || !real.has(gap)) off.push(`v6_${n}: table ${gap}, drawing ${[...real].join('/') || 'none'}`);
    }
    row.mockRestore();
    expect(off).toEqual([]);
  });
});
