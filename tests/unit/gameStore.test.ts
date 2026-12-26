import { createFarmGameStore, farmOf, parseWorldSave } from './worldKit';
import { WORLD_SAVE_VERSION } from '../../src/core/save/world';
import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, describe, expect, it } from 'vitest';
import { buyPig } from '../../src/areas/farm/logic/actions/buyPig';
import { sellPig } from '../../src/areas/farm/logic/actions/sellPig';
import { fakeClock, type FakeClock } from '../../src/core/clock';
import { SAVE } from '../../src/core/config/save';
import type { GameEvent } from '../../src/areas/farm/logic/events';
import { mulberry32, randomId } from '../../src/core/rng';
import {
  createSaveStorage,
  type KeyValueStore,
  type SaveStorage,
} from '../../src/platform/web/idbSaveStorage';
import { type PageLike, type StoreDeps } from '../../src/app/gameStore';
import { createWebInstanceGuard, type ChannelLike } from '../../src/platform/web/tabGuard';

const SEC = 1000;
const T0 = 1_700_000_000_000;

class MemoryStore implements KeyValueStore {
  map = new Map<string, string>();
  getItem = (k: string) => this.map.get(k) ?? null;
  setItem = (k: string, v: string) => void this.map.set(k, v);
}

/** Counts writes on top of a real (fake-indexeddb) storage. */
function countingStorage(local: KeyValueStore) {
  const inner = createSaveStorage({ local, parseSave: parseWorldSave });
  const counter = { saves: 0 };
  const storage: SaveStorage = {
    load: () => inner.load(),
    save: async (s) => {
      counter.saves += 1;
      await inner.save(s);
    },
  };
  return { storage, counter };
}

function fakeTimers() {
  const live = new Map<number, () => void>();
  let next = 1;
  let created = 0;
  return {
    every: (fn: () => void) => {
      created += 1;
      live.set(next, fn);
      return next++;
    },
    cancel: (h: unknown) => void live.delete(h as number),
    fire: () => [...live.values()].forEach((fn) => fn()),
    live: () => live.size,
    created: () => created,
  };
}

function fakePage(): PageLike & { visible: boolean; emit(type: string): void } {
  const listeners = new Map<string, Set<() => void>>();
  return {
    visible: true,
    isVisible() {
      return this.visible;
    },
    on(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(fn);
      return () => listeners.get(type)!.delete(fn);
    },
    emit(type) {
      listeners.get(type)?.forEach((fn) => fn());
    },
  };
}

/** In-memory BroadcastChannel bus with async (microtask) delivery. */
function channelBus() {
  const members = new Set<ChannelLike>();
  return () => {
    const ch: ChannelLike = {
      onmessage: null,
      postMessage(data) {
        for (const other of members) {
          if (other !== ch) queueMicrotask(() => other.onmessage?.({ data }));
        }
      },
      close: () => void members.delete(ch),
    };
    members.add(ch);
    return ch;
  };
}

let local: MemoryStore;
let clock: FakeClock;
beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  local = new MemoryStore();
  clock = fakeClock(T0);
});

type MakeStoreExtra = Partial<StoreDeps> & { channel?: ChannelLike | null };

function makeStore({ channel = null, ...extra }: MakeStoreExtra = {}) {
  const { storage, counter } = countingStorage(local);
  const timers = fakeTimers();
  const page = fakePage();
  const rng = extra.rng ?? mulberry32(11);
  const sleep = () => new Promise<void>((r) => setTimeout(r, 0));
  const store = createFarmGameStore({
    storage,
    instanceGuard: createWebInstanceGuard(channel, randomId(rng), sleep),
    clock,
    rng,
    every: timers.every,
    cancel: timers.cancel,
    sleep,
    page,
    ...extra,
  });
  return { store, counter, timers, page };
}

const buy = (s: Parameters<typeof buyPig>[0], c: Parameters<typeof buyPig>[2]) =>
  buyPig(s, { breed: 'PIG_EARTH_PINK', gender: 'FEMALE' }, c);

