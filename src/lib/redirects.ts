/** 301s answered by the middleware (old service URLs -> their canonical page). */
export const SERVICE_REDIRECTS: Record<string, string> = {
  "/search-engine-optimization/off-page-seo":
    "/search-engine-optimization/off-page-seo-link-building",
  "/search-engine-optimization/website-audit":
    "/search-engine-optimization/seo-audit",
  // Rendered the same content as the CRO category hub.
  "/conversion-rate-optimization/cro-services": "/conversion-rate-optimization",
  // Duplicated the e-commerce category hub (see CONSOLIDATED_SERVICE_SLUGS).
  "/ecommerce-services/ecommerce-development": "/ecommerce-services",
  // Old Albuquerque SEO location URL (was a 404).
  "/search-engine-optimization/locations/albuquerque":
    "/search-engine-optimization/locations/seo-services-albuquerque",
};

/**
 * Every path that redirects (middleware above plus the page redirects in
 * next.config.js `redirects()`; keep both in sync). Never listed in a sitemap.
 */
export const REDIRECT_SOURCES: ReadonlySet<string> = new Set([
  ...Object.keys(SERVICE_REDIRECTS),
  "/locations/seo-services-tampa",
  "/locations/seo-services-seattle",
  "/locations/seo-services-phoenix",
  "/locations/seo-services-richmond",
]);
