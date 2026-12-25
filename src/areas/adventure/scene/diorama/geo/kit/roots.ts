// The lookdev bark and roots of the woods' trees (docs/agent-loop/forest-3d/design5-lookdev.md §A3): the measured bark's two tones
// and 3–5 bent roots splaying from a trunk's foot into the ground. Pure geometry; the same seed gives the same vertices.
import * as THREE from 'three';
import { BARK_LOOK } from './crownTones';
import { between, limb, lin, mix, part, type Part, type Rng } from './shape';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** The lookdev bark (design5 §A3: two tones measured on the L1 / L2 trunks), lighter facing up and toward the sun's side. */
export const lookBark = (_p: THREE.Vector3, n: THREE.Vector3) => mix(lin(BARK_LOOK[1]), lin(BARK_LOOK[0]), 0.1 + 0.5 * n.y + 0.8 * -n.x);

/**
 * 3–5 roots splaying from the trunk's foot into the ground (design5 §A3, C1b-3a v2: the flare alone read as a straight tube): each
 * a bent limb from up the trunk, over a knee, to a tip sunk a little into the ground RootReach × the trunk's radius out (0.4–0.6 of
 * a tile on an oak), so the foot spans 1.8–2.6 × the trunk's middle.
 */
export const ROOT_REACH: readonly [number, number] = [1.4, 1.75];
export function roots(r: Rng, rTop: number): Part[] {
  const n = 3 + Math.floor(r() * 3);
  const turn = r() * Math.PI * 2;
  const out: Part[] = [];
  for (let k = 0; k < n; k += 1) {
    const a = turn + (k / n) * Math.PI * 2 + between(r, -0.35, 0.35);
    const d = V(Math.cos(a), 0, Math.sin(a));
    const reach = rTop * between(r, ...ROOT_REACH);
    const from = d.clone().multiplyScalar(rTop * 0.35).setY(rTop * between(r, 1.3, 1.7));
    const knee = d.clone().multiplyScalar(rTop * 1.05).setY(rTop * 0.4);
    // The tip stays thick, its end at the ground line (C1b-3a v3: a thin tip read as a pointed fin): a round root end.
    const tip = d.clone().multiplyScalar(rTop + reach).setY(rTop * 0.26);
    out.push(part(limb(from, knee, rTop * 0.5, rTop * 0.4, 8), lookBark), part(limb(knee, tip, rTop * 0.4, rTop * 0.24, 8), lookBark));
  }
  return out;
}
