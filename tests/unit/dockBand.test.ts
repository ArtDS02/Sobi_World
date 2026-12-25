// The Cloud's tier bar rides above the open dock (ui-update-01 U3-X): how far it lifts, and that it follows the slide.
import { describe, expect, it } from 'vitest';
import { DOCK_GAP_PX, dockLiftPx, readDockBand, setDockProbe } from '../../src/areas/cloud/dockBand';

const canvas = { top: 0, height: 900 }; // 1 design px = 1 screen px
const view = { y: 0, height: 900 };

describe('dockLiftPx', () => {
  it('is 0 with no dock, a closed dock or one that is still fully below the frame', () => {
    expect(dockLiftPx(null, canvas, view, 772)).toBe(0);
    expect(dockLiftPx({ top: 700, progress: 0 }, canvas, view, 772)).toBe(0);
  });

  it('lifts the bar just enough to clear the open dock by the gap', () => {
    const lift = dockLiftPx({ top: 700, progress: 1 }, canvas, view, 772);
    expect(lift).toBe(772 - (700 - DOCK_GAP_PX));
    expect(772 - lift).toBe(700 - DOCK_GAP_PX); // the bar's bottom edge now sits the gap above the dock
  });

  it('follows the dock\'s slide', () => {
    const full = dockLiftPx({ top: 700, progress: 1 }, canvas, view, 772);
    expect(dockLiftPx({ top: 700, progress: 0.5 }, canvas, view, 772)).toBeCloseTo(full / 2, 6);
  });

  it('does not lift a bar that already clears the dock', () => {
    expect(dockLiftPx({ top: 880, progress: 1 }, canvas, view, 772)).toBe(0);
  });

  it('works in screen px when the canvas is smaller than the design frame (answer in design px)', () => {
    const small = { top: 20, height: 450 }; // k = 0.5
    const lift = dockLiftPx({ top: 360, progress: 1 }, small, view, 772);
    expect(lift).toBeCloseTo((20 + 772 * 0.5 - (360 - DOCK_GAP_PX)) / 0.5, 6);
  });
});

describe('the dock probe', () => {
  it('is read through the module and can be cleared', () => {
    setDockProbe(() => ({ top: 10, progress: 1 }));
    expect(readDockBand()).toEqual({ top: 10, progress: 1 });
    setDockProbe(null);
    expect(readDockBand()).toBeNull();
  });
});
