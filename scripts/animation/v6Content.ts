// Writes the battle_fx.json rows of the skills drawn by the V6 set (decision 111): timing, stagger and script come from the V6 card
// and its staging, so a change of either is brought into the content by running this again. Skills themselves live in skills.json.
//   npx tsx scripts/animation/v6Content.ts && npm run content:fmt
import { readFileSync, writeFileSync } from 'node:fs';
import { V6_TRACKS, type V6Id } from '../../content/schemas/adventure/v6';
import { stageV6, v6Gap, type ActInput } from '../../content/schemas/adventure/v6Stage';

const LIST = `
  1:dm_shadow_double 2:dm_night_feast 3:ld_triple_seal 4:ld_stored_charge 5:hg_fire_carpet 6:tg_overdrive 7:tg_spiked_mail 8:mm_photosynthesis
  9:mm_thorn_bed 10:hg_sleeping_ember 11:tg_twin_guard 12:nh_treasure_hook 13:hg_silk_dance 14:mm_spike_ball 15:nh_wave_wall 16:qs_reef_ring
  17:hg_tiny_furnace 18:nh_double_wave 19:mm_thorn_picker 20:qs_stepped_dome 21:ld_pass_spark 22:tg_anchor_lock 23:dm_ink_print 24:qt_dawn_bell
  25:cl_rage_pedestal 26:cl_riposte_vow 27:cl_break_ranks 28:cl_rendezvous 29:cl_change_step 30:cl_slip_through 31:cl_timed_seed 32:cl_colour_mirror
  33:cl_unpick 34:cl_call_back 35:cl_share_meal 36:cl_night_lamp
  37:ult_dawn_island 38:ult_offbeat_stars 39:ult_rain_rainbow 40:ult_night_ink 41:ult_silk_bloom 42:ult_tide_circus 43:ult_ocean_storm
  44:ult_burning_garden 45:ult_bronze_citadel 46:ult_sun_moon 47:ult_life_spring 48:ult_thunder_rain 49:ult_guardian_tree 50:ult_waking_galaxy
  51:e_echo_wave 52:e_ash_path 53:e_split_chestnut 54:e_slack_thunder 55:e_paving_stone 56:e_offbeat_clamp 57:e_gap_lamp 58:e_ink_smother
  59:e_small_void 60:e_rain_bubble 61:e_twin_wick 62:e_sweet_roots 63:e_lightning_rod 64:e_thin_strata 65:e_hollow_bell 66:e_dawn_glass 67:e_fading_lamp
  68:e_broken_ring 69:e_three_gates 70:e_star_kiln 71:e_bell_garden 72:e_lightning_scales 73:e_skewed_eclipse 74:e_paired_rift 75:e_rising_well
  76:e_salt_crack 77:e_puddle_face 78:e_buried_sound 79:e_hungry_coal 80:e_ash_choke 81:e_fire_debt 82:e_dying_lantern 83:e_buried_bloom
  84:e_shield_thorns 85:e_faded_mushrooms 86:e_hollow_cocoon 87:e_silent_thunder 88:e_storm_needle 89:e_leaking_net 90:e_stolen_thunder
  91:e_bottomless_sink 92:e_fossil_dust 93:e_stone_tomb 94:e_retreating_steps 95:e_rust_nail 96:e_broken_saw 97:e_rust_mail 98:e_oath_chain
  99:e_hollow_sunbeam 100:e_late_dawn 101:e_chipped_halo 102:e_shadowless_hall 103:e_late_shadow 104:e_borrowed_dream 105:e_lamp_eating_night
  106:e_ownerless_veil 107:e_space_knot 108:e_forgotten_echo 109:e_empty_beat 110:e_bottomless_jar 111:e_salt_reef 112:e_iron_rain 113:e_fog_lightning
  114:e_gem_mud 115:e_void_vine 116:e_moon_mirror 117:e_hanging_sea 118:e_cold_fire 119:e_upturned_roots 120:e_cracked_bell 121:e_shadow_chapel
  122:e_sky_rift
`;
/** Skill id → number of its V6 card. */
export const V6_SKILLS: ReadonlyMap<string, number> = new Map(
  LIST.trim().split(/\s+/).map((pair) => {
    const [n, slug] = pair.split(':');
    return ['skill_' + slug, Number(n)] as const;
  }),
);

interface SkillRow { id: string; type: string; category: string; element: string | null; target: string; power: number }

export function v6FxRow(skill: SkillRow, n: number) {
  const track = V6_TRACKS.get(`v6_${String(n).padStart(3, '0')}` as V6Id)!;
  const { card, release, impact, end, fx } = track;
  const support = ['self', 'ally', 'team'].includes(card.aim);
  const wide = ['row', 'team', 'cycle'].includes(card.aim);
  const hits = n === 87 ? track.hits.slice(1) : track.hits;
  const word = card.element === 'SELF' || card.element === 'SUPPORT' ? undefined : card.element === 'LIGHTNING' ? 'thunder' : card.element.toLowerCase();
  const script: ActInput[] = [
    { do: 'vfx3d', fx, at: 0, dur: end, who: support ? 'allyside' : 'foeside', color: '$color' },
    { do: 'sound', who: 'actor', at: release, sound: word ? `adv_${word}_cast` : 'adv_cast' },
    ...hits.map((at): ActInput => ({ do: 'sound', who: 'target', at, sound: support ? 'adv_buff' : word ? `adv_${word}_hit` : 'adv_pow' })),
    ...stageV6(track, { support, hits, targets: wide ? 2 : 1 }),
  ];
  const gap = track.hits.length > 1 ? track.hits[1]! - track.hits[0]! : v6Gap(track);
  return {
    ...(skill.type !== 'enemy' || skill.category !== 'physical' ? { circle: true } : {}),
    ...(skill.type === 'ultimate' ? { circleMs: 620 } : {}),
    timing: { release, impact, end },
    ...(gap ? { stagger: gap } : {}),
    script,
  };
}

function main() {
  const file = 'content/adventure/battle_fx.json';
  const fx = JSON.parse(readFileSync(file, 'utf8')) as { skills: Record<string, unknown> };
  const { skills } = JSON.parse(readFileSync('content/adventure/skills.json', 'utf8')) as { skills: SkillRow[] };
  let count = 0;
  for (const skill of skills) {
    const n = V6_SKILLS.get(skill.id);
    if (n === undefined) continue;
    fx.skills[skill.id] = v6FxRow(skill, n);
    count++;
  }
  writeFileSync(file, JSON.stringify(fx, null, 2) + '\n');
  console.log(`${count} skills written`);
}
if (process.argv[1]?.replace(/\\/g, '/').endsWith('v6Content.ts')) main();
