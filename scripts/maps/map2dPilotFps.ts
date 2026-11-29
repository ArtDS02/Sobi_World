// The frame rate of the pilot beside the trial page's (design map-2d U3 §C11), for map2dPilot.ts (browser) and
// map2dElectron.ts (the Electron window): each says how its two pages are opened.
import type { Page } from '@playwright/test';
import { adapter, hold, openPilot, rate, type Ctx, type Rate } from './map2dPilotKit';
import type { Point, Points } from './map2dPilotView';

export interface Shown { page: Page; close: () => Promise<void> }
/** `onPilot`: the game on the trip's map, pilot still closed. `onTrial`: the trial page of the same pack. */
export interface FpsHost { onPilot: () => Promise<Shown>; onTrial: () => Promise<Shown>; trialFirst: boolean }

/** C11: standing 3 s on P1, then 2 s of walking from P1 toward P3, on the pilot and then on the trial page. */
export async function fpsChecks(ctx: Ctx, at: Points, host: FpsHost) {
  const keys = [at.front.x > at.start.x ? 'KeyD' : 'KeyA', at.front.y > at.start.y ? 'KeyS' : 'KeyW'];
  const measure = async (page: Page, hook: string) => {
    await page.evaluate(`${hook}.place(${at.start.x}, ${at.start.y})`);
    await page.waitForTimeout(1500);
    const idle = await rate(page, 3000);
    const from = (await page.evaluate(`${hook}.state()`)) as Point;
    const [walk] = await Promise.all([rate(page, 2000), hold(page, keys, 2000)]);
    const to = (await page.evaluate(`${hook}.state()`)) as Point;
    return { idle, walk, movedPx: Math.round(Math.hypot(to.x - from.x, to.y - from.y)) };
  };
  let gpu = '';
  const onPilot = async () => {
    const shown = await host.onPilot();
    gpu = await adapter(shown.page);
    const opened = await openPilot(shown.page);
    if (!opened.ready) throw new Error(`the pilot did not open: ${opened.packError}`);
    const result = await measure(shown.page, 'window.map2dPilot');
    await shown.close();
    return result;
  };
  const onTrial = async () => {
    const shown = await host.onTrial();
    const result = await measure(shown.page, 'window.trial');
    await shown.close();
    return result;
  };
  const early = host.trialFirst ? await onTrial() : null;
  const pilot = await onPilot();
  const trial = early ?? (await onTrial());
  const order = host.trialFirst ? 'trial then pilot' : 'pilot then trial';
  console.log(`GPU adapter: ${gpu} · order: ${order}`);
  const tier = process.env.ANIM_GPU === 'low' ? 'low' : 'high';
  const floor = (r: Rate) => (tier === 'low' ? Math.round(r.fps) >= 30 : Math.round(r.fps) >= 60 && r.worstMs <= 25);
  const against = (a: Rate, b: Rate) => a.fps >= 0.9 * b.fps;
  ctx.report('C11_fps_floor', floor(pilot.idle) && floor(pilot.walk) && pilot.movedPx > 50, { tier, adapter: gpu, order, pilot });
  ctx.report('C11_fps_vs_trial', against(pilot.idle, trial.idle) && against(pilot.walk, trial.walk), { tier, adapter: gpu, order, pilot, trial });
}
