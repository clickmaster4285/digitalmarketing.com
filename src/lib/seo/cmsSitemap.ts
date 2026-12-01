import { isMainServiceSlug } from "../../content/locations/serviceLocations";
import { getCmsPageList, type CmsPageSummary } from "../cms";
import { getDeletedPaths } from "../deletedPages";
import { normalizeSitePath } from "../pageEdits";
import { getEditedPages } from "../pageEdits.server";
import { REDIRECT_SOURCES } from "../redirects";

/**
 * Which of this site's sitemaps lists each published ERP-created page. Every
 * indexable ERP page is in exactly one of them, split the same way as the
 * site's own pages. Server only.
 */

export const SITE_URL = "https://clickmastersdigitalmarketing.com";

/** Every sitemap route (expired by POST /api/erp-revalidate). */
export const SITEMAP_ROUTES = [
  "/sitemap_index.xml",
  "/sitemap_pages.xml",
  "/sitemap_services.xml",
  "/sitemap_blogs.xml",
  "/sitemap_digital_marketing_locations.xml",
  "/sitemap_locations.xml",
  "/sitemap_seo_locations.xml",
  "/sitemap_ppc_locations.xml",
  "/sitemap_social_media_locations.xml",
  "/sitemap_erp_pages.xml",
] as const;

export type SitemapSection =
  | "pages"
  | "services"
  | "blogs"
  | "locations"
  | "seo_locations"
  | "ppc_locations"
  | "social_media_locations";

/** /{service}/locations/{city} pages that have their own sitemap. */
const SERVICE_LOCATION_SITEMAPS: Record<string, SitemapSection> = {
  "search-engine-optimization": "seo_locations",
  "pay-per-click": "ppc_locations",
  "social-media-marketing": "social_media_locations",
};

const BLOG_SEGMENTS = new Set(["blog", "blogs"]);
const BLOG_PAGE_TYPES = new Set(["blog", "article", "post"]);

/**
 * 1. URL section first: a slug nested under a section with its own sitemap
 *    goes there (a section's hub itself stays in the pages sitemap).
 * 2. Then pageType: blog/article/post -> the blog sitemap.
 * 3. Otherwise -> the general pages sitemap.
 */
export function cmsSitemapSection(page: Pick<CmsPageSummary, "slug" | "pageType">): SitemapSection {
  const segments = page.slug.split("/").filter(Boolean);
  const [first, second] = segments;
  if (segments.length >= 3 && second === "locations" && SERVICE_LOCATION_SITEMAPS[first]) {
    return SERVICE_LOCATION_SITEMAPS[first];
  }
  if (segments.length >= 2 && first === "locations") return "locations";
  if (segments.length >= 2 && BLOG_SEGMENTS.has(first)) return "blogs";
  if (segments.length >= 2 && isMainServiceSlug(first)) return "services";
  if (page.pageType && BLOG_PAGE_TYPES.has(page.pageType.toLowerCase())) return "blogs";
  return "pages";
}

export interface CmsSitemapEntry {
  path: string;
  /** YYYY-MM-DD, or undefined (use the sitemap's default). */
  lastmod?: string;
}

function day(value: string | undefined): string | undefined {
  if (!value || Number.isNaN(Date.parse(value))) return undefined;
  return new Date(value).toISOString().split("T")[0];
}

function pathOf(entry: string): string | null {
  try {
    return normalizeSitePath(new URL(entry, SITE_URL).pathname);
  } catch {
    return null;
  }
}

/**
 * Published, indexable ERP pages for one sitemap (newest first), minus paths
 * the sitemap already lists from code (`exclude`: paths or absolute URLs),
 * redirect sources, edited pages set to noindex and deleted paths. Uses the
 * cached ERP pages list; an ERP error yields [].
 */
export async function getCmsSitemapEntries(
  section: SitemapSection,
  exclude: Iterable<string> = [],
): Promise<CmsSitemapEntry[]> {
  const [pages, deleted, edited] = await Promise.all([
    getCmsPageList(),
    getDeletedPaths(),
    getEditedPages().catch(() => []),
  ]);
  const skip = new Set<string>([...REDIRECT_SOURCES, ...deleted]);
  for (const entry of exclude) {
    const path = pathOf(entry);
    if (path) skip.add(path);
  }
  for (const page of edited) if (page.noindex) skip.add(page.path.toLowerCase());

  const seen = new Set<string>();
  return pages
    .filter((page) => !page.noindex && page.slug !== "" && /^[a-z0-9_-]+(\/[a-z0-9_-]+)*$/.test(page.slug))
    .filter((page) => cmsSitemapSection(page) === section)
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .flatMap((page): CmsSitemapEntry[] => {
      const path = `/${page.slug}`;
      if (skip.has(path) || seen.has(path)) return [];
      seen.add(path);
      return [{ path, lastmod: day(page.updatedAt) ?? day(page.publishedAt) }];
    });
}

/** `<url>` elements for ERP entries, after a sitemap's own. */
export function cmsUrlElements(entries: CmsSitemapEntry[], defaultLastmod: string): string[] {
  return entries.map(
    (entry) =>
      `  <url>\n    <loc>${SITE_URL}${entry.path}</loc>\n    <lastmod>${entry.lastmod ?? defaultLastmod}</lastmod>\n  </url>`,
  );
}

export function urlsetResponse(urlElements: string[]): Response {
  const body = urlElements.length ? `${urlElements.join("\n")}\n` : "";
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
