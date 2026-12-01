import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { sanitizeRichHtml, type RichNode } from "./richText";
import { normalizeSitePath, parsePageEdits } from "./pageEdits";
import { CmsRichText } from "../components/cms/CmsRichText";

type El = RichNode & { type: "element" };
const all = (nodes: RichNode[]): El[] =>
  nodes.flatMap((node) => (node.type === "element" ? [node, ...all(node.children)] : []));
const text = (nodes: RichNode[]): string =>
  nodes.map((node) => (node.type === "text" ? node.value : text(node.children))).join("");

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("multi-colour text", () => {
  const HTML =
    'The <span data-erp-color="" style="color:#e11d48 !important">48</span>-Hour Ru' +
    '<span data-erp-color="" style="color:rgb(37, 99, 235) !important; font-size: 20px">le</span>';

  it("keeps marked spans with their colour, size and !important", () => {
    const spans = all(sanitizeRichHtml(HTML)).filter((node) => node.tag === "span");
    expect(spans).toHaveLength(2);
    expect(spans[0].attrs).toEqual({ "data-erp-color": "", style: "color: #e11d48 !important" });
    expect(spans[1].attrs.style).toBe("font-size: 20px !important; color: rgb(37, 99, 235) !important");
    expect(text(sanitizeRichHtml(HTML))).toBe("The 48-Hour Rule");
  });

  it("drops unsafe colours and unwraps spans left without a style", () => {
    const nodes = sanitizeRichHtml(
      '<p>a<span data-erp-color="" style="color:url(https://x.test/a.png)">b</span>' +
        '<span style="color:expression(alert(1))">c</span><span style="background:red">d</span></p>',
    );
    expect(all(nodes).map((node) => node.tag)).toEqual(["p"]);
    expect(text(nodes)).toBe("abcd");
  });

  it("renders the spans on created pages (bodyHtml)", () => {
    const html = renderToStaticMarkup(<CmsRichText html={`<p>${HTML}</p>`} />);
    expect(html).toContain('<span style="color:#e11d48" data-erp-color="">48</span>');
  });

  it("keeps the marker in pasted (custom) markup", () => {
    const nodes = sanitizeRichHtml('<div><span data-erp-color="" data-erp-clone="x" style="color:red">a</span></div>', "custom");
    expect(all(nodes)[1].attrs).toEqual({ "data-erp-color": "", style: "color:red" });
  });
});

