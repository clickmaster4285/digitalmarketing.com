"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { normalizeEditPath } from "@/lib/pageEdits";

/**
 * Schema replaced in the ERP's Page Editing (Page & SEO tab,
 * `seo.replaceSchema: true`). On such a URL the ERP schema is ALL its JSON-LD:
 * every site-wide and page-level ld+json script of this codebase goes through
 * <JsonLd>, which renders nothing there, and <ErpSchemaOverride> renders the
 * ERP's objects instead. Every other URL renders exactly as before.
 *
 * The overrides come from the root layout (server, cached with the ERP edits),
 * so the server HTML that crawlers read already has the right schema; the
 * check uses usePathname(), so it also holds on client-side navigation.
 */

/** Normalized path -> serialized ld+json bodies (`[]` = no schema). */
export type SchemaOverrides = Record<string, string[]>;

const SchemaOverridesContext = createContext<SchemaOverrides>({});

export function SchemaOverridesProvider({
  overrides,
  children,
}: {
  overrides: SchemaOverrides;
  children: ReactNode;
}) {
  return <SchemaOverridesContext.Provider value={overrides}>{children}</SchemaOverridesContext.Provider>;
}

/** The ERP schema replacing this URL's own, or null when it keeps its own. */
function useSchemaOverride(): string[] | null {
  const overrides = useContext(SchemaOverridesContext);
  const path = normalizeEditPath(usePathname() || "/");
  return path && Object.prototype.hasOwnProperty.call(overrides, path) ? overrides[path] : null;
}

/** True when the site's own JSON-LD must not render on this URL. */
export function useSchemaReplaced(): boolean {
  return useSchemaOverride() !== null;
}

/**
 * One ld+json script of this site. `json` must already be serialized and
 * escaped (serializeJsonLd / JSON.stringify of trusted data).
 */
export function JsonLd({ json }: { json: string }) {
  if (useSchemaReplaced()) return null;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

/** The ERP's schema for this URL, one script per object (escaped on the server). */
export function ErpSchemaOverride() {
  const override = useSchemaOverride();
  if (!override?.length) return null;
  return (
    <>
      {override.map((json, index) => (
        <script
          key={index}
          type="application/ld+json"
          data-erp-schema-ssr=""
          dangerouslySetInnerHTML={{ __html: json }}
        />
      ))}
    </>
  );
}
