// The exploration HUD's passing pieces (explore-hud-minimal B1): the chip of coins that just came in is lit 3000 ms, adds up while lit, and
// stays dark for a trip that starts, a wallet that goes down and a fight's reward until the map is back.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi as spy } from 'vitest';
import { createExploreHudFx } from '../../src/areas/adventure/ui/exploreHudFx';
import { chipAdd, coinTrack } from '../../src/areas/adventure/ui/exploreHudVm';
import { FakeEl, installFakeDocument } from './exploreHudDom';

beforeAll(installFakeDocument);
beforeEach(() => spy.useFakeTimers());
afterEach(() => spy.useRealTimers());

function setup() {
  const host = new FakeEl('div');
  const fx = createExploreHudFx(host as unknown as HTMLElement);
  const chip = host.find('adventure-ui__coin-chip')!;
  return { fx, chip, text: () => host.find('adventure-ui__coin-chip-text')!.textContent, on: () => chip.classList.contains('is-on') };
}

describe('the coin chip', () => {
  it('lights when coins come in on the map and goes dark at 3000 ms', () => {
    const { fx, on, text } = setup();
    fx.coins(10_000, true, true);
    expect(on()).toBe(false);
    fx.coins(11_250, true, true);
    expect(on()).toBe(true);
    expect(text()).toContain('+1.250');
    spy.advanceTimersByTime(2999);
    expect(on()).toBe(true);
    spy.advanceTimersByTime(2);
    expect(on()).toBe(false);
  });

  it('adds up what comes in while it is lit and counts 3000 ms again from the last receipt', () => {
    const { fx, on, text } = setup();
    fx.coins(1000, true, true);
    fx.coins(1500, true, true);
    spy.advanceTimersByTime(2000);
    fx.coins(1800, true, true);
    expect(text()).toContain('+800');
    spy.advanceTimersByTime(2999);
    expect(on()).toBe(true);
    spy.advanceTimersByTime(2);
    expect(on()).toBe(false);
  });

  it('writes the wallet short: millions with their unit', () => {
    const { fx, text } = setup();
    fx.coins(6_368_750, true, true);
    fx.coins(6_370_000, true, true);
    expect(text()).toBe('+1.250 · 6,37 Tr');
  });

  it('stays dark for a trip that starts from the camp, for a wallet that went down and when the Adventure is off screen', () => {
    const { fx, on } = setup();
    fx.coins(500, false, false);
    fx.coins(900, true, true);
    expect(on()).toBe(false);
    fx.coins(400, true, true);
    expect(on()).toBe(false);
    fx.coins(5000, false, false);
    fx.coins(9000, true, true);
    expect(on()).toBe(false);
  });

  it('shows the reward of a won fight when the map is back, not during the fight', () => {
    const { fx, on, text } = setup();
    fx.coins(1000, true, true);
    fx.coins(1000, true, false);
    fx.coins(1400, true, false);
    expect(on()).toBe(false);
    fx.coins(1400, true, true);
    expect(on()).toBe(true);
    expect(text()).toContain('+400');
  });

  it('goes dark at once when the map is left', () => {
    const { fx, on } = setup();
    fx.coins(1000, true, true);
    fx.coins(1400, true, true);
    fx.coins(1400, true, false);
    expect(on()).toBe(false);
  });
});

describe('the pure steps of the chip', () => {
  it('tracks the wallet only while a trip is watched', () => {
    expect(coinTrack(null, 100, false, false)).toEqual({ base: null, gain: 0 });
    expect(coinTrack(null, 100, true, true)).toEqual({ base: 100, gain: 0 });
    expect(coinTrack(100, 160, true, true)).toEqual({ base: 160, gain: 60 });
    expect(coinTrack(100, 160, true, false)).toEqual({ base: 100, gain: 0 });
    expect(coinTrack(100, 40, true, true)).toEqual({ base: 40, gain: 0 });
    expect(chipAdd({ gain: 5, total: 10 }, 7, 17)).toEqual({ gain: 12, total: 17 });
  });
});
