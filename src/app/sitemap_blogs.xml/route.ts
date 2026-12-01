import { cmsUrlElements, getCmsSitemapEntries, urlsetResponse } from '@/lib/seo/cmsSitemap';

// Blog posts published in the ERP (Page Creation): slugs under /blog/ or
// /blogs/, or pageType blog/article/post (see cmsSitemapSection).
// Refreshed with the ERP page cache (tag "cms-page", see /api/erp-revalidate).
export const revalidate = 300;

export async function GET() {
  const lastMod = new Date().toISOString().split('T')[0];
  return urlsetResponse(cmsUrlElements(await getCmsSitemapEntries('blogs'), lastMod));
}
