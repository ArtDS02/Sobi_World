// One source of what blocks (docs/agent-loop/forest-3d/design.md §A "Một nguồn ô chặn", §D), at the plan level the geometry will be
// placed from: on all six Forest maps, with the gates shut (a fresh save: locked exits closed) and opened, (a) every tile the game
// blocks has a blocker kind AND something that shows it in that tile (a standing foot, water, a cliff, a prop / thing / decor / gate
// rectangle), and no walkable tile has a kind; (b) no standing foot (centre ± radius) touches a walkable tile.
import { describe, expect, it } from 'vitest';
import { MAPS, PROPS, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { blockedTiles, thingsOf } from '../../src/areas/adventure/logic/maps';
import { sceneryBlocks } from '../../src/areas/adventure/logic/scenery';
import { FOOT_KINDS, blockerPlan, marginTrees, placeFeet } from '../../src/areas/adventure/scene/diorama/blockers';
import { CONTRACTS, CONTRACT_IDS } from '../../src/areas/adventure/scene/diorama/contracts';
import { K, MARGIN, gridOf } from '../../src/areas/adventure/scene/diorama/field';

type Rect = { x: number; y: number; w: number; h: number };
const inside = (r: Rect, x: number, y: number) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;

/** The two states of a map's gates: shut as in a fresh save (locked exits closed), or every gate opened and every exit open. */
function states(map: AreaMap): { name: string; opened: Set<string>; closed: Rect[] }[] {
  return [
    { name: 'gates shut', opened: new Set(), closed: map.exits.filter((e) => !!e.lock).map((e) => ({ x: e.x, y: e.y, w: e.w, h: e.h })) },
    { name: 'gates open', opened: new Set(map.gates.map((g) => g.id)), closed: [] },
  ];
}

describe.each(CONTRACT_IDS)('geo blockers on %s', (id) => {
  const map = MAPS[id]!;
  const opts = { mix: CONTRACTS[id]!.trees, corrupt: CONTRACTS[id]!.corrupt };

  describe.each(states(map))('$name', ({ opened, closed }) => {
    const blocked = blockedTiles(map, opened, closed);
    const g = gridOf(map, opened, closed);
    const plan = blockerPlan(map, opened, closed, g);
    const feet = placeFeet(plan, opts);
    const footTiles = new Set(feet.map((f) => f.tile));
    const props: Rect[] = map.props.flatMap((p) => (PROPS[p.prop] ? [{ x: p.x, y: p.y, w: PROPS[p.prop]!.w, h: PROPS[p.prop]!.h }] : []));
    const things = thingsOf(map).filter((t) => t.kind !== 'exit' && !(t.kind === 'gate' && opened.has(t.id)));
    const gates = [...things.filter((t) => t.kind === 'gate'), ...closed];
    const decor = sceneryBlocks(map);

    it('gives a kind to every blocked tile and to no walkable one', () => {
      for (let i = 0; i < blocked.length; i += 1) expect(plan.kind[i] !== null, `tile ${i % map.cols},${Math.floor(i / map.cols)}`).toBe(blocked[i]);
    });

    it('shows something in every blocked tile', () => {
      plan.kind.forEach((k, i) => {
        if (!k) return;
        const x = i % map.cols;
        const y = Math.floor(i / map.cols);
        const c = map.terrain[y]?.[x];
        const shown =
          FOOT_KINDS.includes(k)
            ? footTiles.has(i)
            : k === 'water'
              ? c === '~'
              : k === 'fall'
                ? c === 'w'
                : k === 'cliff'
                  ? c === 'F' || g.kind[(y + MARGIN) * g.W + x + MARGIN] === K.rock
                  : k === 'prop'
                    ? props.some((r) => inside(r, x, y))
                    : k === 'decor'
                      ? decor.some((r) => inside(r, x, y))
                      : k === 'gate'
                        ? gates.some((r) => inside(r, x, y))
                        : things.some((r) => inside(r, x, y));
        expect(shown, `tile ${x},${y} (${k})`).toBe(true);
      });
    });

    it('stands no foot on a walkable tile (centre and ring)', () => {
      const isBlocked = (x: number, y: number) => x < 0 || y < 0 || x >= map.cols || y >= map.rows || blocked[Math.floor(y) * map.cols + Math.floor(x)]!;
      for (const f of [...feet, ...marginTrees(map, opts)])
        for (let k = -1; k < 16; k += 1) {
          const a = (k / 16) * Math.PI * 2;
          const [x, y] = k < 0 ? [f.x, f.z] : [f.x + Math.cos(a) * f.r, f.z + Math.sin(a) * f.r];
          expect(isBlocked(x, y), `${f.kind} at ${f.x.toFixed(2)},${f.z.toFixed(2)}`).toBe(true);
        }
    });
  });
});
