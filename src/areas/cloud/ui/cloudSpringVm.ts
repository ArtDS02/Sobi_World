// The spring's card: the water in it and the next level (what it gives and takes). Pure; unit-tested through cloudVm.
import type { ItemId } from '../../../core/config/ids';
import type { WorldSave } from '../../../core/save/world';
import { formatDuration, t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { coinCost, type CostVm, type UpgradeInfo } from '../../../ui/components/popupParts';
import { itemPicture } from '../../../ui/components/popupParts';
import { springLevel } from '../logic/config/content';
import { msToNextWater, nextSpringLevel, springStock } from '../logic/derived';
import { cloudOf } from '../logic/save/lens';
import type { ButtonVm } from './cloudVm';

const nameOfItem = (id: string) => vi.shop[id as ItemId] ?? id;

export interface SpringVm {
  level: number;
  stock: string;
  levelText: string;
  /** "Next drop in …" or "full". */
  flow: string;
  /** 0..100: how full the spring is. */
  percent: number;
  collect: ButtonVm;
  /** The next level's button, null at the top. */
  next: (ButtonVm & { level: number; info: UpgradeInfo }) | null;
}

const materialCosts = (world: WorldSave, materials: Readonly<Record<string, number | undefined>>): CostVm[] =>
  Object.entries(materials)
    .filter(([, n]) => (n ?? 0) > 0)
    .map(([id, n]) => ({ art: itemPicture(id), name: nameOfItem(id), have: world.inventory.items[id] ?? 0, need: n ?? 0 }));

const missingMaterial = (world: WorldSave, materials: Readonly<Record<string, number | undefined>>): string | null => {
  const lack = Object.entries(materials).find(([id, n]) => (world.inventory.items[id] ?? 0) < (n ?? 0));
  return lack ? t(vi.cloud.noMaterial, { name: nameOfItem(lack[0]) }) : null;
};

export function springVm(world: WorldSave, now: number): SpringVm {
  const g = cloudOf(world);
  const level = springLevel(g.spring.level);
  const stock = springStock(g, now);
  const next = nextSpringLevel(g);
  const nextRow = next ? springLevel(next.level) : null;
  return {
    level: g.spring.level,
    stock: t(vi.cloud.springStock, { count: stock, capacity: level.capacity }),
    levelText: t(vi.cloud.springLevel, { level: g.spring.level, interval: formatDuration(level.intervalMs) }),
    percent: (stock / level.capacity) * 100,
    flow: stock >= level.capacity ? vi.cloud.springFull : t(vi.cloud.springNext, { time: formatDuration(msToNextWater(g, now)) }),
    collect: stock > 0 ? { label: t(vi.cloud.collectWater, { count: stock }), reason: null } : { label: t(vi.cloud.collectWater, { count: 0 }), reason: vi.cloud.noWaterYet },
    next:
      next && nextRow
        ? {
            level: next.level,
            label: vi.popup.upgrade,
            info: {
              title: t(vi.popup.springTitle, { level: next.level }),
              gain: t(vi.popup.springGain, { interval: formatDuration(nextRow.intervalMs), capacity: nextRow.capacity }),
              costs: [coinCost(world.wallet.coins, next.price), ...materialCosts(world, next.materials)],
            },
            reason: world.wallet.coins < next.price ? vi.cloud.noGold : missingMaterial(world, next.materials),
          }
        : null,
  };
}
