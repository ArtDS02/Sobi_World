// Dev aid of map2dPerfStep.ts (M2D_TRACE=1): records a Chrome trace (DevTools tracing over CDP: tasks, GC, style, layout, paint, GPU
// process, JS samples) while the frame rate is measured, then finds every gap over SLOW_MS between two animation frames of the page
// and names what filled it: main-thread time by kind, garbage collection, the game's functions on the JS samples (file:line), what the
// GPU process did, and whether a measured window was open (`mark` sets one; a slow frame between two windows is the script's own business).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { CDPSession, Page } from '@playwright/test';

export const SLOW_MS = 25;
const CATEGORIES = ['toplevel', 'devtools.timeline', 'blink.user_timing', 'v8', 'disabled-by-default-v8.gc', 'disabled-by-default-v8.cpu_profiler', 'gpu', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.invalidationTracking', 'cc', 'viz'];

interface Event { name: string; cat: string; ph: string; ts: number; dur?: number; pid: number; tid: number; id?: string; args?: Record<string, unknown> }
interface ProfileNode { id: number; parent?: number; callFrame: { functionName: string; url?: string; lineNumber?: number } }
const ms = (us: number) => Math.round(us / 100) / 10;
const top = (m: Map<string, number>, k: number, min = 1000) => [...m].filter(([, v]) => v >= min).sort((a, b) => b[1] - a[1]).slice(0, k).map(([f, v]) => `${f} ${ms(v)}ms`);
const add = (m: Map<string, number>, k: string, v: number) => m.set(k, (m.get(k) ?? 0) + v);

export interface SlowFrame {
  point: string;
  ms: number;
  atMs: number;
  gcMs: number;
  busyMs: number;
  idleMs: number;
  kinds: string[];
  game: string[];
  leaf: string[];
  gpuProcess: string[];
  gcKinds: string[];
  /** What the other threads and the page's paint were at, from 60 ms before the gap to its end: "+ms name dur args". */
  around: string[];
}

/** A mark in the trace: `mark(page, 'P11', true)` opens the window of P11, `false` closes it. */
export const mark = (page: Page, point: string, open: boolean) => page.evaluate(`performance.mark('m2d|${point}|${open ? 'open' : 'close'}')`);

export async function startTrace(page: Page): Promise<{ stop: (save?: string) => Promise<SlowFrame[]> }> {
  const cdp: CDPSession = await page.context().browser()!.newBrowserCDPSession();
  const events: Event[] = [];
  cdp.on('Tracing.dataCollected', (e: { value: unknown[] }) => {
    for (const v of e.value) events.push(v as Event);
  });
  await cdp.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: CATEGORIES, recordMode: 'recordContinuously' } } as never);
  return {
    stop: async (save) => {
      const done = new Promise<void>((ok) => cdp.once('Tracing.tracingComplete', () => ok()));
      await cdp.send('Tracing.end');
      await done;
      await cdp.detach();
      const slow = slowFrames(events);
      if (save && slow.length > 0) {
        mkdirSync(dirname(save), { recursive: true });
        writeFileSync(save, JSON.stringify(slow, null, 1));
      }
      return slow;
    },
  };
}

/** JS samples of the renderer process: the time of each and its stack (leaf first), from the ProfileChunk events. */
function samplesOf(events: Event[], pid: number) {
  const nodes = new Map<string, ProfileNode>();
  const out: { ts: number; dt: number; id: string }[] = [];
  const clock = new Map<string, number>();
  for (const e of events) {
    if (e.pid !== pid || !e.id) continue;
    const data = (e.args as { data?: { startTime?: number; cpuProfile?: { nodes?: ProfileNode[]; samples?: number[] }; timeDeltas?: number[] } } | undefined)?.data;
    if (e.name === 'Profile') clock.set(e.id, data?.startTime ?? e.ts);
    if (e.name !== 'ProfileChunk' || !data) continue;
    for (const n of data.cpuProfile?.nodes ?? []) nodes.set(`${e.id}/${n.id}`, n);
    let t = clock.get(e.id) ?? e.ts;
    (data.cpuProfile?.samples ?? []).forEach((s, i) => {
      const dt = data.timeDeltas?.[i] ?? 0;
      t += dt;
      out.push({ ts: t, dt, id: `${e.id}/${s}` });
    });
    clock.set(e.id, t);
  }
  const label = (n: ProfileNode) => `${n.callFrame.functionName || '(anon)'}@${n.callFrame.url?.split('/').pop()?.split('?')[0] ?? ''}:${(n.callFrame.lineNumber ?? 0) + 1}`;
  const stack = (id: string) => {
    const [profile] = id.split('/');
    const names: { label: string; game: boolean }[] = [];
    for (let n = nodes.get(id); n; n = n.parent === undefined ? undefined : nodes.get(`${profile}/${n.parent}`)) names.push({ label: label(n), game: !!n.callFrame.url?.includes('/src/') });
    return names;
  };
  return { out, stack };
}

