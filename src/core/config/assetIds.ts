// Asset ids the game rules reference (spec §11, §12; art standard §3.1, §7.4). Paths never live
// in src/: every id resolves through public/assets/manifest/assets.json.

/** The 12 canonical audio keys (spec §12), then the Adventure's battle and map sounds (adventure-big-update-1, decision 044). */
export const AUDIO_KEYS = [
  'music_farm',
  'ui_click',
  'ui_error',
  'pig_oink_happy',
  'pig_oink_hungry',
  'feed_munch',
  'water_splash',
  'coin_collect',
  'breed_chime',
  'birth_fanfare',
  'level_up',
  'notify',
  'adv_battle_start',
  'adv_cast',
  'adv_hit',
  'adv_crit',
  'adv_miss',
  'adv_heal',
  'adv_ko',
  'adv_teleport',
  'adv_victory',
  'adv_exp_fill',
  // The battle animation's sound layers (decision 044, AUDIO_SFX.md of batch adventure-12-animation).
  'adv_bell',
  'adv_bonk',
  'adv_buff',
  'adv_cheer',
  'adv_dark_cast',
  'adv_dark_hit',
  'adv_debuff',
  'adv_doom',
  'adv_earth_cast',
  'adv_earth_hit',
  'adv_fire_cast',
  'adv_fire_hit',
  'adv_forge',
  'adv_guard',
  'adv_light_cast',
  'adv_light_hit',
  'adv_metal_cast',
  'adv_metal_hit',
  'adv_meteor',
  'adv_nature_cast',
  'adv_nature_hit',
  'adv_phoenix',
  'adv_pow',
  'adv_quake',
  'adv_roar',
  'adv_shield_break',
  'adv_stun',
  'adv_thunder_cast',
  'adv_thunder_hit',
  'adv_ult_cutin',
  'adv_void_cast',
  'adv_void_hit',
  'adv_water_cast',
  'adv_water_hit',
  'adv_wave',
  'adv_whale_song',
  'adv_whoosh',
  // Release 1.0, all synthesised by our own scripts: a loop per place, the work and news sounds, two weather loops.
  'music_plaza',
  'music_farm_own',
  'music_garden',
  'music_aquarium',
  'music_cloud',
  'music_adventure_camp',
  'music_explore',
  'music_explore_dark',
  'music_battle',
  'music_boss',
  'sfx_sow',
  'sfx_mill',
  'sfx_cast',
  'sfx_reel',
  'sfx_inject',
  'sfx_festival',
  'sfx_merchant',
  'amb_rain',
  'amb_wind',
] as const;
export type AudioKey = (typeof AUDIO_KEYS)[number];

/** The shared overlays and particles (art standard §3.1; fx_smoke: gift spawn, U06). */
export const FX_IDS = [
  'fx_sick',
  'fx_pregnant',
  'fx_zzz',
  'fx_heart',
  'fx_bubble',
  'fx_crumb',
  'fx_sparkle',
  'fx_coin',
  'fx_smoke',
] as const;
export type FxId = (typeof FX_IDS)[number];
/** Single sprites a care effect draws by itself (no burst recipe): the Aquarium's pellet and the shot. */
export const FX_SPRITE_IDS = ['fx_fish_pellet', 'fx_syringe'] as const;


export const TROUGH_PROP_ID = 'prop_feed_trough';
/** Pigs sleep in a cluster on the side of the walk area toward this prop (PL-1). */
export const PIG_HOUSE_PROP_ID = 'prop_pig_house';
export const ORDER_BOARD_PROP_ID = 'prop_order_board';
export const GIFT_PROP_ID = 'prop_gift_box'; // U06
/** Signed objects whose seasonal art has no painted sign: they get a text tag in season (SE-1). */
export const SEASON_UNSIGNED_IDS: readonly string[] = ['prop_water_well'];
export const SLEEP_FALLBACK_FX: FxId = 'fx_zzz'; // DECISIONS Q5

/** Icon of an item without a UI icon of its own: `item_corn` → `ui_item_corn`, `FOOD_PREMIUM` → `ui_item_food_premium`. */
export const itemArtId = (itemId: string): string => `ui_item_${itemId.replace(/^item_/, '').toLowerCase()}`;

/** DOM icons (spec §11.1 DOM layer: ui_*), by what they label. Resolved through the manifest. */
export const UI_ICON = {
  gold: 'ui_icon_gold',
  xp: 'ui_icon_xp',
  trough: 'ui_icon_trough',
  orders: 'ui_icon_order',
  collection: 'ui_icon_collection',
  hunger: 'ui_icon_hunger',
  cleanliness: 'ui_icon_cleanliness',
  health: 'ui_icon_health',
  happiness: 'ui_icon_happiness',
  growth: 'ui_icon_growth',
  feed: 'ui_btn_feed',
  clean: 'ui_btn_clean',
  cleanAll: 'ui_btn_clean_all',
  treat: 'ui_btn_heal',
  breed: 'ui_btn_breed',
  shop: 'ui_btn_shop',
  fillTrough: 'ui_btn_fill_trough',
  coin: 'ui_icon_coin',
  gem: 'ui_icon_gem',
  energy: 'ui_icon_energy',
  hub: 'ui_btn_hub',
  map: 'ui_btn_map',
  menu: 'ui_btn_menu',
  items: 'ui_btn_items',
} as const;
export type UiIcon = keyof typeof UI_ICON;

/** The Areas' shared HUD (decision 031): pills, the level star and the square buttons. */
export const AREA_HUD_ART = {
  coin: 'ui_icon_coin',
  star: 'ui_icon_star',
  plaza: 'ui_hud_hub',
  shop: 'ui_btn_shop',
  items: 'ui_hud_bag',
  menu: 'ui_hud_menu',
} as const;

/**
 * The round button that opens an Area's fold-away dock (ui-update-01). Stand-ins: ids that already exist, one per Area and all
 * different.
 */
export const DOCK_OPEN_ART = {
  garden: 'ui_dock_open_garden',
  cloud: 'ui_dock_open_cloud',
  aquarium: 'ui_dock_open_aquarium',
  farm: 'ui_dock_open_farm',
} as const;

/** Ambient life (spec §11.1 "clouds may drift slowly"): placements that drift or sway. */
export const AMBIENT_DRIFT_PREFIX = 'env_cloud_';
export const AMBIENT_SWAY_IDS: readonly string[] = ['env_trees_mid', 'env_ground_grass'];

/** Trough sprite states (environment catalogue §1). */
export const TROUGH_STATES = ['empty', 'half', 'full'] as const;
export type TroughState = (typeof TROUGH_STATES)[number];

/** Anchor names on the 512 x 512 pig canvas (art standard §5). */
export const ANCHOR_NAMES = [
  'head',
  'face',
  'body',
  'back',
  'hand_prop',
  'feet',
  'fx_above',
] as const;

export type AnchorName = (typeof ANCHOR_NAMES)[number];

/** Feet line of every pig canvas (art standard §4.1). */
export const PIG_FEET_Y = 0.82;

/** Default anchors when a pig has no `*.anchors.json` (art standard §5). */
export const DEFAULT_ANCHORS: Record<AnchorName, { x: number; y: number }> = {
  head: { x: 0.53, y: 0.25 },
  face: { x: 0.58, y: 0.31 },
  body: { x: 0.48, y: 0.5 },
  back: { x: 0.3, y: 0.46 },
  hand_prop: { x: 0.64, y: 0.61 },
  feet: { x: 0.5, y: PIG_FEET_Y },
  fx_above: { x: 0.5, y: 0.1 },
};
