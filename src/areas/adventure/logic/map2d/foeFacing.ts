// Which way each creature's own game picture (public/assets/props/enemy_*) looks, read off the pictures by eye: about half
// were drawn looking left. The map turns a picture only when that is not the way the group faces (maps.json `face`). A creature
// baked into a pack was already turned when the pack was made. Pure data; a species in neither list fails the test (map2dFoes).
export type Facing = 'left' | 'right';

const LEFT = [
  'abyss_kraken', 'ancient_guardian', 'bramble_boar', 'brine_wraith', 'cliff_hawk', 'coral_eel', 'dew_frog', 'drift_jelly', 'ember_fox',
  'ember_idol', 'forest_wolf', 'gale_sparrow', 'lava_newt', 'magma_drake', 'mimic_coast', 'mimic_forest', 'mimic_mountain', 'mimic_ruins',
  'mossling', 'old_treant', 'ore_golem', 'reef_crab', 'rock_beetle', 'rune_wisp', 'salt_gull', 'shadow_priest', 'shell_knight', 'snow_goat',
  'stone_sentinel', 'thorn_sprout', 'thunder_ram', 'tide_wraith', 'wolf_alpha',
];
const RIGHT = [
  'bell_angler', 'bell_tortoise', 'blind_stormbird', 'cairn_spirit', 'chain_censer', 'chimera_blackout', 'chimera_idol_warden',
  'chimera_nightterror', 'chimera_quakeback', 'chimera_tempest', 'chimera_wreckmaw', 'cliff_rhino', 'cloud_puffer', 'dark_lamp_knight',
  'floating_mantis', 'fossil_snail', 'glass_moth', 'insomnia_bat', 'kite_ray', 'lamp_eater', 'lamp_post_stork', 'lantern_snail',
  'nightmare_stag', 'pebble_mole', 'rod_crane', 'root_crawler', 'rooted_colossus', 'shale_lizard', 'sleepless_moth', 'soot_cat',
  'spark_squirrel', 'storm_yak', 'thistle_hedgehog', 'web_weaver', 'wick_mouse', 'yawn_toad',
];

const DRAWN: ReadonlyMap<string, Facing> = new Map([...LEFT.map((s) => [`enemy_${s}`, 'left'] as const), ...RIGHT.map((s) => [`enemy_${s}`, 'right'] as const)]);

/** The way the picture `art` was drawn; null: not listed. */
export const drawnFacing = (art: string): Facing | null => DRAWN.get(art) ?? null;

/** Whether the picture must be mirrored for the group to look `face`. */
export const mustFlip = (art: string, face: Facing): boolean => (drawnFacing(art) ?? 'right') !== face;