describe('gameStore', () => {
  it('first launch creates and persists the starter save; reload keeps it', async () => {
    const { store, counter } = makeStore();
    expect(await store.init()).toBe('ready');
    expect(counter.saves).toBe(1);
    expect(store.getSnapshot().save!.player.gold).toBe(5000);

    const again = makeStore().store;
    await again.init();
    expect(again.getSnapshot().save).toEqual(store.getSnapshot().save);
    expect(again.getSnapshot().loadSource).toBe('primary');
  });

  it('dispatch persists, notifies subscribers and emits events; reload keeps the pig', async () => {
    const { store } = makeStore();
    await store.init();
    const seen: GameEvent[][] = [];
    let notified = 0;
    store.onEvents((e) => seen.push(e));
    store.subscribe(() => notified++);
    clock.advance(5 * SEC);
    const r = await store.dispatch(buy);
    expect(r.ok).toBe(true);
    expect(notified).toBeGreaterThan(0);
    expect(seen.flat()).toContainEqual(expect.objectContaining({ type: 'DISCOVERY' }));

    const reloaded = makeStore().store;
    await reloaded.init();
    expect(reloaded.getSnapshot().save!.pigs).toHaveLength(1);
  });

  it('a failed action does not persist or change state', async () => {
    const { store, counter } = makeStore();
    await store.init();
    const before = store.getSnapshot().save;
    const writes = counter.saves;
    const r = await store.dispatch((s, c) => sellPig(s, { pigId: 'nope' }, c));
    expect(r).toEqual({ ok: false, error: 'PIG_NOT_FOUND' });
    expect(counter.saves).toBe(writes);
    expect(store.getSnapshot().save).toBe(before);
  });

  it('a clock set back freezes the world and flags it; time resumes when the clock catches up', async () => {
    const { store, timers } = makeStore();
    await store.init();
    await store.dispatch(buy);
    const pig = () => store.getSnapshot().save!;
    clock.advance(600 * SEC);
    timers.fire();
    const stamp = pig().pigs[0]!.lastTickedAt;
    expect(stamp).toBe(T0 + 600 * SEC);
    clock.set(T0 - 2 * 86_400_000); // the player sets the date back
    timers.fire();
    expect(store.getSnapshot().clockRewound).toBe(true);
    expect(pig().pigs[0]!.lastTickedAt).toBe(stamp);
    clock.set(T0 + 700 * SEC);
    timers.fire();
    expect(store.getSnapshot().clockRewound).toBe(false);
    expect(pig().pigs[0]!.lastTickedAt).toBe(T0 + 700 * SEC);
  });

  it('one global interval; ticks advance time and persist on events', async () => {
    const { store, counter, timers } = makeStore();
    await store.init();
    await store.dispatch(buy);
    expect(timers.live()).toBe(1);
    const writes = counter.saves;
    clock.advance(7 * 3600 * SEC); // hunger 100 → 44: drops into the "low" care level → PIG_NEED_DROPPED
    timers.fire();
    await store.flush();
    expect(store.getSnapshot().save!.pigs[0]!.hunger).toBeCloseTo(44, 6);
    expect(counter.saves).toBe(writes + 1);
    for (let i = 0; i < 10; i++) timers.fire();
    expect(timers.created()).toBe(1);
  });

  it('autosaves every 30 s even without events', async () => {
    const { store, counter, timers } = makeStore();
    await store.init();
    const writes = counter.saves;
    clock.advance(10 * SEC);
    timers.fire();
    expect(counter.saves).toBe(writes);
    clock.advance(SAVE.AUTOSAVE_MS);
    timers.fire();
    await store.flush();
    expect(counter.saves).toBe(writes + 1);
  });

  it('hidden stops the loop and persists; visible ticks and restarts it; pagehide persists', async () => {
    const { store, counter, timers, page } = makeStore();
    await store.init();
    await store.dispatch(buy);
    const writes = counter.saves;
    page.visible = false;
    page.emit('visibilitychange');
    await store.flush();
    expect(timers.live()).toBe(0);
    expect(counter.saves).toBe(writes + 1);

    clock.advance(3600 * SEC); // one hour: -8 hunger
    page.visible = true;
    page.emit('visibilitychange'); // > 30 s since the last write → autosave
    await store.flush();
    expect(counter.saves).toBe(writes + 2);
    expect(timers.live()).toBe(1);
    expect(store.getSnapshot().save!.pigs[0]!.hunger).toBeCloseTo(92, 6);

    page.emit('pagehide');
    await store.flush();
    expect(counter.saves).toBe(writes + 3);
  });

  it('second tab goes read-only and never writes; the first keeps writing', async () => {
    const bus = channelBus();
    const a = makeStore({ channel: bus() });
    await a.store.init();
    const b = makeStore({ channel: bus(), rng: mulberry32(12) }); // distinct tab id
    await b.store.init();

    expect(a.store.getSnapshot().readOnly).toBe(false);
    expect(b.store.getSnapshot().readOnly).toBe(true);
    expect(b.counter.saves).toBe(0);
    expect(await b.store.dispatch(buy)).toEqual({ ok: false, error: 'INVALID_REQUEST' });
    clock.advance(SAVE.AUTOSAVE_MS * 2);
    b.timers.fire();
    await b.store.flush();
    expect(b.counter.saves).toBe(0);
    expect((await a.store.dispatch(buy)).ok).toBe(true);
  });

  it('corrupt save → recovery, nothing written until "start new"', async () => {
    local.setItem(SAVE.MIRROR_KEY, '{broken');
    const { store, counter } = makeStore();
    expect(await store.init()).toBe('recovery');
    expect(counter.saves).toBe(0);
    expect(local.getItem(SAVE.MIRROR_KEY)).toBe('{broken');
    await store.startNewGame();
    expect(store.getSnapshot().status).toBe('ready');
    expect(counter.saves).toBe(1);
  });

  it('too-new save → refuses actions and never overwrites', async () => {
    const future = JSON.stringify({ schemaVersion: WORLD_SAVE_VERSION + 1 });
    local.setItem(SAVE.MIRROR_KEY, future);
    const { store, counter } = makeStore();
    expect(await store.init()).toBe('tooNew');
    expect(await store.dispatch(buy)).toEqual({ ok: false, error: 'INVALID_REQUEST' });
    await store.startNewGame();
    expect(counter.saves).toBe(0);
    expect(local.getItem(SAVE.MIRROR_KEY)).toBe(future);
  });

  it('import: invalid leaves the save untouched; valid replaces it and backs up the old one', async () => {
    const { store } = makeStore();
    await store.init();
    await store.dispatch(buy);
    const current = store.getSnapshot().save!;
    expect((await store.importSave('{bad')).ok).toBe(false);
    expect(store.getSnapshot().save).toBe(current);

    const other = { ...current, pigs: [], player: { ...current.player, gold: 42 } };
    expect((await store.importSave(JSON.stringify(other))).ok).toBe(true);
    expect(store.getSnapshot().save!.player.gold).toBe(42);
    // The backup key holds the world save as it was before the import.
    const backup = parseWorldSave(local.getItem(SAVE.BACKUP_KEY)!);
    expect(backup.ok && farmOf(backup.save)).toEqual(current);
  });

  it('a failed write sets saveError, keeps state, retries 1 s → 5 s → 30 s, clears on success', async () => {
    const delays: number[] = [];
    const wakers: (() => void)[] = [];
    const sleep = (ms: number) => {
      delays.push(ms);
      return new Promise<void>((r) => wakers.push(r));
    };
    const { storage: real } = countingStorage(local);
    let failing = true;
    let inFlight = 0;
    let overlapped = false;
    const storage: SaveStorage = {
      load: () => real.load(),
      save: async (s) => {
        inFlight += 1;
        if (inFlight > 1) overlapped = true;
        await new Promise((r) => setTimeout(r, 0));
        inFlight -= 1;
        if (failing) throw new Error('disk full');
        await real.save(s);
      },
    };
    const guard = createWebInstanceGuard(null, 't', async () => {});
    const { store } = makeStore({ storage, instanceGuard: guard, sleep });
    await store.init();
    expect(store.getSnapshot().saveError).toBe(true);
    expect(store.getSnapshot().status).toBe('ready');

    const r = await store.dispatch(buy);
    expect(r.ok).toBe(true);
    expect(store.getSnapshot().save!.pigs).toHaveLength(1); // memory state kept
    expect(delays).toEqual([1000]); // one pending retry, not one per failure

    for (let i = 0; i < 4; i++) {
      wakers.shift()!();
      await new Promise((r) => setTimeout(r, 5));
      await store.flush();
    }
    expect(delays).toEqual([1000, 5000, 30_000, 30_000, 30_000]);
    expect(store.getSnapshot().saveError).toBe(true);

    failing = false;
    wakers.shift()!();
    await new Promise((r) => setTimeout(r, 5));
    await store.flush();
    expect(store.getSnapshot().saveError).toBe(false);
    expect(overlapped).toBe(false);

    const reloaded = makeStore().store;
    await reloaded.init();
    expect(reloaded.getSnapshot().save!.pigs).toHaveLength(1);
  });
});

