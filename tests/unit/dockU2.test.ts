// ui-update-01 U2: the dock key (old settings files get it), the Cloud / Aquarium / Farm dock dots, the tutorial step that points at the dock.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_KEYS, DOCK_KEY_FALLBACKS, validKeys, type KeyBindings } from '../../src/core/settings/keys';
import { padControls } from '../../src/core/settings/gamepad';
import { parseSettings } from '../../src/core/settings/settings';
import { cloudDockAlert } from '../../src/areas/cloud/ui/cloudDockAlert';
import { aquariumDockAlert } from '../../src/areas/aquarium/ui/aquariumDockAlert';
import { farmDockAlert } from '../../src/areas/farm/ui/components/topBar';
import { tutorialVm } from '../../src/areas/farm/ui/tutorialVm';
import type { FarmGame } from '../../src/areas/farm/logic/types';

/** The keys of a settings file written before the dock key existed. */
const oldKeys = () => {
  const rest: Record<string, readonly [string | null, string | null]> = { ...DEFAULT_KEYS };
  delete rest.dock;
  return rest;
};
const file = (keys: Record<string, readonly [string | null, string | null]>) => JSON.stringify({ version: 1, keys });

describe('the dock key', () => {
  it('defaults to H', () => {
    expect(DEFAULT_KEYS.dock).toEqual(['KeyH', null]);
    expect(validKeys(DEFAULT_KEYS)).toBe(true);
  });

  it('an old settings file without keys.dock still reads, and the dock is H', () => {
    const s = parseSettings(file({ ...oldKeys(), interact: ['KeyF', null] }));
    expect(s.keys.dock).toEqual(['KeyH', null]);
    expect(s.keys.interact).toEqual(['KeyF', null]); // the player's own keys stay
    expect(s.keys.moveUp).toEqual(DEFAULT_KEYS.moveUp);
    expect(validKeys(s.keys)).toBe(true);
  });

  it('a file with no keys at all reads as the defaults', () => {
    expect(parseSettings(JSON.stringify({ version: 1 })).keys).toEqual(DEFAULT_KEYS);
  });

  it('H already given to another control: the dock takes the next free key and no key of the player is reset', () => {
    const s = parseSettings(file({ ...oldKeys(), codex: ['KeyH', null], inventory: ['KeyB', null] }));
    expect(s.keys.codex).toEqual(['KeyH', null]);
    expect(s.keys.inventory).toEqual(['KeyB', null]);
    expect(s.keys.dock).toEqual(['KeyJ', null]);
    expect(validKeys(s.keys)).toBe(true);
  });

  it('H and J both taken: K; the whole fallback list is walked in order', () => {
    const s = parseSettings(file({ ...oldKeys(), codex: ['KeyH', 'KeyJ'], inventory: ['KeyB', null] }));
    expect(s.keys.dock).toEqual(['KeyK', null]);
    expect(DOCK_KEY_FALLBACKS).toEqual(['KeyH', 'KeyJ', 'KeyK', 'KeyL']);
  });

  it('a file that already has its own dock key keeps it', () => {
    const keys: KeyBindings = { ...DEFAULT_KEYS, dock: ['KeyG', null] };
    expect(parseSettings(file(keys)).keys.dock).toEqual(['KeyG', null]);
  });

  it('the pad: Select (button 8) is the dock', () => {
    const buttons = Array.from({ length: 16 }, (_, i) => i === 8);
    expect([...padControls({ buttons, axes: [0, 0] })]).toEqual(['dock']);
  });
});

const on = { reason: null };
const off = { reason: 'nothing to do' };

describe('cloudDockAlert', () => {
  it('lights when harvest, water or sowing can be done', () => {
    expect(cloudDockAlert({ harvest: on, water: off, plantAll: off })).toBe(true);
    expect(cloudDockAlert({ harvest: off, water: on, plantAll: off })).toBe(true);
    expect(cloudDockAlert({ harvest: off, water: off, plantAll: on })).toBe(true);
  });
  it('is quiet when none of the three can be done', () => {
    expect(cloudDockAlert({ harvest: off, water: off, plantAll: off })).toBe(false);
  });
});

describe('aquariumDockAlert', () => {
  const calm = { fish: [{ hunger: 80 }, { hunger: 30 }], water: 90, scales: 0 };
  it('is quiet when the fish are fed, the water is clear and no scales wait', () => {
    expect(aquariumDockAlert(calm)).toBe(false);
    expect(aquariumDockAlert({ ...calm, fish: [] })).toBe(false);
  });
  it('lights for a hungry fish, dirty water, or scales waiting', () => {
    expect(aquariumDockAlert({ ...calm, fish: [{ hunger: 29 }] })).toBe(true);
    expect(aquariumDockAlert({ ...calm, water: 34 })).toBe(true);
    expect(aquariumDockAlert({ ...calm, scales: 1 })).toBe(true);
  });
});

describe('farmDockAlert', () => {
  it('lights when a card of the dock shows a dot', () => {
    expect(farmDockAlert({ orders: 2, achievements: 0 }, false)).toBe(true);
    expect(farmDockAlert({ orders: 0, achievements: 3 }, false)).toBe(true);
    expect(farmDockAlert({ orders: 0, achievements: 0 }, true)).toBe(true); // the treat-all card always carries its count
  });
  it('is quiet with no dot anywhere', () => {
    expect(farmDockAlert({ orders: 0, achievements: 0 }, false)).toBe(false);
    expect(farmDockAlert({}, false)).toBe(false);
  });
});

describe('tutorial needsDock', () => {
  const save = { settings: { tutorialDone: false }, pigs: [], trough: { food: 0 } } as unknown as FarmGame;
  it('the first step (buy a pig: the Shop button is in the dock) points at the dock, the others do not', () => {
    expect(tutorialVm(save, 0)?.needsDock).toBe(true);
    for (let i = 1; i < 7; i++) expect(tutorialVm(save, i)?.needsDock).toBe(false);
  });
});

describe('the dock key on the Garden', () => {
  it('wires onPress("dock") and removes it on dispose', () => {
    const src = readFileSync('src/areas/garden/ui/gardenUi.ts', 'utf8');
    expect(src).toContain("onPress('dock'");
    expect(src).toContain('offKey?.()');
    expect(readFileSync('src/app/areaOverlays.ts', 'utf8')).toMatch(/createGardenUi\(\{ \.\.\.common, \.\.\.dockKey/);
  });
});
