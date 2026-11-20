// What stands on the diorama's ground, built in one place (docs/agent-loop/forest-3d/design.md §A "Gắn vào"): the lilies, the woods
// (dressTrees), the things of the area with its foes and chests (dressThings) and the canopy over a hidden nook. The view calls
// `buildDressing` once per area and adds the parts in the order it always did. `geo` picks the code-built geometry: the woods, the
// open ground's grass and flowers and the lilies come from the object kit (geo/dressGeo.ts, geo/lilies.ts), the remaining cards of
// dressThings lose their see-through circle, the chests are the kit's 3D chest, and a hidden nook's canopy is the 3D roof
// (geo/canopyGeo.ts, fading by the leader's foot tile, variant A / B).
// The debug grid of what blocks (geo/blockGrid.ts, key G) is built here on demand, from the same blocker plan and feet as the woods.
import type * as THREE from 'three';
import type { AreaMap } from '../../logic/config/content';
import type { AdventureSceneState } from '../sceneState';
import type { ArtFn } from './artKit';
import { blockerPlan, placeFeet, type BlockerPlan, type Foot } from './blockers';
import { CanopyCover } from './canopyCover';
import type { CardUniforms } from './cards';
import type { SceneContract } from './contracts';
import { buildLilies } from './details';
import { dressThings, type Things } from './dressThings';
import { dressTrees } from './dressTrees';
import type { Grid } from './field';
import { blockGrid } from './geo/blockGrid';
import { CanopyGeo } from './geo/canopyGeo';
import { dressGeo } from './geo/dressGeo';
import { buildGeoLilies } from './geo/lilies';

export interface DressingOpts {
  u: CardUniforms;
  contract: SceneContract;
  /** Share of the particles and small things drawn (1 full, 0.55 light). */
  quality: number;
  light: boolean;
  blob: THREE.Texture;
  /** Ambient particle share of the host (default 1). */
  particles: number;
  opened: ReadonlySet<string>;
  closed: readonly { x: number; y: number; w: number; h: number }[];
  /** The code-built geometry (lab `?geo=1`). */
  geo: boolean;
  /** The fade of the geometry's hidden-nook canopy (A gone, B a veil; default A). */
  cover?: 'A' | 'B';
}

/** What hangs over a hidden nook and thins while the party is under it (the card canopy, or the 3D roof). */
export interface CoverLayer {
  readonly group: THREE.Group;
  update(party: { x: number; z: number }, dt: number): void;
  /** The roof's fade now (the 3D roof only; lab measurements). */
  readonly fadeNow?: number;
}

export interface Dressing {
  /** Lily pads (added with the ground and water). */
  lilies: THREE.Object3D[];
  trees: THREE.Group;
  things: Things;
  cover: CoverLayer | null;
  /** The blocker plan the woods were placed from (the debug grid reads it). */
  plan: BlockerPlan;
  /** The geometry's feet (its ferns, logs, mushroom stumps), null with the cards (the grid places the cards' own). */
  feet: Foot[] | null;
}

export async function buildDressing(art: ArtFn, map: AreaMap, g: Grid, s: AdventureSceneState, o: DressingOpts): Promise<Dressing> {
  const c = o.contract;
  const plan = blockerPlan(map, o.opened, o.closed, g);
  const lilies = c.lilies === false ? [] : [o.geo ? buildGeoLilies(g, o.u, o.light) : buildLilies(g)];
  const woods = o.geo ? dressGeo(plan, map, g, o.u, c, o.light) : null;
  const trees = woods?.group ?? (await dressTrees(art, plan, map, g, o.u, c, o.light));
  const things = await dressThings(art, map, g, o.u, o.quality, o.blob, s, { reeds: c.reeds, deviceScale: c.deviceScale, inkPools: c.accent === 'corruptionInk', spore: o.particles, barrier: c.barrier, plateau: (c.rise ?? 1) > 1, geo: o.geo });
  const cover = o.geo ? CanopyGeo.build(map, g, o.u, o.cover ?? 'A', o.light) : c.accent === 'spores' ? await CanopyCover.build(art, map, g, o.u) : null;
  return { lilies, trees, things, cover, plan, feet: woods?.feet.filter((f) => f.tile >= 0) ?? null };
}

/** The debug grid of `d`'s blocker plan with the feet of its woods (hidden until shown). */
export function blockGridOf(d: Pick<Dressing, 'plan' | 'feet'>, g: Grid, c: SceneContract): THREE.Group {
  return blockGrid(d.plan, d.feet ?? placeFeet(d.plan, { mix: c.trees, corrupt: c.corrupt }), g);
}
