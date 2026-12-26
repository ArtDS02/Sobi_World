// Decision 111: every skill of the V6 set is in the game, someone carries it, and its script is the one its card gives.
import { describe, expect, it } from 'vitest';
import { V6_TRACKS, type V6Id } from '../../content/schemas/adventure/v6';
import { V6_SKILLS } from '../../scripts/animation/v6Content';
import { BATTLE_FX, ENEMY_LIST, LINEAGE_LIST, SKILLS, TREES } from '../../src/areas/adventure/logic/config/content';
import { ADVENTURE_CONTENT } from '../../src/areas/adventure/logic/config/content';

const lines = ADVENTURE_CONTENT.lineages;
const carried = new Set<string>();
for (const row of [...Object.values(lines.species), ...Object.values(lines.fish)]) {
  const base = LINEAGE_LIST.find((l) => l.id === row.lineage)!;
  base.unique.forEach((id, i) => carried.add(row.unique?.[i] ?? id));
  carried.add(row.ultimate ?? base.ultimate);
}
for (const nodes of Object.values(TREES)) for (const n of nodes) carried.add(n.skill);
for (const e of ENEMY_LIST) for (const id of [...e.skills, ...(e.phases ?? []).flatMap((p) => p.addSkills)]) carried.add(id);

describe('the V6 skills in the game', () => {
  it('has all 122, each in someone’s hands; no older line skill or Ultimate lost its last owner', () => {
    expect(V6_SKILLS.size).toBe(122);
    for (const id of V6_SKILLS.keys()) {
      expect(SKILLS[id], id).toBeDefined();
      expect(carried.has(id), id).toBe(true);
    }
    for (const s of Object.values(SKILLS)) if (s.type !== 'enemy') expect(carried.has(s.id), s.id).toBe(true);
  });

  it('plays the drawing of its own card on its own beats', () => {
    for (const [id, n] of V6_SKILLS) {
      const fx = `v6_${String(n).padStart(3, '0')}` as V6Id;
      const track = V6_TRACKS.get(fx)!;
      const row = BATTLE_FX.skills[id]!;
      expect(row.script!.some((a) => a.do === 'vfx3d' && a.fx === fx), id).toBe(true);
      expect(row.timing, id).toEqual({ release: track.release, impact: track.impact, end: track.end });
    }
  });
});
