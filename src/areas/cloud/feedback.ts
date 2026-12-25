// What the Cloud's events say and play (spec §11.3): sound and toast per event, data-driven like the Garden's table.
// Handed to the FeedbackDirector, the one place that turns events into presentation. Pure.
import type { AudioKey } from '../../core/config/assetIds';
import { RECIPES } from '../../core/config/recipes';
import type { ItemId } from '../../core/config/ids';
import type { AreaVfx, EventBase } from '../../core/events';
import { upgradeVfx } from '../../systems/animation/upgradeFx';
import { formatInt, t } from '../../i18n/format';
import { vi } from '../../i18n/vi';
import { CLOUD_TIERS, FLOWERS } from './logic/config/content';
import { isCloudEvent } from './logic/events';

export interface Presentation {
  sound: AudioKey | null;
  toast: string | null;
  /** A one-shot picture the scene plays (decision 057, B6: the upgrade effect). */
  vfx?: AreaVfx;
}

const T = vi.cloud.toast;
const itemName = (id: string) => vi.shop[id as ItemId] ?? id;

/** A catch-up is never replayed (§9.5): the away summary covers it. */
export function cloudPresentation(e: EventBase, origin: 'action' | 'tick' | 'catchup'): Presentation | null {
  if (!isCloudEvent(e) || origin === 'catchup') return null;
  switch (e.type) {
    case 'CLOUD_PLANTED':
      return { sound: 'sfx_sow', toast: t(T.planted, { count: e.plots.length, name: FLOWERS[e.flowerId]?.nameVi ?? '' }) };
    case 'CLOUD_WATERED':
      return { sound: 'water_splash', toast: e.tip ? t(T.wateredTip, { count: e.plots, tip: e.tip }) : t(T.watered, { count: e.plots }) };
    case 'CLOUD_FERTILIZED':
      return { sound: 'water_splash', toast: t(T.fertilized, { count: e.plots.length }) };
    case 'CLOUD_HARVESTED': {
      const name = itemName(FLOWERS[e.flowerId]?.produceItem ?? '');
      const text = e.bonus > 0 ? T.harvestedBonus : e.night ? T.harvestedNight : T.harvested;
      return { sound: 'feed_munch', toast: t(text, { quantity: e.quantity, name, bonus: e.bonus }) };
    }
    case 'CLOUD_FLOWER_RIPE':
      return { sound: 'notify', toast: t(T.ripe, { count: e.count }) };
    case 'CLOUD_FLOWER_WILTED':
      return { sound: 'notify', toast: t(T.wilted, { count: e.count }) };
    case 'CLOUD_PLOTS_BOUGHT':
      return { sound: 'level_up', toast: e.tier !== undefined ? t(T.tier, { name: vi.cloud.tierNames[e.tier] ?? '' }) : t(T.plots, { plots: e.plots }), ...(e.tier !== undefined ? { vfx: upgradeVfx({ area: 'cloud', group: e.tier, rank: 1, opened: true }) } : {}) };
    case 'CLOUD_WATER_COLLECTED':
      return { sound: 'water_splash', toast: t(T.water, { quantity: e.quantity }) };
    case 'CLOUD_SPRING_UPGRADED':
      return { sound: 'level_up', toast: t(T.spring, { level: e.level }) };
    case 'CLOUD_CAULDRON_BUILT':
      return { sound: 'level_up', toast: T.built };
    case 'CLOUD_BREW_STARTED':
      return { sound: null, toast: t(T.started, { batches: e.batches }) };
    case 'CLOUD_BREW_DONE':
      return { sound: 'notify', toast: t(T.brewDone, { batches: e.batches }) };
    case 'CLOUD_BREW_COLLECTED': {
      const recipe = RECIPES[e.recipeId];
      const items = recipe ? Object.entries(recipe.outputs).map(([id, n]) => `${formatInt(n * e.batches)} ${itemName(id)}`).join(', ') : '';
      return { sound: 'coin_collect', toast: t(T.collected, { items }) };
    }
    case 'CLOUD_SHOP_BOUGHT':
      return { sound: 'coin_collect', toast: t(T.bought, { count: formatInt(e.count), name: itemName(e.itemId) }) };
    case 'CLOUD_CROSSED': {
      const L = vi.lab.toast;
      const name = FLOWERS[e.flowerId]?.nameVi ?? '';
      if (e.success) return { sound: 'level_up', toast: e.firstTime ? t(L.first, { name }) : t(L.success, { count: e.seeds, name: itemName(e.seedItem ?? '') }) };
      return { sound: 'notify', toast: e.seeds > 0 && e.seedItem ? t(L.fail, { count: e.seeds, name: itemName(e.seedItem) }) : L.failEmpty };
    }
    case 'CLOUD_TIER_UPGRADED': {
      const id = CLOUD_TIERS.ids[e.tier - 1] ?? '';
      return { sound: 'level_up', toast: t(T.rankUp, { tier: vi.cloud.tierNames[e.group] ?? '', rank: e.tier, name: vi.cloud.rankNames[id as keyof typeof vi.cloud.rankNames] ?? id }), vfx: upgradeVfx({ area: 'cloud', group: e.group, rank: e.tier, opened: false }) };
    }
    case 'CLOUD_SKIN_APPLIED': {
      const group = vi.cloud.tierNames[e.group] ?? '';
      return { sound: 'notify', toast: e.skinId ? t(vi.plotSkin.applied, { group, name: vi.plotSkin.names[e.skinId as keyof typeof vi.plotSkin.names] ?? e.skinId }) : t(vi.plotSkin.plained, { group }) };
    }
    case 'CLOUD_SKIN_AUTO_SET':
      return { sound: 'notify', toast: t(vi.plotSkin.autoSet[e.mode ?? 'off'], { group: vi.cloud.tierNames[e.group] ?? '' }) };
    case 'CLOUD_LEVEL_UP':
      return { sound: 'level_up', toast: t(T.levelUp, { level: e.level }) };
  }
}
