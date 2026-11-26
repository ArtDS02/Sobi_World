// Click-through guard: the DOM UI lies over the one canvas every Area draws on. With Phaser's default `input.windowEvents`
// a press on a DOM button also reached the scene under it (Aquarium: "Mở rộng ô" opened the fishing pier, which sits
// behind the side menu).
import { describe, expect, it, vi } from 'vitest';
import { FARM_LAYOUT } from '../../src/areas/farm/scene/config/layout';
import { phaserConfig } from '../../src/areas/farm/scene/config/phaser';

vi.mock('phaser', () => ({ AUTO: 0, Scale: { NONE: 0 } }));

describe('canvas input', () => {
  it('takes presses from the canvas only, never from the DOM UI over it', () => {
    const config = phaserConfig({} as HTMLElement, FARM_LAYOUT, []);
    expect(config.input).toMatchObject({ windowEvents: false });
  });
});
