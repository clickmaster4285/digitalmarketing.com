// src/content/locations/seoCityOverrides.ts
// SEO-specific copy for generic /search-engine-optimization/locations/{city}
// pages. Those pages reuse the city's digital marketing entry from
// locationPagesData, which other pages also render, so SEO-only wording is
// overridden here instead of being changed in the shared entry.

import type { LocationData } from "./locationPagesData";

interface SeoCityOverride {
  introductionTitle: string;
  whyChooseTitle: string;
  processTitle: string;
  industriesTitle: string;
  caseStudiesTitle: string;
  areasServedTitle: string;
  faqs: LocationData["faqs"];
}

const SEO_CITY_OVERRIDES: Record<string, SeoCityOverride> = {
  "digital-marketing-agency-des-moines": {
    introductionTitle: "Meet the Team Behind Our SEO Services in Des Moines",
    whyChooseTitle: "What Makes This Des Moines SEO Agency Different",
    processTitle: "How Our SEO Agency Builds Your Strategy",
    industriesTitle: "Industries Our SEO Agency Serves in Des Moines",
    caseStudiesTitle: "Case Studies From Our Des Moines SEO Agency",
    areasServedTitle: "Areas Our Des Moines SEO Agency Covers",
    faqs: [
      {
        question: "What is an SEO agency, in simple terms?",
        answer:
          "An SEO agency is a company that helps your website show up when people search on Google, through things like technical fixes, on-page optimization, content, and local SEO, so you don't have to learn it all yourself while running your business day to day.",
      },
      {
        question: "What does an SEO agency actually do?",
        answer:
          "Day to day, it's researching what your customers search for, fixing technical issues, improving pages and content, and managing your Google Business Profile, then tracking rankings, traffic, and leads closely to see what's actually bringing in customers.",
      },
      {
        question: "What questions should I ask before hiring an SEO agency?",
        answer:
          "Ask how they measure success, whether you'll keep ownership of your website, analytics, and Google Business Profile, who specifically will manage your SEO, and if they can show real results from businesses similar to yours.",
      },
      {
        question: "How is SEO different from paid advertising?",
        answer:
          "Paid ads put you in front of searchers for as long as you're paying for the clicks. SEO focuses on earning visibility in the organic results and the local map pack, which usually takes longer to build but doesn't stop the moment ad spend does.",
      },
      {
        question: "How much do SEO services in Des Moines cost?",
        answer:
          "Pricing depends on your industry, your competition, and the current condition of your website. Some businesses need more technical and content work, others mainly need local SEO, so costs vary rather than following one flat rate.",
      },
    ],
  },
};

/** Applies the city's SEO copy, if it has any; other cities are unchanged. */
export const withSeoCityOverrides = (location: LocationData): LocationData => {
  const seo = SEO_CITY_OVERRIDES[location.slug];
  if (!seo) return location;
  return {
    ...location,
    introduction: { ...location.introduction, title: seo.introductionTitle },
    whyChooseSection: { ...location.whyChooseSection, title: seo.whyChooseTitle },
    processSection: { ...location.processSection, title: seo.processTitle },
    industriesSection: { ...location.industriesSection, title: seo.industriesTitle },
    caseStudies: location.caseStudies && {
      ...location.caseStudies,
      title: seo.caseStudiesTitle,
    },
    areasServed: location.areasServed && {
      ...location.areasServed,
      title: seo.areasServedTitle,
    },
    faqs: seo.faqs,
  };
};
