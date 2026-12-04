import type { Metadata } from "next";
import { metadataRobots, safeMetadataUrl, serializeJsonLd } from "./cms";
import { normalizeMetadataText } from "./serviceMetadata";
import {
  normalizeEditPath,
  parseEditedPagesList,
  parsePageEdits,
  type EditedPageEntry,
  type PageEdits,
} from "./pageEdits";

/**
 * Server-side access to ERP edited pages. Every failure (unset env, dead
 * host, non-JSON body, timeout) resolves to "no edits" so the site renders
 * exactly as it would without the ERP.
 */

// This fetch's TTL becomes the ISR revalidate window of every page. At 5s
// nearly every request (e.g. each crawler hit) served a STALE page and
// triggered a background re-render plus ERP calls, competing for CPU with
// page responses and image optimization. Visitors still get edits live via
// <ErpPageEdits /> polling (no-store), and POST /api/cms/revalidate makes
// server HTML update instantly; without the webhook it lags at most 60s.
const REVALIDATE_SECONDS = 60;
// The ERP's public API regularly takes 3-4 s; a 3 s timeout made every
// request fail. Same budget as created pages (lib/cms.ts).
const TIMEOUT_MS = 5000;
const FAILURE_TTL_MS = 15_000;

/** Next.js data-cache tag on every ERP request; see /api/cms/revalidate. */
export const PAGE_EDITS_CACHE_TAG = "erp-page-edits";

function erpBase(): { base: string; domain: string } | null {
  const apiUrl = process.env.CMS_API_URL?.trim();
  const domain = process.env.CMS_SITE_DOMAIN?.trim();
  if (!apiUrl || !domain) return null;
  try {
    const url = new URL(apiUrl);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) {
      return null;
    }
    return {
      base: `${url.origin}${url.pathname}`.replace(/\/+$/, ""),
      domain: encodeURIComponent(domain),
    };
  } catch {
    return null;
  }
}

function devWarn(message: string, error?: unknown) {
  if (process.env.NODE_ENV !== "production") {
    console.warn(`[erp-page-edits] ${message}`, error instanceof Error ? error.message : (error ?? ""));
  }
}

// Remembers failed endpoints briefly so a dead ERP costs one timeout per
// FAILURE_TTL_MS, not one per page render. Successful responses are cached by
// the Next.js data cache (revalidate: REVALIDATE_SECONDS, tag above).
const failedUntil = new Map<string, number>();

/** Forget remembered failures (called after an on-demand revalidation). */
export function clearPageEditFailures() {
  failedUntil.clear();
  liveCache.clear();
}

type ErpResult = { status: number; body: unknown } | null;

/**
 * `live` requests (the browser's live-update polling via /api/cms/*) bypass
 * the Next.js data cache, which serves stale data first and refreshes in the
 * background, so a just-published edit would only show on the second poll.
 * They are deduped for LIVE_TTL_MS so many open tabs cost one ERP request.
 * Page renders keep the data cache so pages stay statically cacheable.
 */
export interface ErpFetchOptions {
  live?: boolean;
}

const LIVE_TTL_MS = 2_000;
const liveCache = new Map<string, { at: number; value: Promise<ErpResult> }>();

