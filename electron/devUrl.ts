// The address `npm run dev:desktop` loads. The query travels apart from UNIN_DEV_URL (UNIN_DEV_QUERY): main.ts lets
// requests and navigation through by the UNIN_DEV_URL prefix, so a query inside that variable would block every file.

/** `devUrl` plus the query (with or without its "?"); no query leaves `devUrl` as it is. */
export function devPageUrl(devUrl: string, query?: string | null): string {
  const q = (query ?? '').replace(/^\?/, '');
  return q ? `${devUrl}?${q}` : devUrl;
}
