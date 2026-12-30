import { afterEach, describe, expect, it, vi } from "vitest";
import {
  faqsFromInstructions,
  normalizeEditPath,
  parseEditedPagesList,
  parsePageEdits,
  sanitizeStyles,
} from "./pageEdits";
import { applyEditedPageSeo } from "./pageEdits.server";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("edited pages parsing", () => {
  it("normalizes paths", () => {
    expect(normalizeEditPath("/services/x/")).toBe("/services/x");
    expect(normalizeEditPath("services/x?a=1#b")).toBe("/services/x");
    expect(normalizeEditPath("/")).toBe("/");
    expect(normalizeEditPath("/a//b")).toBeNull();
    expect(normalizeEditPath("/<script>")).toBeNull();
  });

  it("allow-lists style properties and rejects unsafe values", () => {
    expect(
      sanitizeStyles({
        color: "#f83a3a",
        "font-family": '"Courier New", monospace',
        position: "fixed",
        "background-color": "url(javascript:alert(1))",
        width: "expression(alert(1))",
        margin: "0 auto; display:none",
      }),
    ).toEqual([
      ["color", "#f83a3a"],
      ["font-family", '"Courier New", monospace'],
    ]);
  });

  it("orders the sections form, skips hidden/unknown/invalid entries", () => {
    const edits = parsePageEdits({
      success: true,
      data: {
        page: {
          title: "T",
          sections: [
            { type: "sectionRemove", order: 8, content: { selector: "section:nth-of-type(3)" } },
            { type: "elementEdit", order: 0, content: { selector: "h2", text: "Hi" }, styles: { color: "red" } },
            { type: "sectionDuplicate", order: 6, content: { selector: "div", id: "bad id!" } },
            { type: "sectionDuplicate", order: 5, content: { selector: "div", id: "abc-12" } },
            { type: "elementEdit", order: 1, hidden: true, content: { selector: "p", text: "x" } },
            { type: "mystery", order: 2, content: { selector: "p" } },
            { type: "sectionMove", order: 7, content: { selector: "a", target: "b", position: "before" } },
          ],
        },
      },
    });
    expect(edits?.instructions).toEqual([
      { kind: "edit", selector: "h2", text: "Hi", styles: [["color", "red"]] },
      { kind: "duplicate", selector: "div", id: "abc-12" },
      { kind: "move", selector: "a", target: "b", position: "before" },
      { kind: "remove", selector: "section:nth-of-type(3)" },
    ]);
  });

  it("parses the flat page-edits form", () => {
    const edits = parsePageEdits({
      success: true,
      data: {
        title: "Edited",
        seo: { description: "Desc", ogTitle: "OG" },
        patches: [{ selector: "h2", styles: { color: "#f83a3a" } }],
        operations: [{ action: "duplicate", selector: "div", id: "cmhx2k9abc12" }],
        version: 3,
      },
    });
    expect(edits?.instructions.map((i) => i.kind)).toEqual(["edit", "duplicate"]);
    expect(edits?.seo).toMatchObject({ title: "Edited", description: "Desc", ogTitle: "OG" });
    expect(edits?.version).toBe(3);
  });

  it("reads replaceSchema strictly and keeps only plain schema objects", () => {
    const page = (seo: unknown) => parsePageEdits({ data: { page: { sections: [], seo } } });
    const replaced = page({
      replaceSchema: true,
      schema: [{ "@type": "WebPage", name: "X" }, "nope", [1], null, { "@type": "FAQPage" }],
    });
    expect(replaced?.replaceSchema).toBe(true);
    expect(replaced?.schema).toEqual([{ "@type": "WebPage", name: "X" }, { "@type": "FAQPage" }]);

    // Emptied in the ERP: the URL has no schema at all.
    expect(page({ replaceSchema: true, schema: [] })).toMatchObject({ replaceSchema: true, schema: [] });
    expect(page({ replaceSchema: true })).toMatchObject({ replaceSchema: true, schema: [] });

    // Untouched (false, missing or not strictly true): the page keeps its own.
    expect(page({ replaceSchema: false, schema: [{ "@type": "WebPage" }] })?.replaceSchema).toBe(false);
    expect(page({ schema: [{ "@type": "WebPage" }] })?.replaceSchema).toBe(false);
    expect(page({ replaceSchema: "true" })?.replaceSchema).toBe(false);
  });

  it("keeps safe link targets (href) and drops unsafe ones without dropping the edit", () => {
    const safe = [
      "https://example.com/services/seo",
      "http://example.com",
      "mailto:hi@example.com",
      "tel:+15551234567",
      "/contact",
      "/",
      "#pricing",
      "#",
    ];
    const unsafe = [
      "javascript:alert(1)",
      "JavaScript:alert(1)",
      "data:text/html,<b>x</b>",
      "//evil.example",
      "contact",
      "/a b",
      ' /contact',
      "https://example.com/\"onmouseover=x",
      `/${"a".repeat(2000)}`,
      42,
    ];
    for (const href of safe) {
      const flat = parsePageEdits({ data: { patches: [{ selector: "a", href }] } });
      expect(flat?.instructions).toEqual([{ kind: "edit", selector: "a", styles: [], href }]);
      const sections = parsePageEdits({
        data: { page: { sections: [{ type: "elementEdit", content: { selector: "a", href } }] } },
      });
      expect(sections?.instructions).toEqual([{ kind: "edit", selector: "a", styles: [], href }]);
    }
    for (const href of unsafe) {
      // Only an unsafe href: nothing to apply.
      expect(parsePageEdits({ data: { patches: [{ selector: "a", href }] } })?.instructions).toEqual([]);
      // With other changes: the rest of the edit is kept.
      expect(
        parsePageEdits({
          data: { page: { sections: [{ type: "elementEdit", content: { selector: "a", href, text: "Go" } }] } },
        })?.instructions,
      ).toEqual([{ kind: "edit", selector: "a", text: "Go", styles: [] }]);
    }
  });

  it("pairs FAQ questions and answers edited into <details> items", () => {
    const item = (n: number) =>
      `[data-erp-clone="abc"] > div:nth-of-type(1) > div:nth-of-type(3) > div:nth-of-type(${n}) > details:nth-of-type(1)`;
    const edit = (selector: string, text: string) => ({ kind: "edit" as const, selector, text, styles: [] });
    expect(
      faqsFromInstructions([
        edit("body > main:nth-of-type(1) > p:nth-of-type(1)", "Not an FAQ"),
        edit(`${item(1)} > summary:nth-of-type(1) > span:nth-of-type(1)`, "First?"),
        edit(`${item(1)} > p:nth-of-type(1)`, " First\nanswer. "),
        edit(`${item(2)} > p:nth-of-type(1)`, "Second answer."),
        edit(`${item(2)} > summary:nth-of-type(1) > span:nth-of-type(1)`, "Second?"),
        edit(`${item(3)} > summary:nth-of-type(1) > span:nth-of-type(1)`, "No answer?"),
        { kind: "remove", selector: `${item(4)} > p:nth-of-type(1)` },
      ]),
    ).toEqual([
      { question: "First?", answer: "First answer." },
      { question: "Second?", answer: "Second answer." },
    ]);
  });

  it("parses the edited-pages list", () => {
    expect(
      parseEditedPagesList({
        data: { pages: [{ slug: "/services/a/" }, { slug: "/", noindex: true }, { slug: 5 }] },
      }),
    ).toEqual([
      { path: "/services/a", noindex: false },
      { path: "/", noindex: true },
    ]);
  });
});

