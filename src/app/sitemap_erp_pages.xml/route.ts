import { urlsetResponse } from '@/lib/seo/cmsSitemap';

// Retired: ERP-created pages are now listed in the sitemap of their section
// (pages, services, locations, blogs; see lib/seo/cmsSitemap.ts), so each is
// in exactly one sitemap. Kept as an empty urlset (not in sitemap_index.xml)
// for crawlers that still request the old URL.
export const revalidate = 3600;

export function GET() {
  return urlsetResponse([]);
}
