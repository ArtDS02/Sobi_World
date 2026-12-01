// Dev aid of map2dPerfStep.ts (M2D_CPUPROFILE=1): records the page's JS while a step runs (CDP Profiler) and names what ran
// in each long busy stretch of the main thread (> 20 ms of samples with no idle between; "(program)" = native work: style, layout, GPU calls), so a slow frame gets a cause.
import type { Page } from '@playwright/test';

interface Node { id: number; callFrame: { functionName: string; url: string; lineNumber: number }; parent?: number; children?: number[] }
interface Profile { nodes: Node[]; samples: number[]; timeDeltas: number[] }

const IDLE = new Set(['(idle)', '(garbage collector)']);

/** Runs `work` under the CPU profiler; returns its busy stretches over 20 ms with their heaviest functions (self time). */
export async function profiled<T>(page: Page, work: () => Promise<T>): Promise<{ result: T; stretches: { ms: number; gcMs: number; top: string[]; app: string[] }[] }> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 200 });
  await cdp.send('Profiler.start');
  const result = await work();
  const { profile } = (await cdp.send('Profiler.stop')) as unknown as { profile: Profile };
  await cdp.detach();
  const byId = new Map(profile.nodes.map((n) => [n.id, n]));
  const parent = new Map<number, number>();
  for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
  /** The game's own functions on the sample's stack (inclusive time: what called the work). */
  const appStack = (id: number): string[] => {
    const out: string[] = [];
    for (let at: number | undefined = id; at !== undefined; at = parent.get(at)) {
      const n = byId.get(at)!;
      if (n.callFrame.url.includes('/src/')) out.push(name(n));
    }
    return out;
  };
  const name = (n: Node) => `${n.callFrame.functionName || '(anon)'}@${n.callFrame.url.split('/').pop()?.split('?')[0]}:${n.callFrame.lineNumber + 1}`;
  const stretches: { ms: number; gcMs: number; top: string[]; app: string[] }[] = [];
  let run: { us: number; gc: number; self: Map<string, number>; app: Map<string, number> } | null = null;
  const ms = (us: number) => Math.round(us / 100) / 10;
  const best = (m: Map<string, number>, k: number) => [...m].sort((a, b) => b[1] - a[1]).slice(0, k).map(([f, v]) => `${f} ${ms(v)}ms`);
  const close = () => {
    if (run && run.us > 20_000) stretches.push({ ms: ms(run.us), gcMs: ms(run.gc), top: best(run.self, 6), app: best(run.app, 8) });
    run = null;
  };
  profile.samples.forEach((id, i) => {
    const n = byId.get(id)!;
    const dt = profile.timeDeltas[i + 1] ?? 200;
    const fn = n.callFrame.functionName;
    if (fn === '(idle)') return close();
    run ??= { us: 0, gc: 0, self: new Map(), app: new Map() };
    for (const f of new Set(appStack(id))) run.app.set(f, (run.app.get(f) ?? 0) + dt);
    run.us += dt;
    if (fn === '(garbage collector)') run.gc += dt;
    if (!IDLE.has(fn)) run.self.set(name(n), (run.self.get(name(n)) ?? 0) + dt);
  });
  close();
  return { result, stretches: stretches.sort((a, b) => b.ms - a.ms).slice(0, 5) };
}
