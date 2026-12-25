// The sprinkler's card: what it waters now and the next level (what it gives and takes). Pure; unit-tested through gardenVm.
import type { ItemId } from '../../../core/config/ids';
import type { WorldSave } from '../../../core/save/world';
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { coinCost, type CostVm, type UpgradeInfo } from '../../../ui/components/popupParts';
import { itemPicture } from '../../../ui/components/popupParts';
import { nextSprinkler, sprinklerCoverage } from '../logic/derived';
import { gardenOf } from '../logic/save/lens';
import type { ButtonVm } from './gardenVm';

const nameOfItem = (id: string) => vi.shop[id as ItemId] ?? id;

export interface SprinklerVm {
  level: number;
  text: string;
  /** The next level's button, null at the top. */
  next: (ButtonVm & { level: number; info: UpgradeInfo }) | null;
}

const materialCosts = (world: WorldSave, materials: Readonly<Record<string, number | undefined>>): CostVm[] =>
  Object.entries(materials)
    .filter(([, n]) => (n ?? 0) > 0)
    .map(([id, n]) => ({ art: itemPicture(id), name: nameOfItem(id), have: world.inventory.items[id] ?? 0, need: n ?? 0 }));

const missingMaterial = (world: WorldSave, materials: Readonly<Record<string, number | undefined>>): string | null => {
  const lack = Object.entries(materials).find(([id, n]) => (world.inventory.items[id] ?? 0) < (n ?? 0));
  return lack ? t(vi.garden.noMaterial, { name: nameOfItem(lack[0]) }) : null;
};

export function sprinklerVm(world: WorldSave): SprinklerVm {
  const g = gardenOf(world);
  const next = nextSprinkler(g);
  const covered = sprinklerCoverage(g.sprinkler);
  return {
    level: g.sprinkler,
    text: g.sprinkler === 0 ? vi.garden.sprinklerNone : t(vi.garden.sprinklerLevel, { level: g.sprinkler, plots: covered }),
    next: next
      ? {
          level: next.level,
          label: g.sprinkler === 0 ? vi.popup.buy : vi.popup.upgrade,
          info: {
            title: g.sprinkler === 0 ? vi.popup.sprinklerBuyTitle : t(vi.popup.sprinklerTitle, { level: next.level }),
            gain: t(vi.popup.sprinklerGain, { plots: next.plots }),
            costs: [coinCost(world.wallet.coins, next.price), ...materialCosts(world, next.materials)],
          },
          reason: world.wallet.coins < next.price ? vi.garden.noGold : missingMaterial(world, next.materials),
        }
      : null,
  };
}