describe('gameStore event origins and rejections (spec §11.3)', () => {
  it('load tick is catchup, loop ticks tick, dispatch action, visible again catchup', async () => {
    const { store, timers, page } = makeStore();
    const origins: string[] = [];
    store.onEvents((_e, origin) => origins.push(origin));
    await store.init(); // first launch: the catch-up tick has no events yet
    await store.dispatch(buy);
    expect(origins).toEqual(['action']);

    for (let i = 0; i < 15; i += 1) { // hunger reaches 0 → PIG_HUNGRY_ZERO on a loop tick (NH-1)
      clock.advance(8 * 60 * SEC);
      timers.fire();
    }
    expect(origins.at(-1)).toBe('tick');

    clock.advance(9 * 3600 * SEC); // the PC slept with the window open: time away, not time played
    timers.fire();
    expect(origins.at(-1)).toBe('catchup');

    page.visible = false;
    page.emit('visibilitychange');
    clock.advance(4 * 3600 * SEC); // long enough for world events (sick / adult)
    page.visible = true;
    page.emit('visibilitychange');
    await store.flush();
    expect(origins.at(-1)).toBe('catchup');
  });

  it('a rejected dispatch or import goes to onReject, not onEvents', async () => {
    const { store } = makeStore();
    await store.init();
    const rejects: string[] = [];
    const events: unknown[] = [];
    store.onReject((e) => rejects.push(e));
    store.onEvents((e) => events.push(e));
    await store.dispatch((s, c) => sellPig(s, { pigId: 'nope' }, c));
    await store.importSave('{not json');
    expect(rejects).toEqual(['PIG_NOT_FOUND', expect.any(String)]);
    expect(events).toEqual([]);
  });
});

