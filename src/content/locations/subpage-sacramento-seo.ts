// src/content/locations/subpage-sacramento-seo.ts
// Content for the /search-engine-optimization/locations/seo-services-sacramento
// sub page.

import type { SubPageContent } from "./subpage-atlanta-seo";

const SITE = "https://clickmastersdigitalmarketing.com";
const PAGE_URL = `${SITE}/search-engine-optimization/locations/seo-services-sacramento`;

// JSON-LD provided for this page: Service, FAQPage and BreadcrumbList.
const sacramentoSeoSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${PAGE_URL}#service`,
      name: "SEO Services in Sacramento",
      serviceType: "Search Engine Optimization",
      url: PAGE_URL,
      description:
        "SEO services in Sacramento, CA, to improve website search visibility, attract relevant visitors and generate more business inquiries.",
      provider: {
        "@type": "Organization",
        "@id": `${SITE}/#organization`,
        name: "Clickmasters",
        url: `${SITE}/`,
      },
      areaServed: [
        "Sacramento",
        "Elk Grove",
        "Roseville",
        "Folsom",
        "Rancho Cordova",
        "Citrus Heights",
        "West Sacramento",
        "Davis",
      ].map((name) => ({ "@type": "City", name })),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Professional SEO Services",
        itemListElement: [
          "On-Page SEO Services",
          "Off-Page SEO Services",
          "Technical SEO Services",
          "Local SEO Services",
          "E-commerce SEO Services",
          "YouTube SEO Services",
          "AI SEO – AI Search Optimization",
          "Enterprise SEO Services",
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
          question: "What Do SEO Services in Sacramento Include?",
          answer:
            "Our SEO services in Sacramento include On-Page SEO, Off-Page SEO, Technical SEO, Local SEO, E-commerce SEO, YouTube SEO, AI SEO, and Generative Engine Optimization (GEO). These services focus on improving website content, technical performance, and search visibility to help businesses attract relevant organic traffic and connect with potential customers.",
        },
        {
          question: "How Long Does It Take to See Results From SEO Services?",
          answer:
            "SEO results typically take 3 to 6 months to become noticeable, depending on your website's current condition, industry competition, and optimization requirements. We monitor keyword rankings, organic traffic, and website performance to measure progress and identify opportunities for further improvements.",
        },
        {
          question: "Why Should I Hire an SEO Company in Sacramento?",
          answer:
            "Hiring an experienced SEO company can help your business improve its search visibility and reach potential customers without managing every optimization task internally. Clickmasters handles keyword research, competitor analysis, technical improvements, content optimization, and local SEO based on your industry and business objectives.",
        },
        {
          question: "How Do I Choose the Best SEO Agency in Sacramento?",
          answer:
            "Look for an SEO agency that understands your industry, provides clear recommendations, and communicates its strategy transparently. The right SEO partner should set realistic expectations, explain its optimization process, and provide regular performance reports that connect SEO activities with your business goals.",
        },
        {
          question: "Do You Provide Local SEO Services for Small Businesses in Sacramento?",
          answer:
            "Yes. We provide Local SEO services to help small businesses improve their visibility in relevant local searches. Our approach includes Google Business Profile optimization, local keyword research, accurate business listings, and location-focused service pages to help businesses connect with nearby customers and generate relevant inquiries.",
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
          name: "SEO Services in Sacramento",
          item: PAGE_URL,
        },
      ],
    },
  ],
};

