import { withoutErpNoindex } from "@/lib/sitemapFilters";
import { cmsUrlElements, getCmsSitemapEntries } from "@/lib/seo/cmsSitemap";
import {
  getAllCitySlugs,
  getServiceCityUrlSlug,
} from "@/content/locations/serviceLocations";

const siteUrl = "https://clickmastersdigitalmarketing.com";
const SERVICE = "pay-per-click";

export async function GET() {
  const lastMod = new Date().toISOString().split("T")[0];
  const urls = new Set<string>();

  // Every base city → canonical PPC URL
  for (const city of getAllCitySlugs()) {
    const urlSlug = getServiceCityUrlSlug(SERVICE, city);
    urls.add(`${siteUrl}/${SERVICE}/locations/${urlSlug}`);
  }

  const sorted = await withoutErpNoindex(Array.from(urls).sort());
  const xmlUrls = [
    ...sorted.map(
      (u) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${lastMod}</lastmod>\n  </url>`
    ),
    // ERP-created pages under /pay-per-click/locations/.
    ...cmsUrlElements(await getCmsSitemapEntries("ppc_locations", urls), lastMod),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlUrls.join("\n")}\n</urlset>\n`;

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}