// What the exploration HUD decides, as plain data (no DOM; explore-hud-minimal design §A): which pieces of the shared Area HUD show, the
// colour a pig's health ring takes, and when the wallet's chip is lit (the chip stands in for the coin pill the exploration screen no
// longer has). Pure: the timers and the DOM are in exploreHudFx.ts.

/** How long the chip of coins just received stays on screen (ms). */
export const CHIP_MS = 3000;

export type HpTone = 'high' | 'mid' | 'low';

/** The health ring: above 50% green, 25–50% orange, below 25% red. */
export const hpTone = (percent: number): HpTone => (percent > 50 ? 'high' : percent >= 25 ? 'mid' : 'low');

/** The shared Area HUD's pieces on each screen: the exploration screen has no wallet pill (the chip shows what comes in) and no nav (its Menu holds the way out), the fight has no nav. */
export function hudSections(exploring: boolean, inBattle: boolean): { pills: boolean; nav: boolean } {
  return { pills: !exploring, nav: !inBattle && !exploring };
}

export interface CoinTrack {
  /** The wallet as the exploration screen last saw it (null: no trip is being watched). */
  base: number | null;
  /** Coins that came in since (0 when none). */
  gain: number;
}

/**
 * Watches the wallet across the renders of one trip. Coins that arrive while the map is on screen, or while a fight or the Rift's
 * card hid it (the win's reward), light the chip when the map is back; a trip that is starting, a wallet that went down or the Adventure
 * being off screen light nothing.
 */
export function coinTrack(base: number | null, coins: number, watching: boolean, exploring: boolean): CoinTrack {
  if (!watching || base === null) return { base: watching ? coins : null, gain: 0 };
  if (!exploring) return { base, gain: 0 };
  return { base: coins, gain: Math.max(0, coins - base) };
}

export interface CoinChip {
  /** All that came in while the chip was lit. */
  gain: number;
  /** The wallet now. */
  total: number;
}

/** A new receipt joins the chip that is lit (the sum grows, the wallet is the latest). */
export const chipAdd = (chip: CoinChip | null, gain: number, total: number): CoinChip => ({ gain: (chip?.gain ?? 0) + gain, total });

/** The Menu's entries, in order: the bag, the way out to the plaza (never one click from the HUD), the settings and save. */
export const HUD_MENU_ITEMS = ['items', 'plaza', 'settings'] as const;
export type HudMenuId = (typeof HUD_MENU_ITEMS)[number];

/** What each Menu entry does: open a panel of the shell, or leave the Area. */
export const hudMenuTarget = (id: HudMenuId): { panel: 'inventory' | 'menu' } | 'leave' => (id === 'items' ? { panel: 'inventory' } : id === 'settings' ? { panel: 'menu' } : 'leave');

/** An open Menu closes on Esc, and on a press that is neither on its list nor on its own button. */
export const closesMenu = (e: { type: 'key'; code: string } | { type: 'press'; inside: boolean }): boolean => (e.type === 'key' ? e.code === 'Escape' : !e.inside);
