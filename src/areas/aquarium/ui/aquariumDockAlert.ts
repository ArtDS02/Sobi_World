// The red dot on the Aquarium's dock button: the tank wants a look. Pure; unit-tested.

/** The same lines the scene's hungry mark and the away summary use: a fish below 30 is hungry, water below 35 is dirty. */
export const HUNGRY_BELOW = 30;
export const DIRTY_BELOW = 35;

export interface AquariumDockFacts {
  fish: readonly { hunger: number }[];
  water: number;
  scales: number;
}

/** True when a fish is hungry, the water is dirty, or fish scales wait to be collected. */
export const aquariumDockAlert = (f: AquariumDockFacts): boolean =>
  f.fish.some((x) => x.hunger < HUNGRY_BELOW) || f.water < DIRTY_BELOW || f.scales > 0;
