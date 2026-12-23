// The layered map can open without the classic view ever drawing: the glow behind corrupted groups has to be there on its own.
// Missing, it showed as a dark box under every boss.
import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: {}, GameObjects: { Components: { TransformMatrix: class {} }, Image: class {} } }));
vi.mock('../../src/areas/adventure/scene/map2d/packImage', () => ({ packImage: () => ({}) }));

import type { AreaMap } from '../../src/areas/adventure/logic/config/content';
import type { Pack } from '../../src/areas/adventure/logic/map2d/pack';
import { ObjectLayer } from '../../src/areas/adventure/scene/map2d/objectLayer';

function sceneWith(existing: string[]) {
  const made = new Set(existing);
  const stops: string[] = [];
  const createCanvas = vi.fn((key: string) => {
    made.add(key);
    const gradient = { addColorStop: (_at: number, color: string) => stops.push(color) };
    const context = { createRadialGradient: () => gradient, fillRect: () => undefined, fillStyle: null };
    return { getContext: () => context, context, refresh: () => undefined };
  });
  return { scene: { textures: { exists: (key: string) => made.has(key), createCanvas } }, made, createCanvas, stops };
}

const map = { tile: 40, groups: [], chests: [], nodes: [], gates: [], puzzles: [], springs: [], npcs: [], lore: [], exits: [], covers: [], spawns: [], portal: { x: 0, y: 0 } } as unknown as AreaMap;

describe('ObjectLayer', () => {
  it('makes the glow of corrupted groups when the classic view has not', () => {
    const { scene, made, stops } = sceneWith([]);
    new ObjectLayer(scene as never, map, {} as Pack);
    expect(made.has('adv-fx-blob')).toBe(true);
    expect(stops.length).toBeGreaterThan(1);
  });

  it('keeps the one that is there', () => {
    const { scene, createCanvas } = sceneWith(['adv-fx-blob']);
    new ObjectLayer(scene as never, map, {} as Pack);
    expect(createCanvas).not.toHaveBeenCalled();
  });
});
