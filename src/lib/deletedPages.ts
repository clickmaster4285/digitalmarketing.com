import { normalizeSitePath } from "./pageEdits";

/**
 * URLs deleted through ERP Page Delete Requests (marked Done):
 * GET {CMS_API_URL}/public/{CMS_SITE_DOMAIN}/deleted-pages.
 *
 * Read by the middleware on every page request (they answer 410 Gone) and by
 * the sitemaps. Server only. Kept in memory for TTL_MS with one shared
 * in-flight request, so the ERP (rate limited per IP) sees at most one call
 * per TTL window. POST /api/erp-revalidate clears it right after a change.
 *
 * Fails open: on a network error, 5xx or invalid JSON the last good set is
 * kept, so an outage neither takes pages offline nor brings deleted ones back.
 */

const TTL_MS = 30_000;
const TIMEOUT_MS = 5000;
const PATH_PATTERN = /^\/[^\s?#]{1,2047}$/;

interface DeletedPathsState {
  paths: Set<string> | null;
  fetchedAt: number;
  inFlight: Promise<Set<string>> | null;
}

// On globalThis so the middleware and the revalidate route share one cache
// when they run in the same Node.js process (middleware runtime "nodejs").
const STATE_KEY = Symbol.for("clickmasters.erpDeletedPaths");
const globalStore = globalThis as typeof globalThis & { [STATE_KEY]?: DeletedPathsState };
function state(): DeletedPathsState {
  globalStore[STATE_KEY] ??= { paths: null, fetchedAt: 0, inFlight: null };
  return globalStore[STATE_KEY];
}

function endpoint(): string | null {
  const apiUrl = process.env.CMS_API_URL?.trim();
  const domain = process.env.CMS_SITE_DOMAIN?.trim();
  if (!apiUrl || !domain) return null;
  try {
    const url = new URL(apiUrl);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
    const base = `${url.origin}${url.pathname}`.replace(/\/+$/, "");
    return `${base}/public/${encodeURIComponent(domain)}/deleted-pages`;
  } catch {
    return null;
  }
}

/** `{ data: { pages: [{ path }] } }` -> normalized paths (never "/"). */
export function parseDeletedPages(payload: unknown): Set<string> {
  const paths = new Set<string>();
  const data =
    typeof payload === "object" && payload !== null ? (payload as { data?: unknown }).data : undefined;
  const pages =
    typeof data === "object" && data !== null ? (data as { pages?: unknown }).pages : undefined;
  if (!Array.isArray(pages)) throw new Error("deleted-pages response must contain data.pages");
  for (const page of pages) {
    const raw = typeof page === "object" && page !== null ? (page as { path?: unknown }).path : undefined;
    if (typeof raw !== "string" || !PATH_PATTERN.test(raw)) continue;
    const path = normalizeSitePath(raw);
    if (path && path !== "/") paths.add(path);
  }
  return paths;
}

async function load(url: string): Promise<Set<string>> {
  // No `cache: "no-store"`: that would force ISR sitemaps to render
  // dynamically. Next.js 15 doesn't cache fetch by default; the in-memory TTL
  // above is the cache.
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
  return parseDeletedPages(JSON.parse(await response.text()));
}

/** Deleted paths (normalized with normalizeSitePath). Never throws. */
export async function getDeletedPaths(): Promise<Set<string>> {
  const url = endpoint();
  if (!url) return new Set();
  const current = state();
  const dev = process.env.NODE_ENV === "development";
  if (!dev && current.paths && Date.now() - current.fetchedAt < TTL_MS) return current.paths;
  if (current.inFlight) return current.inFlight;

  current.inFlight = load(url)
    .then((paths) => {
      current.paths = paths;
      return paths;
    })
    .catch((error) => {
      console.error(
        `[erp-deleted-pages] ${error instanceof Error ? error.message : String(error)}; keeping the last good list`,
      );
      return current.paths ?? new Set<string>();
    })
    .finally(() => {
      // Failures also wait a TTL before the next try: a dead ERP costs one
      // timeout per window, not one per request.
      current.fetchedAt = Date.now();
      current.inFlight = null;
    });
  return current.inFlight;
}

/** Whether a request path (any case, trailing slash, query) is deleted. */
export async function isDeletedPath(pathname: string): Promise<boolean> {
  const path = normalizeSitePath(pathname);
  if (!path || path === "/") return false;
  return (await getDeletedPaths()).has(path);
}

/** Next request re-fetches the list (keeps the last good copy meanwhile). */
export function clearDeletedPathsCache() {
  state().fetchedAt = 0;
}
