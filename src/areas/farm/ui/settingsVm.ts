// Settings screen view-model (spec §9.3, §10.4, §12): toggles, export status, backups, credits
// and version. Pure.
import type { AssetManifest } from '../../../core/assets/manifestSchema';
import { SAVE } from '../../../core/config/save';
import { backupIsStale } from '../../../core/save/health';
import type { BackupInfo } from '../../../core/save/port';
import type { FarmGame } from '../logic/types';
import { formatDateTime, t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';

const DAY_MS = 24 * 3600 * 1000;

/** §9.3: more than 7 days since the last export (or since the farm began, if never). */
export function exportReminderDue(save: FarmGame, now: number): boolean {
  const since = save.settings.lastExportAt ?? save.createdAt;
  return now - since > SAVE.EXPORT_REMINDER_DAYS * DAY_MS;
}

/** null = still loading; [] = none; undefined = the platform keeps no backups. */
export type BackupsState = BackupInfo[] | null | undefined;

export interface SettingsVm {
  lastExport: string;
  backupsNote: string | null;
  /** The newest backup is older than a week (desktop only). */
  backupWarning: string | null;
  backups: { name: string; label: string }[];
  /** The third-party work in the game, sounds and pictures apart (each opens its own list). */
  credits: { title: string; lines: string[] }[];
  version: string;
}

/** Every manifest row with a credit (audio and third-party files, art standard §7.2), sounds and pictures apart. */
export function creditGroups(manifest: AssetManifest | null): SettingsVm['credits'] {
  const lines = (sounds: boolean) =>
    Object.entries(manifest ?? {}).flatMap(([kind, rows]) => (Array.isArray(rows) && (kind === 'audio') === sounds ? rows : []) as { id?: string; credit?: string; license?: string }[])
      .flatMap((row) => (row.id && row.credit ? [t(vi.settings.credit, { id: row.id, credit: row.credit, license: row.license ?? '?' })] : []));
  const [sounds, pictures] = [lines(true), lines(false)];
  return [
    ...(sounds.length > 0 ? [{ title: t(vi.settings.creditSounds, { count: sounds.length }), lines: sounds }] : []),
    ...(pictures.length > 0 ? [{ title: t(vi.settings.creditPictures, { count: pictures.length }), lines: pictures }] : []),
  ];
}

/** The backup list part of the screen (also used by the recovery screen). */
export function backupsVm(backups: BackupsState, now?: number): Pick<SettingsVm, 'backups' | 'backupsNote' | 'backupWarning'> {
  const days = now !== undefined && backups ? Math.floor((now - (backups[0]?.at ?? 0)) / DAY_MS) : 0;
  return {
    backupWarning: now !== undefined && backups && backups.length > 0 && backupIsStale(backups[0]!.at, now, SAVE.EXPORT_REMINDER_DAYS * DAY_MS) ? t(vi.settings.backupStale, { days }) : null,
    backupsNote:
      backups === undefined
        ? vi.settings.backupsUnavailable
        : backups === null
          ? vi.settings.backupsLoading
          : backups.length === 0
            ? vi.settings.backupsEmpty
            : null,
    backups: (backups ?? []).map((b) => ({
      name: b.name,
      label: t(vi.settings.backupAt, { date: formatDateTime(b.at) }),
    })),
  };
}

export function settingsVm(
  save: FarmGame,
  backups: BackupsState,
  manifest: AssetManifest | null,
  version: string | null,
  now?: number,
): SettingsVm {
  const at = save.settings.lastExportAt;
  const credits = creditGroups(manifest);
  return {
    lastExport: at
      ? t(vi.settings.lastExport, { date: formatDateTime(at) })
      : vi.settings.neverExported,
    ...backupsVm(backups, now),
    credits: credits.length > 0 ? credits : [{ title: vi.settings.creditsEmpty, lines: [] }],
    version: t(vi.desktop.version, { version: version ?? vi.settings.devVersion }),
  };
}