describe('gameStore survives exceptions (A2)', () => {
  it('a throwing tick keeps the loop alive, state and disk untouched, reports once per minute', async () => {
    let boom = false;
    const logged: string[] = [];
    const rejects: string[] = [];
    const { store, counter, timers } = makeStore({
      advanceWorld: (state) => {
        if (boom) throw new Error('tick exploded');
        return { state, events: [] };
      },
      reportError: (where, e) => logged.push(`${where}:${(e as Error).message}`),
    });
    await store.init();
    store.onReject((e) => rejects.push(e));
    await store.flush();
    const before = store.getSnapshot().save;
    const writes = counter.saves;
    boom = true;
    for (let i = 0; i < 5; i++) timers.fire();
    await store.flush();
    expect(logged).toEqual(Array(5).fill('tick:tick exploded'));
    expect(rejects).toEqual(['INTERNAL_ERROR']); // rate limited
    expect(store.getSnapshot().save).toBe(before);
    expect(counter.saves).toBe(writes);
    expect(timers.live()).toBe(1);
    clock.advance(61 * SEC);
    timers.fire();
    expect(rejects).toEqual(['INTERNAL_ERROR', 'INTERNAL_ERROR']);
    boom = false;
    timers.fire(); // recovers
    expect(store.getSnapshot().status).toBe('ready');
  });

  it('a throwing action is rejected with INTERNAL_ERROR and does not persist', async () => {
    const { store, counter } = makeStore();
    await store.init();
    await store.flush();
    const writes = counter.saves;
    const r = await store.dispatch(() => {
      throw new Error('action exploded');
    });
    expect(r).toEqual({ ok: false, error: 'INTERNAL_ERROR' });
    expect(counter.saves).toBe(writes);
  });
});

describe('gameStore write coalescing (B1)', () => {
  it('ten dispatches in a row cost at most two disk writes and answer before the disk does', async () => {
    const { store, counter } = makeStore();
    await store.init();
    await store.flush();
    const writes = counter.saves;
    let answered = 0;
    const all = Array.from({ length: 10 }, () => store.dispatch(buy).then((r) => { answered += r.ok ? 1 : 0; }));
    await Promise.all(all);
    expect(answered).toBeGreaterThan(0); // actions resolved without waiting for the write queue
    await store.flush();
    expect(counter.saves - writes).toBeLessThanOrEqual(2);
    expect(store.getSnapshot().save).not.toBeNull();
  });
});
