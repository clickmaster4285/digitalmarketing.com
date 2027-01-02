// src/content/locations/subpage-san-antonio-seo.ts
// Content for the /search-engine-optimization/locations/seo-services-san-antonio
// sub page. Only the hero comes from here: the sections below it are added in
// the ERP visual editor, so the generic San Antonio city copy is not rendered.

import type { SubPageContent } from "./subpage-atlanta-seo";

export const sanAntonioSeoSubPage: SubPageContent = {
  slug: "seo-services-san-antonio",
  serviceSlug: "search-engine-optimization",
  cityDisplay: "San Antonio",
  stateDisplay: "TX",
  metaTitle: "San Antonio SEO Agency | Local SEO Services",
  metaDescription:
    "Local SEO services for San Antonio, TX businesses: technical fixes, content built on real search intent, and authority link building. Book a free strategy call.",
  heroOnly: true,
  hero: {
    eyebrow: "San Antonio · SEO Services",
    title: "SEO Services in San Antonio",
    titleHighlight: "",
    paragraphs: [
      "We help San Antonio businesses get found on Google by the customers already searching for what they offer.",
    ],
    ctaPrimary: "Get a Free SEO Audit",
    ctaSecondary: "Talk to an SEO Expert",
    serving: "Serving San Antonio, TX.",
  },
  // Required by SubPageContent but not rendered while `heroOnly` is set.
  ctaTop: { title: "", description: "", description2: "", cta: "", note: "" },
  about: { title: "", paragraphs: [], workWithTitle: "", workWith: [] },
  process: { title: "", intro: "", steps: [] },
  whyChoose: { title: "", items: [] },
  results: { title: "", items: [], note: "" },
  industries: { title: "", intro: "", items: [] },
  faqs: [],
  ctaBottom: { title: "", description: "", cta: "" },
};