async function requestErpJson(url: string, live: boolean): Promise<ErpResult> {
  const until = failedUntil.get(url);
  if (until && until > Date.now()) return null;

  try {
    const response = await fetch(url, {
      ...(live
        ? { cache: "no-store" as const }
        : { next: { revalidate: REVALIDATE_SECONDS, tags: [PAGE_EDITS_CACHE_TAG] } }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status === 404) return { status: 404, body: null };
    if (!response.ok) throw new Error(`status ${response.status}`);
    const body: unknown = JSON.parse(await response.text());
    failedUntil.delete(url);
    return { status: response.status, body };
  } catch (error) {
    failedUntil.set(url, Date.now() + FAILURE_TTL_MS);
    devWarn(`request failed: ${url}`, error);
    return null;
  }
}

function fetchErpJson(url: string, { live = false }: ErpFetchOptions = {}): Promise<ErpResult> {
  if (!live) return requestErpJson(url, false);
  const hit = liveCache.get(url);
  if (hit && Date.now() - hit.at < LIVE_TTL_MS) return hit.value;
  const value = requestErpJson(url, true);
  liveCache.set(url, { at: Date.now(), value });
  if (liveCache.size > 500) {
    const oldest = liveCache.keys().next().value;
    if (oldest !== undefined) liveCache.delete(oldest);
  }
  return value;
}

// Last successfully fetched list: a timed-out request must not make every
// page rendered meanwhile forget which paths are edited (that page would then
// be cached without the anti-flicker script).
let lastEditedPages: EditedPageEntry[] | null = null;

export async function getEditedPages(options?: ErpFetchOptions): Promise<EditedPageEntry[]> {
  const erp = erpBase();
  if (!erp) return [];
  const result = await fetchErpJson(`${erp.base}/public/${erp.domain}/edited-pages`, options);
  if (!result) return lastEditedPages ?? [];
  lastEditedPages = parseEditedPagesList(result.body);
  return lastEditedPages;
}

export async function findEditedPage(
  path: string,
  options?: ErpFetchOptions,
): Promise<EditedPageEntry | null> {
  const normalized = normalizeEditPath(path);
  if (!normalized) return null;
  const pages = await getEditedPages(options);
  return pages.find((page) => page.path === normalized) ?? null;
}

/**
 * Edits for one path. `failed` = the ERP could not be reached (as opposed to
 * "this path has no published edits"), so callers keep what they have.
 */
export async function getPageEditsStatus(
  path: string,
  options?: ErpFetchOptions,
): Promise<{ edits: PageEdits | null; failed: boolean }> {
  const entry = await findEditedPage(path, options);
  const erp = erpBase();
  if (!entry || !erp) return { edits: null, failed: false };
  // GET /edited-pages/:slug (home: /edited-page?slug=/): edits as `sections`
  // (incl. sectionPaste) plus the full SEO with schema.
  const endpoint =
    entry.path === "/"
      ? `${erp.base}/public/${erp.domain}/edited-page?slug=%2F`
      : `${erp.base}/public/${erp.domain}/edited-pages${entry.path.split("/").map(encodeURIComponent).join("/")}`;
  const result = await fetchErpJson(endpoint, options);
  if (!result) return { edits: null, failed: true };
  if (result.status === 404) return { edits: null, failed: false };
  return { edits: parsePageEdits(result.body), failed: false };
}

/** Edits for one path, or null. Checks the edited-pages list first. */
export async function getPageEdits(
  path: string,
  options?: ErpFetchOptions,
): Promise<PageEdits | null> {
  return (await getPageEditsStatus(path, options)).edits;
}

/**
 * Edited URLs whose JSON-LD was replaced in the ERP (Page & SEO tab,
 * `seo.replaceSchema: true`), mapped to their new schema, one serialized
 * ld+json body per object (`[]` = no schema). Every other URL is absent and
 * keeps its own JSON-LD. Same cached requests as the page renders (tag
 * PAGE_EDITS_CACHE_TAG), so the root layout stays static. Fails open: an
 * unreachable ERP yields no overrides.
 */
export async function getSchemaOverrides(): Promise<Record<string, string[]>> {
  try {
    const pages = await getEditedPages();
    const entries = await Promise.all(
      pages.map(async (page): Promise<[string, string[]] | null> => {
        const edits = await getPageEdits(page.path).catch(() => null);
        if (!edits?.replaceSchema) return null;
        return [page.path, edits.schema.map((entry) => serializeJsonLd(entry))];
      }),
    );
    return Object.fromEntries(entries.filter((entry): entry is [string, string[]] => entry !== null));
  } catch {
    return {};
  }
}

/**
 * Overlays edited-page SEO onto a route's own metadata. Returns `base`
 * unchanged when the path has no published edits or the ERP is unreachable.
 */
export async function applyEditedPageSeo(path: string, base: Metadata): Promise<Metadata> {
  const entry = await findEditedPage(path).catch(() => null);
  if (!entry) return base;
  const edits = await getPageEdits(entry.path).catch(() => null);
  const seo = edits?.seo ?? {};

  const title = seo.title ? normalizeMetadataText(seo.title, 60) : undefined;
  const description = seo.description ? normalizeMetadataText(seo.description, 155) : undefined;
  const ogTitle = seo.ogTitle ? normalizeMetadataText(seo.ogTitle, 60) : title;
  const ogDescription = seo.ogDescription
    ? normalizeMetadataText(seo.ogDescription, 155)
    : description;
  const ogImage = safeMetadataUrl(seo.ogImage);
  const canonical = safeMetadataUrl(seo.canonicalUrl);
  const robots = entry.noindex
    ? { index: false, follow: true }
    : seo.robots
      ? metadataRobots(seo.robots)
      : undefined;

  const metadata: Metadata = { ...base };
  if (title) metadata.title = title;
  if (description) metadata.description = description;
  if (seo.keywords?.length) metadata.keywords = seo.keywords;
  if (canonical) metadata.alternates = { ...base.alternates, canonical };
  if (robots) metadata.robots = robots;
  if (ogTitle || ogDescription || ogImage || canonical) {
    metadata.openGraph = {
      ...base.openGraph,
      ...(ogTitle ? { title: ogTitle } : {}),
      ...(ogDescription ? { description: ogDescription } : {}),
      ...(ogImage ? { images: [ogImage] } : {}),
      ...(canonical ? { url: canonical } : {}),
    };
  }
  if (base.twitter && (ogTitle || ogDescription || ogImage)) {
    metadata.twitter = {
      ...base.twitter,
      ...(ogTitle ? { title: ogTitle } : {}),
      ...(ogDescription ? { description: ogDescription } : {}),
      ...(ogImage ? { images: [ogImage] } : {}),
    };
  }
  return metadata;
}
