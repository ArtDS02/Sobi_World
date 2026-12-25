// The kinds of player the bot can be, and what an action costs in played time. The numbers are assumptions of the bot, not game
// data: they are printed with the long run's report so a reader can judge them.

export type StyleId = 'careful' | 'average' | 'careless';

export interface Style {
  id: StyleId;
  /** Combat animals kept (three go on a trip; the rest rest and take the next one). */
  fighters: number;
  /** Levels over a zone's lowest before it tries to push there; under 0 = picks fights it should not. */
  margin: number;
  /** Levels added to that wish after each lost trip in the zone (a player who learns). */
  caution: number;
  /** Normal groups fought per area on a walk. */
  normals: number;
  /** Goes home under this share of the team's HP (0 = never). */
  retreat: number;
  /** Drinks healing potions in a battle (buys them when rich), and Battle potions against a boss. */
  potions: boolean;
  /** Buys experience books when the team is too low and it holds more coins than this (null = never). */
  tomeCushion: number | null;
  /** Makes experience books and potions at the Forge out of its materials. */
  forges: boolean;
  /** Uses the quick trip (sweep) through cleared zones. */
  sweeps: boolean;
  /** Visits side areas for their chests and sub-bosses. */
  sides: boolean;
  /** Fights sub-bosses and specials without looking at the team's level. */
  reckless: boolean;
  /** Share of sessions missed. */
  skip: number;
  /** Share of sessions in which gear, skills and technologies are forgotten. */
  forgets: number;
}

export const STYLES: Record<StyleId, Style> = {
  careful: { id: 'careful', fighters: 6, margin: 2, caution: 2, normals: 8, retreat: 0.35, potions: true, tomeCushion: 20_000, forges: true, sweeps: true, sides: true, reckless: false, skip: 0, forgets: 0 },
  average: { id: 'average', fighters: 4, margin: 0, caution: 1, normals: 6, retreat: 0.25, potions: true, tomeCushion: 40_000, forges: true, sweeps: true, sides: true, reckless: false, skip: 0.1, forgets: 0.1 },
  careless: { id: 'careless', fighters: 3, margin: -4, caution: 0, normals: 99, retreat: 0, potions: false, tomeCushion: null, forges: false, sweeps: false, sides: false, reckless: true, skip: 0.35, forgets: 0.5 },
};

/** Seconds of play each thing takes. */
export const TIME_COST = {
  /** Farm, Garden, Aquarium and Cloud chores of one 20-minute round. */
  chores: 300,
  /** Picking a team, rations and gear, then reading the summary. */
  tripMenus: 40,
  /** Walking one area. */
  area: 45,
  /** A chest, a spot, a gate, a spring. */
  thing: 5,
  /** A weak group beaten at once. */
  quickBattle: 5,
  /** A played battle: a fixed part and each of its rounds. */
  battle: 10,
  battleRound: 6,
  /** A quick trip through a cleared zone. */
  sweep: 30,
} as const;
