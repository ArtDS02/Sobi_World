// The lobby's use of the environment kit (ui/world/env): the island is the land, the lamps, the house, the barn and the doors shine
// from dusk, trees and flowers bend in the wind.
import type * as Phaser from 'phaser';
import { EnvKit, type LampKind } from '../../../ui/world/env/envKit';
import type { WorldHost } from '../../../ui/world/host';
import type { DrawnPlacement } from './PlazaAmbient';
import { PLAZA_VIEW } from './plazaView';

interface Light { u: number; v: number; r: number; color?: number; strength?: number; kind?: LampKind }

/** Lit places of each art, as shares of its picture; `r` in design px. */
const LIGHTS: Record<string, readonly Light[]> = {
  prop_plaza_lamp: [{ u: 0.5, v: 0.17, r: 190, strength: 0.72 }],
  prop_main_house: [{ u: 0.32, v: 0.62, r: 120, kind: 'window' }, { u: 0.68, v: 0.66, r: 150, kind: 'window', strength: 0.85 }],
  prop_farm_yard: [{ u: 0.6, v: 0.52, r: 210, strength: 0.8 }],
  prop_portal_gate: [{ u: 0.5, v: 0.45, r: 230, color: 0xb884ff, strength: 0.85, kind: 'steady' }],
  prop_sea_dock: [{ u: 0.5, v: 0.5, r: 160, color: 0x8fe9ff, strength: 0.8, kind: 'steady' }],
  prop_garden_gate: [{ u: 0.5, v: 0.6, r: 190, color: 0xffd2a0, strength: 0.7 }],
  prop_sky_tree: [{ u: 0.45, v: 0.4, r: 210, color: 0xc4ffb0, strength: 0.6, kind: 'steady' }],
  // A soft light on each door's name, so it stays easy to read.
  prop_plaza_sign: [{ u: 0.5, v: 0.3, r: 84, color: 0xffe9c8, strength: 0.5, kind: 'steady' }],
  prop_order_board: [{ u: 0.5, v: 0.4, r: 95, strength: 0.6 }],
};

/** How easily each plant bends. */
const SUPPLE: Record<string, number> = { prop_plaza_tree_round: 0.34, prop_plaza_tree_pine: 0.3, prop_plaza_bush: 0.5, prop_plaza_flowerbed: 0.8 };

export function dressPlaza(scene: Phaser.Scene, host: WorldHost, drawn: readonly DrawnPlacement[]): EnvKit {
  const kit = new EnvKit(scene, {
    read: () => host.env(),
    motion: () => ({ mode: host.effects(), still: host.reduceMotion() }),
    ground: { top: 205, bottom: 900 },
    island: { x: 1000, y: 520, rx: 890, ry: 345 },
    groundDepth: PLAZA_VIEW.groundDepth + 1,
    litterDepth: 80_000,
    moon: { x: 742, y: -14, r: 26 },
    rainbow: { x: 760, y: 560, r: 500 },
    // The season's painting already lies under snow; the kit only adds what falls now.
    tunePieces: (p, env) => ({ ...p, frost: p.frost * (env.season === 'winter' ? 0.35 : 1) }),
  });
  for (const { p, art, img, bounds: b } of drawn) {
    // The layout's `glow` marks what shines as a street lamp does.
    for (const l of LIGHTS[p.glow ? 'prop_plaza_lamp' : art] ?? []) kit.lamp({ ...l, x: b.x + b.width * l.u, y: b.y + b.height * l.v });
    const supple = SUPPLE[art];
    if (supple) kit.sway(img, supple);
  }
  return kit;
}