describe("sectionPaste", () => {
  const ICON =
    '<span class="erp-icon" role="img" aria-label="credit card" style="display:inline-flex;width:60px;height:60px;color:#ea580c;border-radius:50%">' +
    '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" class="erp-icon-svg lucide-credit-card" onload="alert(1)">' +
    '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg></span>';

  it("parses paste instructions in both payload forms", () => {
    const sections = parsePageEdits({
      data: {
        page: {
          sections: [
            { type: "sectionPaste", order: 1, content: { selector: "body > main > h2", position: "start", id: "icon-1", html: ICON } },
            { type: "sectionPaste", order: 2, content: { selector: "body > main", position: "sideways", id: "x", html: "<p>a</p>" } },
            { type: "sectionPaste", order: 3, content: { selector: "body > main", position: "inside", id: "bad id!", html: "<p>a</p>" } },
          ],
        },
      },
    });
    expect(sections?.instructions).toEqual([
      { kind: "paste", selector: "body > main > h2", id: "icon-1", position: "start", html: ICON },
    ]);
    const flat = parsePageEdits({
      data: { patches: [], operations: [{ action: "paste", selector: "main", position: "inside", id: "c1", html: "<p>x</p>" }] },
    });
    expect(flat?.instructions[0]).toMatchObject({ kind: "paste", position: "inside" });
  });

  it("sanitizes an icon with the custom list: inline SVG kept, handlers dropped", () => {
    const [span] = sanitizeRichHtml(ICON, "custom") as El[];
    expect(span.tag).toBe("span");
    expect(span.attrs.class).toBe("erp-icon");
    expect(span.attrs["aria-label"]).toBe("credit card");
    const svg = span.children[0] as El;
    expect(svg.tag).toBe("svg");
    expect(svg.attrs.onload).toBeUndefined();
    expect(svg.attrs.stroke).toBe("currentColor");
    expect(all(svg.children).map((node) => node.tag)).toEqual(["rect", "line"]);
  });

  it("keeps Tailwind responsive, fractional, opacity and arbitrary-value classes", () => {
    const html =
      '<section class="relative py-20 md:py-32"><h2 class="font-display text-4xl md:text-6xl lg:text-7xl leading-[0.95]">Gym</h2>' +
      '<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14"><div class="lg:col-span-7 aspect-[16/10] bg-foreground/30 py-2.5 hover:bg-[#FF2E86] group-hover:scale-[1.03]">x</div></div>' +
      '<p class="ok bad&quot;onclick=x a<b c\\d">y</p></section>';
    const nodes = all(sanitizeRichHtml(html, "custom"));
    expect(nodes[0].attrs.class).toBe("relative py-20 md:py-32");
    expect(nodes[1].attrs.class).toBe("font-display text-4xl md:text-6xl lg:text-7xl leading-[0.95]");
    expect(nodes[2].attrs.class).toBe("grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14");
    expect(nodes[3].attrs.class).toBe(
      "lg:col-span-7 aspect-[16/10] bg-foreground/30 py-2.5 hover:bg-[#FF2E86] group-hover:scale-[1.03]",
    );
    expect(nodes[4].attrs.class).toBe("ok");
  });

  it("neutralises a hostile paste", () => {
    const nodes = sanitizeRichHtml(
      '<div><img src="https://x.test/a.png" onerror="alert(1)"><script>alert(1)</script>' +
        '<a href="javascript:alert(1)">x</a><iframe src="https://evil.test/e"></iframe>' +
        '<svg onload="alert(1)"><use href="#a"/></svg></div>',
      "custom",
    );
    const flat = JSON.stringify(nodes);
    expect(flat).not.toMatch(/onerror|onload|script|javascript|evil\.test|"use"/);
  });
});

describe("normalizeSitePath", () => {
  it("decodes, lowercases, collapses slashes and strips the query and trailing slash", () => {
    expect(normalizeSitePath("/Villas/Old-Villa/?a=1")).toBe("/villas/old-villa");
    expect(normalizeSitePath("//villas//old%2Dvilla")).toBe("/villas/old-villa");
    expect(normalizeSitePath("/")).toBe("/");
    expect(normalizeSitePath("/%E0%A4%A")).toBeNull();
  });
});

describe("deleted pages", () => {
  beforeEach(() => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CMS_API_URL", "https://erp.example");
    vi.stubEnv("CMS_SITE_DOMAIN", "example.com");
    delete (globalThis as Record<symbol, unknown>)[Symbol.for("clickmasters.erpDeletedPaths")];
  });

  const response = (paths: unknown[]) =>
    new Response(JSON.stringify({ success: true, data: { pages: paths.map((path) => ({ path })) } }));

  it("validates entries, never lists / and matches any case, trailing slash or query", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => response(["/villas/old-villa", "/", "no-slash", 5, "/a b"])));
    const { getDeletedPaths, isDeletedPath } = await import("./deletedPages");
    expect([...(await getDeletedPaths())]).toEqual(["/villas/old-villa"]);
    expect(await isDeletedPath("/Villas/Old-Villa/")).toBe(true);
    expect(await isDeletedPath("/villas/old-villa/child")).toBe(false);
    expect(await isDeletedPath("/")).toBe(false);
  });

  it("makes at most one ERP call per TTL window, shared by concurrent callers", async () => {
    const fetchMock = vi.fn(async () => response(["/x"]));
    vi.stubGlobal("fetch", fetchMock);
    const { isDeletedPath } = await import("./deletedPages");
    await Promise.all(Array.from({ length: 50 }, () => isDeletedPath("/x")));
    await isDeletedPath("/x");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("keeps the last good list when the ERP fails, and refetches after a clear", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(response(["/gone"]))
      .mockResolvedValueOnce(new Response("oops", { status: 503 }))
      .mockResolvedValueOnce(response([]));
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { clearDeletedPathsCache, isDeletedPath } = await import("./deletedPages");
    expect(await isDeletedPath("/gone")).toBe(true);
    clearDeletedPathsCache();
    expect(await isDeletedPath("/gone")).toBe(true); // 503: last good copy
    clearDeletedPathsCache();
    expect(await isDeletedPath("/gone")).toBe(false); // restored in the ERP
  });

  it("is empty (and never throws) when the ERP is unreachable from the start", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("ECONNREFUSED")));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { isDeletedPath } = await import("./deletedPages");
    expect(await isDeletedPath("/anything")).toBe(false);
  });
});