export const sacramentoSeoSubPage: SubPageContent = {
  slug: "seo-services-sacramento",
  serviceSlug: "search-engine-optimization",
  cityDisplay: "Sacramento",
  stateDisplay: "CA",
  metaTitle: "SEO Services Sacramento | Local SEO Company | Clickmasters",
  metaDescription:
    "SEO services for Sacramento businesses: local SEO, technical fixes, content and AI search optimization. Request your free Sacramento SEO audit today.",
  schema: sacramentoSeoSchema,
  hero: {
    eyebrow: "Sacramento · SEO Services",
    title: "SEO Services Sacramento",
    titleHighlight: "Turn Local Searches Into Customers",
    paragraphs: [
      "When people in Sacramento need a contractor, a clinic, a lawyer, or a local shop, they usually start with a search. Clickmasters helps your business appear in those results with SEO services built around your website, your competitors, and the customers you want to reach.",
    ],
    ctaPrimary: "Get My Free Sacramento SEO Audit",
    ctaSecondary: "Talk to an SEO Expert",
    serving: "Serving Sacramento, Roseville, Folsom, Elk Grove, and nearby communities.",
  },
  ctaTop: {
    title: "What Is Keeping Your Business Off Page One?",
    description:
      "A website can look good and still be hard to find. Slow pages, thin service descriptions, an incomplete Google Business Profile, or a confusing site structure can all hold it back. The first step is finding out which of these apply to you.",
    description2:
      "Our free audit reviews your website, your local visibility, and the competitors ranking above you. You get a clear list of what to fix first and why it matters, in plain language.",
    cta: "Request My Free Audit",
    note: "Clear findings. Practical next steps.",
  },
  about: {
    title: "A Sacramento SEO Company Focused on Real Enquiries",
    paragraphs: [
      "Sacramento is a varied market. State government, healthcare, agriculture, construction, and a busy restaurant scene all sit side by side, and the suburbs around the city have their own local competition. A customer in Midtown searches differently from a homeowner in Elk Grove, so one generic plan rarely works for both.",
      "We start with how your customers search, then decide which pages, topics, and technical fixes deserve attention first. Every task links back to a business goal, such as more calls, more quote requests, or more online orders.",
      "You will always know what we are working on and why. Our reports explain what changed, what it means, and what comes next.",
    ],
    workWithTitle: "What we work to improve",
    workWith: [
      "Visibility for the services you most want to sell",
      "Presence in Google Maps and local results",
      "Page speed and mobile experience",
      "Content that answers real customer questions",
      "Calls, form submissions, and bookings from organic search",
    ],
  },
  services: {
    title: "SEO Services We Offer in Sacramento",
    intro:
      "Each service can stand alone or work as part of a complete SEO plan. Your audit shows which ones will help most.",
    items: [
      {
        icon: "MapPin",
        title: "Local SEO",
        body: "We optimize your Google Business Profile, correct your business details across directories, and build useful location content. This helps nearby customers find you in Google Maps and local results when they are ready to call or visit.",
      },
      {
        icon: "Gauge",
        title: "Technical SEO",
        body: "We find and fix the issues that make your site hard to crawl or slow to use, including indexing errors, broken links, redirects, Core Web Vitals, mobile problems, and missing structured data.",
      },
      {
        icon: "Search",
        title: "On-Page SEO",
        body: "We improve titles, headings, page copy, images, and internal links so each page has one clear purpose and matches what the searcher is looking for.",
      },
      {
        icon: "PenTool",
        title: "SEO Content Writing",
        body: "We plan and write service pages, guides, and blog posts based on keyword research and the questions your customers ask before they buy.",
      },
      {
        icon: "Radar",
        title: "Link Building",
        body: "We look for relevant links and mentions from industry websites, local organizations, and trusted directories. We focus on quality and relevance, not bulk links that could put your site at risk.",
      },
      {
        icon: "ShoppingCart",
        title: "Ecommerce SEO",
        body: "We organize categories, improve product pages, and resolve duplicate content so shoppers can find your products through search and move easily towards checkout.",
      },
      {
        icon: "Bot",
        title: "AI Search Optimization",
        body: "Customers also get answers from Google AI Overviews, ChatGPT, and Perplexity. We structure your content with clear answers, consistent business information, and schema markup so these systems can understand what you do and who you serve.",
      },
    ],
  },
  process: {
    title: "How Our Sacramento SEO Process Works",
    intro:
      "Five steps take you from an unclear starting point to a plan you can follow and measure.",
    steps: [
      {
        title: "Audit Your Website",
        body: "We check technical health, existing content, current rankings, and your Google Business Profile to set a starting point.",
      },
      {
        title: "Study Your Market",
        body: "We research the terms your customers use and review the competitors who already rank for them in the Sacramento area.",
      },
      {
        title: "Build the Plan",
        body: "We rank the work by likely impact and effort, then agree on priorities with you before anything changes on your site.",
      },
      {
        title: "Make the Improvements",
        body: "We fix technical issues, strengthen key pages, publish new content, and work on local listings and links.",
      },
      {
        title: "Measure and Adjust",
        body: "We track rankings, organic traffic, and leads, report on progress, and refine the plan as the data shows what is working.",
      },
    ],
  },
  whyChoose: {
    label: "Why Clickmasters",
    title: "Why Work With Our Sacramento SEO Agency",
    items: [
      {
        icon: "Target",
        title: "A Plan Made for Your Business",
        body: "Your services, service area, and competition shape the strategy. We do not reuse a template from another city.",
      },
      {
        icon: "Eye",
        title: "Reports You Can Understand",
        body: "We explain the work completed and the results in everyday language, without hiding behind technical terms.",
      },
      {
        icon: "Check",
        title: "Honest Expectations",
        body: "No agency controls Google, so we do not promise a number one ranking. We tell you what is realistic and what it will take.",
      },
      {
        icon: "LineChart",
        title: "Focus on Leads, Not Just Traffic",
        body: "More visitors only help when they are the right visitors. We prioritize searches from people who are likely to become customers.",
      },
      {
        icon: "Layers",
        title: "SEO, Content, and Web Support Together",
        body: "SEO often depends on design, development, and content changes. Our wider digital marketing team can handle these together, so improvements do not get stuck between different vendors.",
      },
    ],
  },
  // No verified client results or reviews yet, so neither section is rendered.
  results: { title: "", items: [], note: "" },
  industries: {
    title: "Sacramento Industries We Help With SEO",
    intro:
      "Customers in each industry search, compare, and decide in their own way. We adjust the strategy to match.",
    items: [
      {
        icon: "Wrench",
        title: "Contractors and Home Services",
        body: "We build pages for each service and service area so homeowners can find you for urgent repairs as well as planned projects.",
      },
      {
        icon: "Stethoscope",
        title: "Healthcare and Dental",
        body: "We create clear treatment and provider pages that help patients compare their options and book with confidence.",
      },
      {
        icon: "Scale",
        title: "Law Firms",
        body: "We develop practice area pages and helpful legal content that show your experience and answer early client questions.",
      },
      {
        icon: "Home",
        title: "Real Estate",
        body: "We focus on neighborhood guides and property-related content that reaches buyers, sellers, and renters early in their search.",
      },
      {
        icon: "Utensils",
        title: "Restaurants and Hospitality",
        body: "We improve menus, location details, and local listings so diners can find you when they are deciding where to go.",
      },
      {
        icon: "ShoppingCart",
        title: "Retail and Ecommerce",
        body: "We strengthen category and product pages so local and online shoppers can discover what you sell.",
      },
      {
        icon: "Briefcase",
        title: "Small Businesses",
        body: "With a limited budget, the order of work matters. We start with the fixes and pages most likely to bring enquiries, then expand as your business grows.",
      },
    ],
  },
  areas: {
    title: "Areas We Serve Around Sacramento",
    intro:
      "We work with businesses in the city and across the wider region. If you serve several communities, we can plan useful content for each one.",
    items: [
      {
        title: "Downtown and Midtown",
        body: "Local visibility for restaurants, shops, offices, and professional services in the city center.",
      },
      {
        title: "Natomas",
        body: "Search strategies that help service providers and retailers reach households in North Sacramento.",
      },
      {
        title: "Roseville",
        body: "SEO for retail, healthcare, and home service companies competing in Placer County.",
      },
      {
        title: "Folsom",
        body: "Focused service pages and local listings for businesses serving Folsom and nearby communities.",
      },
      {
        title: "Elk Grove",
        body: "Local SEO that connects Elk Grove families with nearby clinics, contractors, and stores.",
      },
      {
        title: "Rancho Cordova",
        body: "Website and content improvements for local service companies and business-to-business firms.",
      },
      {
        title: "West Sacramento",
        body: "SEO support for industrial, food, and service businesses across the river in Yolo County.",
      },
      {
        title: "Citrus Heights",
        body: "Practical local SEO for small businesses that depend on nearby customers.",
      },
    ],
  },
  stats: {
    title: "How Much Do SEO Services Cost in Sacramento?",
    intro:
      "The cost depends on the size and condition of your website, how competitive your industry is, and how many locations or services you want to promote. A small local business usually needs a different scope from a large online store. After your free audit, we recommend a scope and give you a clear quote, so you know what is included before you decide.",
    items: [],
    afterAreas: true,
  },
  faqsTitle: "Sacramento SEO Questions, Answered",
  faqs: [
    {
      question: "What is included in your Sacramento SEO services?",
      answer:
        "Our services cover local SEO, technical SEO, on-page optimization, content writing, link building, ecommerce SEO, and AI search optimization. We recommend the right mix after reviewing your website and goals.",
    },
    {
      question: "How long does SEO take to work in Sacramento?",
      answer:
        "Many businesses need around three to six months to see noticeable movement, and competitive industries can take longer. Your website's history, your competitors, and the amount of work needed all affect the timeline.",
    },
    {
      question: "How can my business appear in Google Maps?",
      answer:
        "Start with a complete and verified Google Business Profile with the right category, services, hours, and photos. Consistent business details, genuine customer reviews, and strong local pages also help. How close the searcher is to your business plays a part too.",
    },
    {
      question: "Is SEO worth it for a small business in Sacramento?",
      answer:
        "It can be, especially if your customers search for your services online. Small businesses often do well by targeting specific services and neighborhoods instead of competing for the broadest keywords.",
    },
    {
      question: "Should I choose SEO or Google Ads?",
      answer:
        "Google Ads can bring traffic quickly, but it stops when you stop paying. SEO takes longer and builds visibility that can continue over time. Many businesses use ads for immediate leads while their SEO grows.",
    },
    {
      question: "Can you guarantee a first-page ranking?",
      answer:
        "No. Google decides rankings, and no agency can honestly guarantee a position. We commit to sound SEO practices, clear reporting, and decisions based on your data.",
    },
  ],
  ctaBottom: {
    title: "Ready to Be Found in Sacramento?",
    description:
      "Tell us about your business and the customers you want to reach. We will review your website and show you where your best SEO opportunities are.",
    cta: "Claim My Free SEO Audit",
  },
};
