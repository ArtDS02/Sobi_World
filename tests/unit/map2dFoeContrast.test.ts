import { describe, expect, it } from 'vitest';
import { CLEAR, contrastOf, hasHalos, haloOf, type Rgb } from '../../src/areas/adventure/logic/map2d/foeContrast';
import atlas from '../../content/adventure/maps.json';

const PINK_SOIL: Rgb = [0.6, 0.36, 0.4];
const PURPLE_MOTH: Rgb = [0.49, 0.31, 0.42];
const BLUE_WRAITH: Rgb = [0.33, 0.34, 0.45];

describe('the light behind a creature that sinks into the ground', () => {
  it('goes to a purple one on pink soil, not to a blue one', () => {
    expect(haloOf(PURPLE_MOTH, PINK_SOIL)).not.toBeNull();
    expect(haloOf(BLUE_WRAITH, PINK_SOIL)).toBeNull();
  });

  it('is paler than the ground and stronger the closer the two are', () => {
    const same = haloOf(PINK_SOIL, PINK_SOIL)!;
    same.color.forEach((v, i) => expect(v).toBeGreaterThan(PINK_SOIL[i]!));
    expect(same.alpha).toBeGreaterThan(haloOf([0.45, 0.32, 0.4], PINK_SOIL)!.alpha);
    expect(contrastOf(PINK_SOIL, PINK_SOIL)).toBe(0);
    expect(contrastOf(BLUE_WRAITH, PINK_SOIL)).toBeGreaterThan(CLEAR);
  });

  it('is kept to the two regions, and both exist', () => {
    const zones = new Set(atlas.maps.map((m) => m.zoneId).filter(hasHalos));
    expect([...zones].sort()).toEqual(['zone_ruins', 'zone_sleepless']);
  });
});
