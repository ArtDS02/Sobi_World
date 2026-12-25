// The accessibility section of the settings screen (GĐ13) and the exploration HUD's size row (explore-hud-minimal B5).
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { DEFAULT_DISPLAY } from '../../src/core/settings/settings';
import { renderDisplaySettings, type DisplayChoice } from '../../src/ui/components/displaySettings';
import { FakeEl, installFakeDocument } from './exploreHudDom';

beforeAll(installFakeDocument);

const choice = (hudScale: 80 | 100 | 120 = 100): DisplayChoice => ({ current: () => ({ ...DEFAULT_DISPLAY, hudScale }), choose: vi.fn(), saveFailed: () => false, subscribe: () => () => {} });

const walk = (e: FakeEl): FakeEl[] => [e, ...e.children.flatMap(walk)];
const row = (c: DisplayChoice) => walk(renderDisplaySettings(c)[0] as unknown as FakeEl).find((e) => e.dataset.setting === 'hudScale') ?? null;

describe('the HUD size row', () => {
  it('offers 80, 100 and 120 %, with the one in use checked', () => {
    const r = row(choice(120));
    expect(r).not.toBeNull();
    const radios = r!.all('role', 'radio');
    expect(radios.map((b) => b.getAttribute('data-value'))).toEqual(['80', '100', '120']);
    expect(radios.map((b) => b.getAttribute('aria-checked'))).toEqual(['false', 'false', 'true']);
  });
  it('chooses the number, not its text', () => {
    const c = choice();
    row(c)!.all('data-value', '80')[0]!.fire('click');
    expect(c.choose).toHaveBeenCalledWith('hudScale', 80);
  });
});
