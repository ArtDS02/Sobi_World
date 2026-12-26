// The cloud tier on screen (decision 023, 028): presentation state, never saved. The scene sets it; the name pill of the HUD shows it
// and asks the scene for the next one; the bulk buttons act on it. -1 = the scene has not drawn yet (the buttons then use the highest owned tier).
let tier = -1;
const listeners = new Set<() => void>();

export const viewedTier = (): number => tier;

export function setViewedTier(next: number): void {
  if (next === tier) return;
  tier = next;
  for (const l of listeners) l();
}

/** Calls `l` on every change; returns the unsubscribe. */
export function onViewedTier(l: () => void): () => void {
  listeners.add(l);
  return () => void listeners.delete(l);
}

let stepper: ((dir: -1 | 1) => void) | null = null;

/** The scene says how a tier is changed (it plays the pass through the clouds); null when it is gone. */
export function setTierStepper(next: ((dir: -1 | 1) => void) | null): void {
  stepper = next;
}

/** One tier up (+1) or down (-1), if the scene is there to show it. */
export const stepTier = (dir: -1 | 1): void => stepper?.(dir);
