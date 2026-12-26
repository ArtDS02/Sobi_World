// Autumn and winter for what stands on the lobby's island (update 1.1), made from each picture itself (seasons.ts):
//   npx tsx scripts/art/plaza/props.ts   ->  public/assets/<section>/<id>_autumn.png, <id>_winter.png
import { existsSync } from 'node:fs';
import { load, save } from './px';
import { autumn, winter, type AutumnLook, type WinterLook } from './seasons';

const A = 'public/assets/';
/** `cap`: depth of the snow under each upper outline, in the picture's own px. */
const PROPS: Record<string, { autumn?: AutumnLook; winter?: WinterLook }> = {
  'props/prop_plaza_tree_round': { autumn: { turn: 1.5, rust: 1.1 }, winter: { ground: 0.25, cap: 0.09 } },
  'props/prop_plaza_tree_pine': { autumn: { turn: 0.25, rust: 0 }, winter: { ground: 0.2, cap: 0.06 } },
  'props/prop_plaza_bush': { autumn: { turn: 1.3, rust: 0.8 }, winter: { ground: 0.3, cap: 0.13 } },
  'props/prop_plaza_flowerbed': { autumn: { turn: 0.7, rust: 0.2 }, winter: { ground: 0.45, cap: 0.08 } },
  'props/prop_plaza_planter': { autumn: { turn: 0.7, rust: 0.3 }, winter: { ground: 0.4, cap: 0.08 } },
  'props/prop_plaza_bench': { winter: { ground: 0, cap: 0.05 } },
  'props/prop_plaza_rock': { winter: { ground: 0.4, cap: 0.16 } },
  'props/prop_plaza_sign': { winter: { ground: 0, cap: 0.035 } },
  'props/prop_plaza_lamp': { winter: { ground: 0, cap: 0.018 } },
  'props/prop_fountain': { winter: { ground: 0, cap: 0.035 } },
  'buildings/prop_main_house': { winter: { ground: 0.5, earth: 0.15, cap: 0.06 } },
  'buildings/prop_portal_gate': { winter: { ground: 0.2, cap: 0.04 } },
  'buildings/prop_sky_tree': { autumn: { turn: 0.4, rust: 0.1 }, winter: { ground: 0.2, cap: 0.03 } },
  'buildings/prop_garden_gate': { autumn: { turn: 0.6, rust: 0.3 }, winter: { ground: 0.3, cap: 0.035 } },
  'buildings/prop_farm_yard': { autumn: { turn: 0.55, rust: 0.15 }, winter: { ground: 0.95, earth: 0.12, cap: 0.032 } },
  'buildings/prop_sea_dock': { winter: { ground: 0, cap: 0.03 } },
};

for (const [path, looks] of Object.entries(PROPS)) {
  if (!existsSync(`${A}${path}.png`)) { console.log('missing', path); continue; }
  const p = load(`${A}${path}.png`);
  if (looks.autumn) save(autumn(p, looks.autumn), `${A}${path}_autumn.png`);
  if (looks.winter) save(winter(p, { ...looks.winter, cap: Math.round(looks.winter.cap * p.h) }), `${A}${path}_winter.png`);
}
