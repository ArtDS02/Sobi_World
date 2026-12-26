// Game store (spec §4 data flow, §7.1, §9): owns the save, the clock, the rng and the one loop.
// dispatch: deps.advanceWorld → action → persist → notify subscribers + emit events.
import { SAVE } from '../config/save';
import { createEventBus, type EventBase } from '../events';
import { importSave as parseImport } from '../save/exportImport';
import { WORLD_SAVE_VERSION, type WorldSave } from '../save/world';
import { isSaveChangedExternally, type LoadSource } from '../save/port';
import type { ErrorCode } from '../config/errors';
import type { ActionContext, ActionResultOf } from '../types';
import { createErrorGate } from './errorGate';
import { inspectSave } from '../save/health';
import { createPersister } from './persister';
import { actionContext, type StoreDeps } from './storeDeps';
import type { BoundAction, CatchupInfo, EventListener, EventOrigin, StoreSnapshot, StoreStatus } from './storeTypes';

type ActionResult = ActionResultOf<WorldSave>;

export type { BoundAction, CatchupInfo, EventListener, EventOrigin, StoreSnapshot, StoreStatus } from './storeTypes';
export type { PageLike, StoreDeps, WorldAdvance } from './storeDeps';

/** Every dependency is injected (app/gameStore.ts fills the browser defaults). */
export function createWorldStore(deps: StoreDeps) {
  let snapshot: StoreSnapshot = { status: 'loading', save: null, readOnly: false, loadSource: null, saveError: false, clockRewound: false, repairedAreas: [], opened: 0 };
  const subscribers = new Set<(s: StoreSnapshot) => void>();
  const listen = <F>(set: Set<F>, fn: F) => (set.add(fn), () => void set.delete(fn));
  const eventListeners = new Set<EventListener>();
  /** Standard world events for other Areas and world systems (ARCHITECTURE §7). */
  const bus = createEventBus();
  const rejectListeners = new Set<(error: ErrorCode) => void>();
  let interval: unknown = null;
  let lastPersistAt = 0;
  let disposed = false;
  let reloading = false; // AM-1: adopting a save another program wrote; nothing is persisted
  let migratedFrom: number | null = null; // the loaded save was migrated: back it up before the first write
  let repaired = false; // damaged Area slices were recreated: back the original up before the first write
  const unlisten: (() => void)[] = [];

  const set = (patch: Partial<StoreSnapshot>) => {
    snapshot = { ...snapshot, ...patch };
    for (const fn of subscribers) fn(snapshot);
  };
  const emit = (events: EventBase[], origin: EventOrigin, catchup?: CatchupInfo) => {
    // A long catch-up is announced even when nothing happened (away summary, §9.5).
    const away = catchup && catchup.awayMs >= SAVE.AWAY_SUMMARY_MIN_MS;
    if (events.length === 0 && !away) return;
    for (const fn of eventListeners) fn(events, origin, catchup);
    bus.emit(deps.toWorldEvents(events));
  };
  const reject = (result: Extract<ActionResult, { ok: false }>): ActionResult => {
    for (const fn of rejectListeners) fn(result.error);
    return result;
  };
  const ctx = (now?: number): ActionContext => actionContext(deps.clock, deps.rng, now);
  const guard = deps.instanceGuard;
  const errors = createErrorGate(() => deps.clock.now(), deps.reportError, () => {
    for (const fn of rejectListeners) fn('INTERNAL_ERROR');
  });
  const safely = errors.safely;
  /** A save newer than this build, or one our own code failed to read, is never overwritten. */
  const lockedStatus = () => snapshot.status === 'tooNew' || snapshot.status === 'codeError';
  const canWrite = () => snapshot.status === 'ready' && !guard.isReadOnly() && !reloading;

  /** One write of the current state; false on failure, which is surfaced as `saveError` and retried, never swallowed (§9.2). */
  async function write(): Promise<boolean> {
    const save = snapshot.save;
    if (reloading || !save || !canWrite()) return true; // stale or not allowed: the file holds the newer save / stays untouched
    try {
      // ARCHITECTURE §9: the old file is copied away before a migrated save first replaces it. A
      // failed copy fails the write (retried): the migrated farm is never written without it.
      if (migratedFrom !== null && deps.backups) await deps.backups.backupBeforeMigration(migratedFrom);
      migratedFrom = null;
      if (repaired && deps.backups) await deps.backups.backupBeforeSliceRepair();
      repaired = false;
      await deps.storage.save({ ...save, meta: { ...save.meta, lastSavedAt: deps.clock.now() } });
      if (snapshot.saveError) set({ saveError: false });
      return true;
    } catch (e) {
      if (isSaveChangedExternally(e)) return void reloadExternal(), true;
      if (!snapshot.saveError) set({ saveError: true });
      return false;
    }
  }
  const persister = createPersister({
    attempt: write,
    sleep: deps.sleep,
    retryMs: SAVE.SAVE_RETRY_MS,
    isDead: () => disposed,
    wantsRetry: () => snapshot.saveError,
  });
  /** Coalesced writes; never runs for a read-only instance or a too-new save. */
  function persist(): Promise<void> {
    if (!snapshot.save || !canWrite()) return persister.idle();
    lastPersistAt = deps.clock.now();
    return persister.persist();
  }

  /** The world systems' turn (goals, Codex); a no-op without `deps.settle`. */
  const settle = (before: WorldSave, after: WorldSave, events: readonly EventBase[], c: ActionContext) =>
    deps.settle ? deps.settle(before, after, deps.toWorldEvents(events), c) : { state: after, events: [] as EventBase[] };
  /** Catch up time. Persists immediately when anything happened (§7.4 step 6). */
  function tick(origin: EventOrigin = 'tick'): EventBase[] {
    if (snapshot.status !== 'ready' || !snapshot.save) return [];
    const now = deps.clock.now();
    const awayMs = Math.max(0, now - deps.lastSimulatedAt(snapshot.save));
    const mode = origin === 'catchup' ? 'offline' : 'online';
    // A throwing tick is logged, the loop lives on, and nothing half-computed is kept or persisted.
    const step = safely('tick', () => {
      const w = deps.advanceWorld(snapshot.save!, now, deps.rng, ctx(now).dayOffsetMs ?? 0, mode);
      return { world: w, settled: w.rewound === true ? null : settle(snapshot.save!, w.state, w.events, ctx(now)) };
    });
    if (!step) return [];
    const { world, settled } = step;
    const rewound = world.rewound === true;
    if (rewound !== snapshot.clockRewound) set({ clockRewound: rewound });
    if (!settled) return []; // GAME_BALANCE §1: never simulate backwards, the stamps stay
    const events = [...world.events, ...settled.events];
    set({ save: settled.state });
    if (events.length > 0 || now - lastPersistAt >= SAVE.AUTOSAVE_MS) void persist();
    emit(events, origin, origin === 'catchup' ? (world.capped ? { awayMs, capped: true } : { awayMs }) : undefined);
    return events;
  }
  const startLoop = () => {
    // A long gap: the PC slept with the game open. That is time away, not time played (nothing dies meanwhile).
    const beat = () => tick(snapshot.save && deps.clock.now() - deps.lastSimulatedAt(snapshot.save) >= SAVE.AWAY_SUMMARY_MIN_MS ? 'catchup' : 'tick');
    interval ??= deps.every(beat, SAVE.TICK_MS);
  };
  const stopLoop = () => {
    if (interval !== null) deps.cancel(interval);
    interval = null;
  };
  /** Read chain → ready / recovery / tooNew, or a new game on first launch. */
  async function load() {
    migratedFrom = null;
    repaired = false;
    const loaded = await deps.storage.load();
    if (loaded.kind === 'tooNew') set({ status: 'tooNew', loadSource: loaded.source });
    else if (loaded.kind === 'codeError') set({ status: 'codeError', save: null, loadSource: loaded.source });
    else if (loaded.kind === 'recovery') set({ status: 'recovery', save: null });
    else if (loaded.kind === 'ok') {
      migratedFrom = loaded.fromVersion < WORLD_SAVE_VERSION ? loaded.fromVersion : null;
      repaired = (loaded.repairedAreas?.length ?? 0) > 0;
      set({ repairedAreas: loaded.repairedAreas ?? [] });
      becomeReady(loaded.save, loaded.source);
      if (repaired) for (const fn of rejectListeners) fn('SAVE_AREA_REPAIRED');
    } else {
      becomeReady(fresh(), null);
      await persist();
    }
  }

  /** AM-1: another program (admin dashboard) replaced the save: adopt it, never overwrite it. */
  async function reloadExternal() {
    if (reloading || disposed || lockedStatus() || guard.isReadOnly()) return;
    reloading = true;
    stopLoop();
    await persister.idle(); // queued writes see `reloading` and skip
    await load().finally(() => (reloading = false));
  }
  const fresh = () => deps.codec.newWorld(ctx(), { reduceMotion: deps.prefersReducedMotion() });

  function becomeReady(save: WorldSave, loadSource: LoadSource | null) {
    lastPersistAt = deps.clock.now();
    set({ status: 'ready', save, loadSource, opened: snapshot.opened + 1 });
    tick('catchup'); // away catch-up; its events build the away summary (§9.5)
    if (!deps.page || deps.page.isVisible()) startLoop();
  }

  return {
    getSnapshot: () => snapshot,
    subscribe: (fn: (s: StoreSnapshot) => void): (() => void) => listen(subscribers, fn),
    onEvents: (fn: EventListener): (() => void) => listen(eventListeners, fn),
    /** Standard world events (`item.added`, `creature.sold`…) of every Area, or '*'. */
    onWorldEvent: bus.on,
    /** Rejected actions and imports (`ok: false`): feedback is `ui_error` + a toast (§11.3). */
    onReject: (fn: (error: ErrorCode) => void): (() => void) => listen(rejectListeners, fn),
    /** Load (or create) the save, claim the instance, start the global loop. */
    async init(): Promise<StoreStatus> {
      await guard.start(() => set({ readOnly: true }));
      if (deps.page) {
        unlisten.push(
          deps.page.on('visibilitychange', () => {
            if (deps.page?.isVisible()) {
              tick('catchup');
              startLoop();
            } else {
              stopLoop();
              void persist();
            }
          }),
          deps.page.on('pagehide', () => void persist()),
        );
      }
      deps.storage.onExternalChange?.(() => void reloadExternal());
      await load();
      return snapshot.status;
    },

    /**
     * Settings / recovery: puts a backup back and reloads it (§9.2). Pending writes finish
     * first; the platform keeps the current save as a backup. False (with a rejection) on failure.
     */
    async restoreBackup(name: string): Promise<boolean> {
      if (!deps.backups || lockedStatus() || guard.isReadOnly()) {
        reject({ ok: false, error: 'INVALID_REQUEST' });
        return false;
      }
      stopLoop();
      await persister.idle();
      try {
        await deps.backups.restore(name);
      } catch {
        if (snapshot.status === 'ready') startLoop();
        reject({ ok: false, error: 'SAVE_CORRUPT' });
        return false;
      }
      await load();
      return snapshot.status === 'ready';
    },

    /** Backups the player can pick, newest first; empty where the platform keeps none. */
    listBackups: () => deps.backups?.list() ?? Promise.resolve([]),
    tick: () => tick('tick'),
    /** Runs an action; persists and notifies only on success. */
    async dispatch(action: BoundAction): Promise<ActionResult> {
      if (!snapshot.save || !canWrite()) return reject({ ok: false, error: 'INVALID_REQUEST' });
      const c = ctx();
      const step = safely('dispatch', () => {
        const result = action(snapshot.save!, c);
        return { result, settled: result.ok ? settle(snapshot.save!, result.state, result.events, c) : null };
      });
      if (!step) return { ok: false, error: 'INTERNAL_ERROR' };
      const { result, settled } = step;
      if (!result.ok || !settled) return reject(result as Extract<ActionResult, { ok: false }>);
      const done = { ...result, state: settled.state, events: [...result.events, ...settled.events] };
      set({ save: done.state });
      void persist(); // B1: the screen answers at once; the write runs behind, coalesced, failures retried
      emit(done.events, 'action');
      return done;
    },
    /** Recovery screen "start new", after the player's explicit confirmation (§9.2). */
    async startNewGame(): Promise<void> {
      if (lockedStatus() || guard.isReadOnly()) return;
      becomeReady(fresh(), null);
      await persist();
    },
    /** Settings "play again" (PG-4): the farm is written and backed up first; a failure aborts. */
    async resetGame(): Promise<boolean> {
      const kept =
        canWrite() &&
        (await persist()
          .then(() => deps.backups?.backupBeforeReset())
          .then(() => true, () => false));
      if (!kept) reject({ ok: false, error: 'INVALID_REQUEST' });
      else becomeReady(fresh(), null);
      await persist();
      return kept;
    },

    /** Import after confirmation; the previous save goes to the backup key. Invalid → untouched. */
    async importSave(json: string): Promise<ActionResult> {
      if (lockedStatus() || guard.isReadOnly()) {
        return reject({ ok: false, error: 'INVALID_REQUEST' });
      }
      const parsed = parseImport(json, deps.codec);
      if (!parsed.ok) return reject(parsed);
      stopLoop();
      becomeReady(parsed.save, null);
      await persist();
      return { ok: true, state: parsed.save, events: [] };
    },

    /** D1: what loading this save would find (a copy is read, nothing is repaired or written). */
    inspectSave: () => (snapshot.save ? inspectSave(JSON.parse(JSON.stringify(snapshot.save)), deps.codec) : null),
    /** Flushes pending writes. */
    flush: () => persister.idle(),
    /** Writes the current state now and waits for the queue (main's flush before quit, §9.1). */
    persistNow: () => persist(),

    /** Stamps settings.lastExportAt after a successful export (§9.3). Settings only: no event. */
    async markExported(at: number): Promise<void> {
      const save = snapshot.save;
      if (!save || !canWrite()) return;
      set({ save: { ...save, settings: { ...save.settings, lastExportAt: at } } });
      await persist();
    },

    dispose() {
      disposed = true;
      stopLoop();
      for (const off of unlisten.splice(0)) off();
      guard.close();
      subscribers.clear();
      eventListeners.clear();
      rejectListeners.clear();
    },
  };
}

export type GameStore = ReturnType<typeof createWorldStore>;
