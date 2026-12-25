// The look of an area before and after its zone's boss has fallen (decision 104 §3): a faint violet veil and the pack's baked stain
// while corrupted; both gone and a light fresh lift once cleansed. Read from the corruption the scene already gets (it drops a
// step once purified, logic/foes.ts `areaCorruption`), so nothing new is saved. Pure.

/** The change plays over this long on the first look after the boss (ms). */
export const PURIFY_REVEAL_MS = 1500;
/** The veil is painted over the picture with a colour of middle brightness, so it shifts the hue more than it darkens. */
export const VEIL = { color: 0x8a5cc4, alpha: 0.1 } as const;
/** Added to the picture (ADD blend): a warm, slightly green light that keeps the contrast. */
export const FRESH_COLOR = 0x0e1008;

export const isPurified = (ownCorruption: number, corruptionNow: number): boolean => corruptionNow < ownCorruption;

/** Areas drawn corrupted since the game started: the next look at one of them cleansed plays the change once. */
const seenCorrupted = new Set<string>();

/** Where the change starts on the first frame of an area: 0 corrupted, 1 cleansed. `still`: reduced motion, no change plays. */
export function firstLook(mapId: string, purified: boolean, still: boolean): number {
  if (!purified) {
    seenCorrupted.add(mapId);
    return 0;
  }
  const change = seenCorrupted.delete(mapId) && !still;
  return change ? 0 : 1;
}

export function revealStepTo(k: number, purified: boolean, dtMs: number, still: boolean): number {
  const to = purified ? 1 : 0;
  if (still) return to;
  // The hair over keeps a sum of equal steps from stopping just short of the end.
  const step = dtMs / PURIFY_REVEAL_MS + 1e-9;
  return purified ? Math.min(to, k + step) : Math.max(to, k - step);
}

/** Alphas of the veil, the baked stain and the fresh light at `k`. */
export const purifyAlphas = (k: number): { veil: number; stain: number; fresh: number } => ({ veil: VEIL.alpha * (1 - k), stain: 1 - k, fresh: k });