describe("applyEditedPageSeo", () => {
  const base = { title: "Base title", description: "Base description" };

  it("returns base metadata untouched when the ERP is unreachable", async () => {
    vi.stubEnv("CMS_API_URL", "http://127.0.0.1:1");
    vi.stubEnv("CMS_SITE_DOMAIN", "example.com");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("ECONNREFUSED")));
    await expect(applyEditedPageSeo("/about", base)).resolves.toBe(base);
  });

  it("returns base metadata untouched for paths without edits", async () => {
    vi.stubEnv("CMS_API_URL", "https://erp.example");
    vi.stubEnv("CMS_SITE_DOMAIN", "example.com");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: { pages: [{ slug: "/other" }] } })),
    );
    vi.stubGlobal("fetch", fetchMock);
    await expect(applyEditedPageSeo("/about", base)).resolves.toBe(base);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("overlays edited SEO for edited paths", async () => {
    vi.stubEnv("CMS_API_URL", "https://erp.example");
    vi.stubEnv("CMS_SITE_DOMAIN", "example.com");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        url.endsWith("/edited-pages/pricing")
          ? new Response(
              JSON.stringify({
                success: true,
                data: {
                  page: {
                    title: "Edited title",
                    slug: "/pricing",
                    seo: { metaDescription: "Edited description", canonicalUrl: "https://example.com/pricing", robots: "noindex" },
                    sections: [],
                  },
                },
              }),
            )
          : new Response(JSON.stringify({ success: true, data: { pages: [{ slug: "/pricing" }] } })),
      ),
    );
    const metadata = await applyEditedPageSeo("/pricing", base);
    expect(metadata).toMatchObject({
      title: "Edited title",
      description: "Edited description",
      alternates: { canonical: "https://example.com/pricing" },
      robots: { index: false, follow: true },
    });
  });
});