/** Every gap over SLOW_MS between two animation frames of the page that set the marks. */
export function slowFrames(events: Event[]): SlowFrame[] {
  const marks = events.filter((e) => e.name.startsWith('m2d|')).sort((a, b) => a.ts - b.ts);
  if (marks.length === 0) return [];
  const { pid, tid } = marks[0]!;
  const main = events.filter((e) => e.pid === pid && e.tid === tid && e.ph === 'X');
  const raf = events.filter((e) => e.pid === pid && e.tid === tid && e.name === 'FireAnimationFrame').map((e) => e.ts).sort((a, b) => a - b);
  const frames = raf.filter((t, i) => i === 0 || t - raf[i - 1]! > 1500);
  const js = samplesOf(events, pid);
  const gpuPids = new Set(events.filter((e) => e.name === 'process_name' && String((e.args as { name?: string } | undefined)?.name).includes('GPU')).map((e) => e.pid));
  const out: SlowFrame[] = [];
  for (let i = 1; i < frames.length; i += 1) {
    const [a, b] = [frames[i - 1]!, frames[i]!];
    if (b - a <= SLOW_MS * 1000) continue;
    const open = marks.filter((m) => m.ts <= b).at(-1);
    const [, point, state] = (open?.name ?? 'm2d|before|close').split('|');
    const within = (e: Event) => Math.max(0, Math.min(b, e.ts + (e.dur ?? 0)) - Math.max(a, e.ts));
    const kinds = new Map<string, number>();
    const gcKinds = new Map<string, number>();
    let [busy, gc] = [0, 0];
    for (const e of main) {
      const d = within(e);
      if (d <= 0) continue;
      if (e.name.endsWith('RunTask')) busy += d;
      else if (e.name === 'MinorGC' || e.name === 'MajorGC') gc += d;
      if (/GC/.test(e.name)) add(gcKinds, e.name, d);
      else if (!/RunTask|Sequence|^ThreadPool/.test(e.name)) add(kinds, e.name, d);
    }
    const game = new Map<string, number>();
    const leaf = new Map<string, number>();
    for (const s of js.out) {
      if (s.ts <= a || s.ts > b) continue;
      const names = js.stack(s.id);
      if (names[0] && !names[0].label.startsWith('(idle)')) add(leaf, names[0].label, s.dt);
      for (const n of new Set(names.filter((x) => x.game).map((x) => x.label))) add(game, n, s.dt);
    }
    const gpu = new Map<string, number>();
    for (const e of events) if (gpuPids.has(e.pid) && e.ph === 'X') add(gpu, e.name, within(e));
    const around = events
      .filter((e) => e.ts > a - 60_000 && e.ts < b && ((e.ph === 'X' && (e.dur ?? 0) > 1500 && !/RunTask/.test(e.name)) || /^(Paint|RasterTask|Layerize|UpdateLayerTree|ImageDecodeTask|Decode|LayoutInvalidationTracking|StyleRecalcInvalidationTracking|PrePaint|Draw LazyPixelRef|EventDispatch|TimerFire|XHR|FunctionCall)/.test(e.name)))
      .filter((e) => e.pid === pid || gpuPids.has(e.pid) || (e.dur ?? 0) > 3000)
      .sort((x, y) => x.ts - y.ts)
      .map((e) => `${ms(e.ts - a)} ${e.pid === pid ? (e.tid === tid ? 'main' : 'renderer') : gpuPids.has(e.pid) ? 'gpu' : 'other'} ${e.name} ${ms(e.dur ?? 0)}ms ${JSON.stringify(e.args ?? {}).slice(0, 260)}`)
      .filter((l) => !/ (WebGL|CommandBuffer\S*|v8\.callFunction|Layerize|PrePaint|FireAnimationFrame|GPUTask|CpuProfiler\S*) /.test(l) && !/(tick|loop)","isolate/.test(l))
      .slice(-120);
    out.push({
      around,
      point: state === 'open' ? point! : `outside a window (after ${point})`, ms: ms(b - a), atMs: ms(a - (open?.ts ?? a)), gcMs: ms(gc), busyMs: ms(busy), idleMs: ms(Math.max(0, b - a - busy)),
      kinds: top(kinds, 10), game: top(game, 12, 500), leaf: top(leaf, 8, 500), gpuProcess: top(gpu, 6, 2000), gcKinds: top(gcKinds, 5, 300),
    });
  }
  return out;
}

/** What the page allocates in `ms` by function (sampling heap profiler, objects already collected counted too): MB per second and the heaviest. */
export async function allocations(page: Page, ms: number) {
  interface Alloc { callFrame: { functionName: string; url: string; lineNumber: number }; selfSize: number; children: Alloc[] }
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('HeapProfiler.enable');
  await cdp.send('HeapProfiler.startSampling', { samplingInterval: 4096, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true } as never);
  await page.waitForTimeout(ms);
  const { profile } = (await cdp.send('HeapProfiler.stopSampling')) as unknown as { profile: { head: Alloc } };
  await cdp.detach();
  const by = new Map<string, number>();
  const walk = (n: Alloc) => {
    add(by, `${n.callFrame.functionName || '(anon)'}@${n.callFrame.url.split('/').pop()?.split('?')[0]}:${n.callFrame.lineNumber + 1}`, n.selfSize);
    n.children.forEach(walk);
  };
  walk(profile.head);
  const perSecond = (v: number) => Math.round((v / 1e6 / (ms / 1000)) * 100) / 100;
  return { mbPerSecond: perSecond([...by.values()].reduce((n, v) => n + v, 0)), top: [...by].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([f, v]) => `${f} ${perSecond(v)}`) };
}
