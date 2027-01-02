import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "./providers";
import { Navbar } from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import FooterLocationDirectory from "@/components/site/FooterLocationDirectory";
import BreadcrumbJsonLd from "@/components/seo/BreadcrumbJsonLd";
import { ErpPageEdits } from "@/components/cms/ErpPageEdits";
import { ErpAntiFlickerScript } from "@/components/cms/ErpAntiFlickerScript";
import { organizationSchema, websiteSchema } from "@/lib/organizationSchema";
import {
  ErpSchemaOverride,
  JsonLd,
  SchemaOverridesProvider,
  type SchemaOverrides,
} from "@/components/seo/JsonLd";
import { getSchemaOverrides } from "@/lib/pageEdits.server";

const inter = localFont({
  src: [
    { path: "./fonts/inter-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/inter-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/inter-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/inter-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = localFont({
  src: [
    { path: "./fonts/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://clickmastersdigitalmarketing.com"),

  title: {
    default: "Digital Marketing Agency | ClickMasters",
    template: "%s",
  },

  description:
    "Grow leads, sales, and revenue with a trusted digital marketing agency offering SEO, PPC, and social media. Request a free quote today!",

  verification: {
    google: "kb6Id5erVP_g44Qk5TI9pTr_9XP5UvANRYm4eNrbq6E",
  },

  // No site-wide canonical: each page sets its own (the homepage in app/page.tsx).
  // A canonical here would be inherited by every page that lacks one.

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-video-preview": -1,
      "max-image-preview": "large",
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // URLs whose JSON-LD was replaced in the ERP (see components/seo/JsonLd).
  // Pages with all of this codebase's JSON-LD removed (`[]` = no schema) until
  // their new schema is added; an ERP schema for the same URL still wins.
  const schemaOverrides: SchemaOverrides = {
    "/locations/digital-marketing-agency-kansas-city": [],
    "/locations/digital-marketing-agency-knoxville": [],
    "/locations/digital-marketing-agency-las-vegas": [],
    "/locations/digital-marketing-agency-louisville": [],
    "/search-engine-optimization/locations/seo-services-baltimore": [],
    "/search-engine-optimization/locations/seo-services-las-vegas": [],
    "/search-engine-optimization/locations/seo-services-oklahoma-city": [],
    "/search-engine-optimization/locations/seo-services-san-antonio": [],
    ...(await getSchemaOverrides()),
  };
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Blocking: hides edited pages' <main> before first paint. */}
        <ErpAntiFlickerScript />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){
                // No analytics in the ERP editor's live preview (its URL carries a token).
                if (w.location.pathname.indexOf('/erp-preview') === 0) return;
                w[l]=w[l]||[];
                w[l].push({'gtm.start': new Date().getTime(),event:'gtm.js'});
                var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
                j.async=true;
                j.src='https://www.googletagmanager.com/gtm.js?id=' + i + dl;
                f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-PQRV6WJ8');
            `,
          }}
        />
      </head>

      <body
        suppressHydrationWarning
        className={`${inter.variable} ${instrumentSerif.variable} font-sans`}
      >
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PQRV6WJ8"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        <SchemaOverridesProvider overrides={schemaOverrides}>
          <JsonLd json={JSON.stringify([organizationSchema, websiteSchema])} />
          <BreadcrumbJsonLd />
          <ErpSchemaOverride />
          {/* Must stay before Navbar and page content: see ErpPageEdits. */}
          <ErpPageEdits />
          <Navbar />

          <Providers>
            <div className="relative w-full overflow-x-clip">
              {children}
            </div>
          </Providers>

          <Footer>
            <FooterLocationDirectory />
          </Footer>
        </SchemaOverridesProvider>
      </body>
    </html>
  );
}