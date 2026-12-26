// View model of the Codex (spec V2 §9): what is found per kind and the milestones. Pure.
import type { AssetRegistry } from '../../core/assets/registry';
import { claimableMilestones, codexCounts, type CodexKind } from '../../core/collection/codex';
import type { Goals } from '../../core/goals/api';
import type { WorldSave } from '../../core/save/world';
import { formatInt, t } from '../../i18n/format';
import { vi } from '../../i18n/vi';
import type { Pay } from '../components/rewards';
import type { ActionVm } from './goalsVm';

export interface CodexEntryVm {
  id: string;
  name: string;
  thumb: string | null;
  found: boolean;
  rarity: string | null;
  /** Tooltip: what a found entry is, a clue for an undiscovered one. */
  title: string | null;
}

export interface CodexKindVm {
  id: string;
  name: string;
  progress: string;
  entries: CodexEntryVm[];
}

export interface MilestoneVm {
  id: string;
  label: string;
  reward: string;
  pay: Pay;
  status: 'claimable' | 'claimed' | 'locked';
  claim: ActionVm;
}

export interface CodexVm {
  total: string;
  /** Found of all, 0..100. */
  percent: number;
  kinds: CodexKindVm[];
  milestones: MilestoneVm[];
}

export function codexVm(world: WorldSave, goals: Goals, kinds: readonly CodexKind[], assets: AssetRegistry | null): CodexVm {
  const found = world.collection.discovered;
  const { total } = codexCounts(found);
  const all = kinds.reduce((n, k) => n + k.entries.length, 0);
  const ready = new Set(claimableMilestones(goals.rules.codex, total, world.collection.claimed).map((m) => m.id));
  return {
    total: t(vi.codex.total, { found: total, total: all }),
    percent: all > 0 ? Math.floor((total / all) * 100) : 0,
    kinds: kinds.map((k): CodexKindVm => {
      const got = new Set(found[k.id] ?? []);
      return {
        id: k.id,
        name: k.name,
        progress: t(vi.codex.progress, { found: k.entries.filter((e) => got.has(e.id)).length, total: k.entries.length }),
        entries: k.entries.map((e): CodexEntryVm => ({
          id: e.id,
          name: got.has(e.id) ? e.name : vi.codex.undiscovered,
          thumb: e.artId ? (assets?.url(e.artId) ?? null) : null,
          found: got.has(e.id),
          rarity: e.rarity ?? null,
          title: (got.has(e.id) ? e.detail : e.hint) ?? null,
        })),
      };
    }),
    milestones: goals.rules.codex.milestones.map((m): MilestoneVm => {
      const claimed = world.collection.claimed.includes(m.id);
      const parts = [m.coins > 0 ? `${formatInt(m.coins)} ${vi.plazaBar.coins}` : '', m.gems > 0 ? `${m.gems} ${vi.plazaBar.gems}` : '', m.xp > 0 ? t(vi.ui.xpAmount, { n: m.xp }) : ''].filter(Boolean);
      return {
        id: m.id,
        label: t(vi.codex.milestone, { entries: m.entries }),
        pay: { coins: m.coins, gems: m.gems, xp: m.xp },
        reward: t(vi.codex.reward, { what: parts.join(', ') }),
        status: claimed ? 'claimed' : ready.has(m.id) ? 'claimable' : 'locked',
        claim: { label: vi.codex.claim, reason: claimed ? vi.codex.claimed : ready.has(m.id) ? null : vi.error.ACHIEVEMENT_LOCKED, run: goals.claimMilestone(m.id) },
      };
    }),
  };
}

