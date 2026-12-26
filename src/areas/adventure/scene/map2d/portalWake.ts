// How a portal wakes when the boss that kept it has fallen: once the way back from the battle has cleared, its whirl fills in, the light
// swells once, wide and soft (never a flash), and settles; a lit one keeps a calm light on the ground before it. Phaser only.
import type * as Phaser from 'phaser';
import type { FxImage } from './fxPipeline';

const WAKE_MS = 2400;
const WAKE_WAIT_MS = 700;

/** When a portal lit at `time` begins to wake. */
export const wakeFrom = (time: number): number => time + WAKE_WAIT_MS;

export interface Waking {
  /** When it began (the effects' clock); null: it was lit when the area was entered. */
  wokeAt: number | null;
  quad: FxImage | null;
  glow: Phaser.GameObjects.Image | null;
  motes: { list: readonly Phaser.GameObjects.Image[] } | null;
  pool: Phaser.GameObjects.Image | null;
}

/** One frame; `wide`: the ground light's width (px), `flat` its height as a share of that. */
export function wakePortal(item: Waking, time: number, wide: number, flat: number) {
  const u = item.wokeAt === null ? 1 : Math.min(1, Math.max(0, (time - item.wokeAt) / WAKE_MS));
  const rise = u * u * (3 - 2 * u);
  const swell = Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 2;
  const size = wide * (0.5 + 0.5 * rise + 0.9 * swell);
  item.pool?.setDisplaySize(size, size * flat).setAlpha(0.26 * rise + 0.4 * swell);
  if (u === 1) return;
  if (item.quad) item.quad.fx.shown = (item.quad.fx.shown ?? 1) * rise;
  item.glow?.setAlpha(item.glow.alpha * rise + 0.32 * swell);
  for (const img of item.motes?.list ?? []) img.setAlpha(img.alpha * rise);
}