describe("sitemaps", () => {
  it("puts each ERP page in exactly one sitemap", async () => {
    const { cmsSitemapSection } = await import("./seo/cmsSitemap");
    expect(cmsSitemapSection({ slug: "blog/digital-marketing-company", pageType: "blog" })).toBe("blogs");
    expect(cmsSitemapSection({ slug: "guides/x", pageType: "article" })).toBe("blogs");
    expect(cmsSitemapSection({ slug: "search-engine-optimization/locations/seo-services-x" })).toBe("seo_locations");
    expect(cmsSitemapSection({ slug: "pay-per-click/locations/x" })).toBe("ppc_locations");
    expect(cmsSitemapSection({ slug: "social-media-marketing/locations/x" })).toBe("social_media_locations");
    expect(cmsSitemapSection({ slug: "locations/digital-marketing-agency-x" })).toBe("locations");
    expect(cmsSitemapSection({ slug: "search-engine-optimization/new-service" })).toBe("services");
    expect(cmsSitemapSection({ slug: "blog" })).toBe("pages");
    expect(cmsSitemapSection({ slug: "landing/offer", pageType: "landing" })).toBe("pages");
  });

  it("drops noindex, code-listed, redirected and deleted paths", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CMS_API_URL", "https://erp.example");
    vi.stubEnv("CMS_SITE_DOMAIN", "example.com");
    delete (globalThis as Record<symbol, unknown>)[Symbol.for("clickmasters.erpDeletedPaths")];
    const pages = [
      { title: "A", slug: "/blog/a", pageType: "blog", updatedAt: "2026-11-02T10:00:00Z", publishedAt: "2026-11-01T10:00:00Z" },
      { title: "B", slug: "/blog/b", pageType: "blog", noindex: true },
      { title: "C", slug: "/blog/c", pageType: "blog" },
      { title: "D", slug: "/blog/d", pageType: "blog" },
      { title: "E", slug: "/offer", pageType: "landing", publishedAt: "2026-10-05T00:00:00Z" },
    ];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.endsWith("/deleted-pages")) {
          return new Response(JSON.stringify({ data: { pages: [{ path: "/blog/d" }] } }));
        }
        if (url.endsWith("/edited-pages")) return new Response(JSON.stringify({ data: { pages: [] } }));
        return new Response(JSON.stringify({ data: { pages } }));
      }),
    );
    const { getCmsSitemapEntries } = await import("./seo/cmsSitemap");
    expect(await getCmsSitemapEntries("blogs", ["https://clickmastersdigitalmarketing.com/blog/c"])).toEqual([
      { path: "/blog/a", lastmod: "2026-11-02" },
    ]);
    expect(await getCmsSitemapEntries("pages")).toEqual([{ path: "/offer", lastmod: "2026-10-05" }]);
    expect(await getCmsSitemapEntries("services")).toEqual([]);
  });
});
