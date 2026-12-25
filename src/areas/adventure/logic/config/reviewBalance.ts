// Decision 101. Apply only to the disposable Adventure graph, after schema validation.
// Use detached rows so the live catalog and save migrations see the original data.
import type { z } from 'zod';
import type { mapsFileSchema } from '../../../../../content/schemas/adventure/maps';
import type { enemiesFileSchema } from '../../../../../content/schemas/adventure/enemies';

type Enemy = z.output<typeof enemiesFileSchema>['enemies'][number];
type Group = z.output<typeof mapsFileSchema>['maps'][number]['groups'][number];

// Preserve the leader and pool weights. Give the second slot to a local escort.
const escort: Record<string, string> = {
  g_n3_g: 'enemy_mossling', g_n3_m: 'enemy_dew_frog', g_n3_o: 'enemy_thorn_sprout',
  g_c5_boss: 'enemy_drift_jelly',
  g_l5_boss: 'enemy_soot_cat',
  g_v4_boss: 'enemy_web_weaver', g_v5_boss: 'enemy_web_weaver',
  g_s4_boss: 'enemy_spark_squirrel',
  g_t4_boss: 'enemy_pebble_mole', g_t5_boss: 'enemy_shale_lizard',
};

export function trialGroup(group: Group, zoneId: string, mapId: string): Group {
  // Preserve each draw and its weight, but avoid a third attacker or two healers.
  if (zoneId === 'zone_ruins' && group.kind === 'normal') {
    const pool = group.pool.map(row => {
      const enemies = row.enemies.slice(0, 2);
      if (mapId === 'map_ruins_sanctum' && enemies[1] === enemies[0]) enemies.pop();
      if (enemies[0] === 'enemy_rune_wisp' && enemies[1] === enemies[0]) enemies[1] = 'enemy_ember_idol';
      return { ...row, enemies };
    });
    return { ...group, pool };
  }
  if (group.id === 'g_r3_boss') {
    const pool = group.pool.map(row => ({ ...row, enemies: row.enemies.map(id => id === 'enemy_rune_wisp' ? 'enemy_ember_idol' : id) }));
    return { ...group, pool };
  }
  const ally = escort[group.id];
  if (!ally) return group;
  const pool = group.pool.map(row => {
    if (row.enemies.length !== 2 || row.enemies[0] !== row.enemies[1]) return row;
    return { ...row, enemies: [row.enemies[0]!, ally] };
  });
  // Use the regular subboss rank for endurance encounters instead of
  // stacking extra corruption on top of the rank's 2.6x HP multiplier.
  if (['g_l5_boss', 'g_v4_boss', 'g_v5_boss', 'g_t4_boss', 'g_t5_boss'].includes(group.id)) {
    return { ...group, corruption: 3, pool };
  }
  return { ...group, pool };
}

// Keep the healer escort in the citadel. Repeated 30% heals on a scaled
// boss or chimera can otherwise outlast the entire 40-round encounter.
const guard = new Set(['enemy_lamp_eater', 'enemy_dark_lamp_knight', 'enemy_chimera_blackout']);
const ruins: Record<string, Pick<Enemy['stats'], 'hp' | 'atk' | 'matk'>> = {
  enemy_stone_sentinel: { hp: 665, atk: 50, matk: 35 },
  enemy_ember_idol: { hp: 560, atk: 58, matk: 53 },
  enemy_shadow_priest: { hp: 750, atk: 43, matk: 63 },
  enemy_ancient_guardian: { hp: 2400, atk: 60, matk: 46 },
};

export function trialEnemy(enemy: Enemy): Enemy {
  if (guard.has(enemy.id)) {
    return { ...enemy, skills: enemy.skills.map(id => id === 'skill_e_holy_ward' ? 'skill_e_iron_shell' : id) };
  }
  const stats = ruins[enemy.id];
  return stats ? { ...enemy, stats: { ...enemy.stats, ...stats } } : enemy;
}
