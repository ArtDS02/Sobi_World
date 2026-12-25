// The dev flag of the layered 2D map in the game (`?dev&m2d`, optionally `m2d=<pack folder>`): what the address asks for. Pure;
// the caller adds the `import.meta.env.DEV` check, so a build only draws its own packs (assets/maps2d).

/** Where the Deep Forest's pack lies when the flag names no folder (served by the dev server). */
export const DEFAULT_PACK_BASE = '/art_inbox/.codex/map-2d/rung-sau-goi';

/** Decodes one query component like the browser does ('+' is a space); a broken escape yields null. */
function decodePart(part: string): string | null {
  try {
    return decodeURIComponent(part.replace(/\+/g, ' '));
  } catch {
    return null;
  }
}

/** The query string as name -> first value, split by plain string work (no browser API in logic/). */
function parseQuery(search: string): Map<string, string | null> {
  const out = new Map<string, string | null>();
  const body = search.startsWith('?') ? search.slice(1) : search;
  for (const pair of body.split('&')) {
    if (pair === '') continue;
    const eq = pair.indexOf('=');
    const name = decodePart(eq < 0 ? pair : pair.slice(0, eq));
    if (name === null || out.has(name)) continue;
    out.set(name, eq < 0 ? '' : decodePart(pair.slice(eq + 1)));
  }
  return out;
}

/** The folder of the pack the address asks for, or null: no flag, or a folder that is not a plain path on this server. */
export function packBaseOf(search: string): string | null {
  const q = parseQuery(search);
  if (!q.has('dev') || !q.has('m2d')) return null;
  const raw = q.get('m2d');
  if (raw === null || raw === undefined) return null;
  const value = raw.trim();
  if (value === '') return DEFAULT_PACK_BASE;
  return /^\/[\w./-]*$/.test(value) && !value.includes('..') && !value.startsWith('//') ? value.replace(/\/+$/, '') : null;
}
