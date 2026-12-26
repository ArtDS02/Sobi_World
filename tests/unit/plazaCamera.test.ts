import { describe, expect, it } from 'vitest';
import layoutJson from '../../content/plaza/layout.json';
import { plazaCamera, PLAZA_SAFE } from '../../src/areas/plaza/scene/plazaCamera';

const art = layoutJson.backdrop.at;

describe('the lobby fills every window (S1)', () => {
  for (const [w, h] of [[1917, 1004], [1920, 1080], [2560, 1080], [3440, 1440], [1280, 720], [1024, 768]] as const)
    it(`${w}x${h}: only painting, and every door and sign in view`, () => {
      const { zoom, view } = plazaCamera(w, h, art);
      expect(view.width * zoom).toBeCloseTo(w);
      expect(view.height * zoom).toBeCloseTo(h);
      expect(view.x).toBeGreaterThanOrEqual(art.x - 0.01);
      expect(view.y).toBeGreaterThanOrEqual(art.y - 0.01);
      expect(view.x + view.width).toBeLessThanOrEqual(art.x + art.width + 0.01);
      expect(view.y + view.height).toBeLessThanOrEqual(art.y + art.height + 0.01);
      expect(view.x).toBeLessThanOrEqual(PLAZA_SAFE.x + 0.01);
      expect(view.y).toBeLessThanOrEqual(PLAZA_SAFE.y + 0.01);
      expect(view.x + view.width).toBeGreaterThanOrEqual(PLAZA_SAFE.x + PLAZA_SAFE.width - 0.01);
      expect(view.y + view.height).toBeGreaterThanOrEqual(PLAZA_SAFE.y + PLAZA_SAFE.height - 0.01);
    });
});
