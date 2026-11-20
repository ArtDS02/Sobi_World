// What stands on the diorama's ground, built in one place (docs/agent-loop/forest-3d/design.md §A "Gắn vào"): the lilies, the woods
// (dressTrees), the things of the area with its foes and chests (dressThings) and the canopy over a hidden nook. The view calls
// `buildDressing` once per area and adds the parts in the order it always did. `geo` picks the code-built geometry: until its object
// kit exists (U2/U3) it keeps the card dressing and adds the toon probe spheres (geo/probe.ts) for the lab's measurements.
// The debug grid of what blocks (geo/blockGrid.ts, key G) is built here on demand, from the same blocker plan as the woods.
import type * as THREE from 'three';
import type { AreaMap } from '../../logic/config/content';
import type { AdventureSceneState } from '../sceneState';
import type { ArtFn } from './artKit';
import { blockerPlan, placeFeet, type BlockerPlan } from './blockers';
import { CanopyCover } from './canopyCover';
import type { CardUniforms } from './cards';
import type { SceneContract } from './contracts';
import { buildLilies } from './details';
import { dressThings, type Things } from './dressThings';
import { dressTrees } from './dressTrees';
import type { Grid } from './field';
import { blockGrid } from './geo/blockGrid';
import { toonProbe } from './geo/probe';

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
}

export interface Dressing {
  /** Lily pads (added with the ground and water). */
  lilies: THREE.Object3D[];
  trees: THREE.Group;
  things: Things;
  cover: CanopyCover | null;
  /** Lab only: the toon probe (geo), null without geo. */
  probe: THREE.Group | null;
  /** The blocker plan the woods were placed from (the debug grid reads it). */
  plan: BlockerPlan;
}

export async function buildDressing(art: ArtFn, map: AreaMap, g: Grid, s: AdventureSceneState, o: DressingOpts): Promise<Dressing> {
  const c = o.contract;
  const plan = blockerPlan(map, o.opened, o.closed, g);
  const lilies = c.lilies === false ? [] : [buildLilies(g)];
  const trees = await dressTrees(art, plan, map, g, o.u, c, o.light);
  const things = await dressThings(art, map, g, o.u, o.quality, o.blob, s, { reeds: c.reeds, deviceScale: c.deviceScale, inkPools: c.accent === 'corruptionInk', spore: o.particles, barrier: c.barrier, plateau: (c.rise ?? 1) > 1 });
  const cover = c.accent === 'spores' ? await CanopyCover.build(art, map, g, o.u) : null;
  return { lilies, trees, things, cover, probe: o.geo ? toonProbe(g, o.u) : null, plan };
}

/** The debug grid of `d`'s blocker plan with the feet of its woods (hidden until shown). */
export function blockGridOf(d: Pick<Dressing, 'plan'>, g: Grid, c: SceneContract): THREE.Group {
  return blockGrid(d.plan, placeFeet(d.plan, { mix: c.trees, corrupt: c.corrupt }), g);
}
