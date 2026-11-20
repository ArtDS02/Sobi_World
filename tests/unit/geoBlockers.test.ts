// One source of what blocks (docs/agent-loop/forest-3d/design.md §A "Một nguồn ô chặn", §D), at the plan level the geometry will be
// placed from: on all six Forest maps, with the gates shut (a fresh save: locked exits closed) and opened, (a) every tile the game
// blocks has a blocker kind AND something that shows it in that tile (a standing foot, water, a cliff, a prop / thing / decor / gate
// rectangle), and no walkable tile has a kind; (b) no standing foot (centre ± radius) touches a walkable tile. The same contract on
// the geometry's own objects (geo/dressGeo.ts: its ferns, logs and mushroom stumps, after the placement rules): (a) every wooded tile
// shows a blocking object standing in it, (b) no blocking object's foot ring (a log's two ends too) touches a walkable tile, and
// only decoration ≤ 0.3 tall stands on a walkable one.
import { describe, expect, it } from 'vitest';
import { MAPS, PROPS, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { blockedTiles, thingsOf } from '../../src/areas/adventure/logic/maps';
import { sceneryBlocks } from '../../src/areas/adventure/logic/scenery';
import { FOOT_KINDS, blockerPlan, marginTrees, placeFeet } from '../../src/areas/adventure/scene/diorama/blockers';
import { geoPlaces } from '../../src/areas/adventure/scene/diorama/geo/dressGeo';
import { DECOR_TOP } from '../../src/areas/adventure/scene/diorama/geo/placeRules';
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

    const geo = geoPlaces(plan, map, g, CONTRACTS[id]!);
    const isBlocked = (x: number, y: number) => x < 0 || y < 0 || x >= map.cols || y >= map.rows || blocked[Math.floor(y) * map.cols + Math.floor(x)]!;

    it('geo: shows a blocking object in every wooded tile, and only there', () => {
      const shown = new Set(geo.placed.filter((p) => p.r > 0 && p.tile >= 0 && p.size > 0).map((p) => p.tile));
      plan.kind.forEach((k, i) => {
        if (k && FOOT_KINDS.includes(k)) expect(shown.has(i), `tile ${i % map.cols},${Math.floor(i / map.cols)} (${k})`).toBe(true);
      });
      for (const t of shown) expect(blocked[t], `tile ${t % map.cols},${Math.floor(t / map.cols)}`).toBe(true);
    });

    it('geo: stands no blocking foot on a walkable tile, and nothing but low decoration', () => {
      const byFoot = new Map(geo.feet.map((f) => [`${f.x},${f.z}`, f]));
      for (const p of geo.placed) {
        if (p.r === 0) {
          expect(p.top, `${p.kind} at ${p.x.toFixed(2)},${p.z.toFixed(2)}`).toBeLessThanOrEqual(DECOR_TOP + 1e-9);
          continue;
        }
        const long = (byFoot.get(`${p.x},${p.z}`)?.long ?? 0) * p.size;
        const ring = [...Array.from({ length: 17 }, (_, k) => (k === 16 ? [p.x, p.z] : [p.x + Math.cos((k / 16) * Math.PI * 2) * p.r, p.z + Math.sin((k / 16) * Math.PI * 2) * p.r])), [p.x - long, p.z], [p.x + long, p.z]];
        for (const [x, y] of ring) expect(isBlocked(x!, y!), `${p.kind} at ${p.x.toFixed(2)},${p.z.toFixed(2)}`).toBe(true);
      }
    });

    it('stands no foot on a walkable tile (centre and ring)', () => {
      for (const f of [...feet, ...marginTrees(map, opts)])
        for (let k = -1; k < 16; k += 1) {
          const a = (k / 16) * Math.PI * 2;
          const [x, y] = k < 0 ? [f.x, f.z] : [f.x + Math.cos(a) * f.r, f.z + Math.sin(a) * f.r];
          expect(isBlocked(x, y), `${f.kind} at ${f.x.toFixed(2)},${f.z.toFixed(2)}`).toBe(true);
        }
    });
  });
});
