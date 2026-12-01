import { getDeletedPaths } from "./deletedPages";
import { normalizeSitePath } from "./pageEdits";
import { getEditedPages } from "./pageEdits.server";

/**
 * Drops URLs a sitemap must not list:
 *  - pages set to noindex in ERP Page Editing (they render
 *    `<meta name="robots" content="noindex">`, see applyEditedPageSeo);
 *  - pages deleted in the ERP (Page Delete Requests; they answer 410).
 * Uses the same cached lists as the pages and the middleware; if the ERP is
 * unreachable nothing extra is dropped (deleted pages keep the last good list).
 */
export async function withoutErpNoindex(urls: string[]): Promise<string[]> {
  const [edited, deleted] = await Promise.all([
    getEditedPages().catch(() => []),
    getDeletedPaths(),
  ]);
  const noindex = new Set(edited.filter((page) => page.noindex).map((page) => page.path));
  if (noindex.size === 0 && deleted.size === 0) return urls;
  return urls.filter((url) => {
    let path: string;
    try {
      path = new URL(url, "https://clickmastersdigitalmarketing.com").pathname;
    } catch {
      return true;
    }
    if (noindex.has(path.replace(/\/+$/, "") || "/")) return false;
    const normalized = normalizeSitePath(path);
    return !(normalized && deleted.has(normalized));
  });
}
