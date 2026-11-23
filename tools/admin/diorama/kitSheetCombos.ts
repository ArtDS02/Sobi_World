// The kit sheets' contents (docs/agent-loop/forest-3d/design4.md §A4): per sheet the kinds shown (every variant in a row) and the
// combination cells — pairs set up as in a real scene under the game's sun, each naming the object that throws its shadow (`caster`)
// and the one that takes it (`receiver`), and which of the two stands in front on screen (the larger z). The sun shines from the
// north-west (geo/light.ts), so a shadow falls toward +x, +z: a receiver stands south-east of its caster. Tooling only.
import type { Kind } from '../../../src/areas/adventure/scene/diorama/geo/kit/variants';

export interface ComboItem {
  kind: Kind;
  v: number;
  /** Foot, tiles (the combination is centred on the origin when drawn). */
  x: number;
  z: number;
}

export interface Combo {
  name: string;
  items: readonly ComboItem[];
  /** Index of the object casting the shadow / taking it. */
  caster: number;
  receiver: number;
}

export interface SheetDef {
  kinds: readonly Kind[];
  combos: readonly Combo[];
}

const pair = (name: string, a: ComboItem, b: ComboItem): Combo => ({ name, items: [a, b], caster: 0, receiver: 1 });

export const SHEETS: Readonly<Record<string, SheetDef>> = {
  C1: {
    kinds: ['oak', 'grove', 'canopy', 'pine', 'bush'],
    combos: [
      pair('oak+bush', { kind: 'oak', v: 0, x: 0, z: 0 }, { kind: 'bush', v: 1, x: 0.9, z: 1.2 }),
      pair('grove+oak', { kind: 'grove', v: 0, x: 0, z: 0 }, { kind: 'oak', v: 1, x: 1.3, z: 1.5 }),
      pair('pine+bush', { kind: 'pine', v: 1, x: 0, z: 0 }, { kind: 'bush', v: 0, x: 0.8, z: 1.1 }),
      pair('canopy+bush', { kind: 'canopy', v: 0, x: 0, z: 0 }, { kind: 'bush', v: 2, x: 0.7, z: 1.0 }),
      pair('oak+oak', { kind: 'oak', v: 2, x: 0, z: 0 }, { kind: 'oak', v: 3, x: 1.2, z: 1.4 }),
      pair('grove+bush', { kind: 'grove', v: 1, x: 0, z: 0 }, { kind: 'bush', v: 3, x: 0.8, z: 1.0 }),
      pair('grove+canopy', { kind: 'grove', v: 2, x: 0, z: 0 }, { kind: 'canopy', v: 1, x: 1.0, z: 1.2 }),
    ],
  },
};
