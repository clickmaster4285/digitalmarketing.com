// src/content/locations/subpage-san-antonio-seo.ts
// Content for the /search-engine-optimization/locations/seo-services-san-antonio
// sub page. Only the hero comes from here: the sections below it are added in
// the ERP visual editor, so the generic San Antonio city copy is not rendered.

import type { SubPageContent } from "./subpage-atlanta-seo";

const SITE = "https://clickmastersdigitalmarketing.com";
const PAGE_URL = `${SITE}/search-engine-optimization/locations/seo-services-san-antonio`;

// JSON-LD provided for this page: Service, FAQPage and BreadcrumbList.
const sanAntonioSeoSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "SEO Services San Antonio",
      serviceType: "Search Engine Optimization",
      url: PAGE_URL,
      description:
        "SEO services in San Antonio covering website content, technical performance, local visibility and website authority, planned around each business's industry, competitors and target audience.",
      provider: {
        "@type": "Organization",
        "@id": `${SITE}/#organization`,
        name: "Clickmasters",
        url: `${SITE}/`,
      },
      areaServed: [
        { "@type": "City", name: "San Antonio" },
        { "@type": "Place", name: "Downtown San Antonio" },
        { "@type": "City", name: "Alamo Heights" },
        { "@type": "Place", name: "Stone Oak" },
        { "@type": "Place", name: "Southtown" },
        { "@type": "Place", name: "Medical Center Area" },
        { "@type": "Place", name: "North San Antonio" },
        { "@type": "City", name: "Converse" },
        { "@type": "City", name: "Schertz" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Professional SEO Services",
        itemListElement: [
          "On-Page SEO",
          "Off-Page SEO",
          "Technical SEO",
          "Local SEO",
          "Ecommerce SEO",
          "YouTube SEO",
          "AI SEO",
          "Generative Engine Optimization (GEO)",
        ].map((name) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name },
        })),
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${PAGE_URL}#faq`,
      mainEntity: [
        {
          question: "What SEO Services Does Clickmasters Provide in San Antonio?",
          answer:
            "We provide On-Page SEO, Off-Page SEO, Technical SEO, Local SEO, Ecommerce SEO, YouTube SEO, AI SEO, and Generative Engine Optimization (GEO). These services help San Antonio businesses improve website performance, strengthen search visibility, and attract relevant visitors.",
        },
        {
          question: "How Can an SEO Agency in San Antonio Help My Business Get More Customers?",
          answer:
            "An SEO agency can improve your website through keyword research, content updates, technical fixes, and local search optimization. Our SEO services San Antonio businesses can use to focus on connecting them with people actively searching for the products or services they offer.",
        },
        {
          question: "How Long Does It Take to Improve Google Rankings in San Antonio?",
          answer:
            "SEO improvements commonly take around 3 to 6 months to become noticeable. The timeline depends on your website's current condition, competition, target keywords, and campaign activities. Regular optimization and monitoring help support continued progress.",
        },
        {
          question: "Why Should I Choose an SEO Company in San Antonio for My Business?",
          answer:
            "A local-focused SEO strategy can help your business reach customers searching for services in San Antonio and surrounding communities. We consider your industry, competitors, service areas, and customer search behavior when planning improvements for your website.",
        },
        {
          question: "Do You Provide Local SEO for Businesses Serving Areas Outside San Antonio?",
          answer:
            "Yes. We help businesses target nearby communities such as Alamo Heights, Stone Oak, Converse, and Schertz. Our local SEO work can include Google Business Profile optimization, location-focused website content, local keyword research, and business listing improvements.",
        },
      ].map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${PAGE_URL}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: "SEO Services San Antonio",
          item: PAGE_URL,
        },
      ],
    },
  ],
};

export const sanAntonioSeoSubPage: SubPageContent = {
  slug: "seo-services-san-antonio",
  serviceSlug: "search-engine-optimization",
  cityDisplay: "San Antonio",
  stateDisplay: "TX",
  metaTitle: "San Antonio SEO Agency | Local SEO Services",
  metaDescription:
    "Local SEO services for San Antonio, TX businesses: technical fixes, content built on real search intent, and authority link building. Book a free strategy call.",
  schema: sanAntonioSeoSchema,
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
