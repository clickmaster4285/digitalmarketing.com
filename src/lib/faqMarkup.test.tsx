import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CmsPageRenderer } from "../components/cms/CmsPageRenderer";
import type { CmsPage } from "./cms";
import { faqItemIds, faqScope } from "./faqIds";

const page = {
  title: "FAQ test",
  slug: "services/faq-test",
  sections: [
    {
      id: "sec-1",
      type: "faq",
      content: {
        items: [
          { question: "First question?", answer: "First answer text." },
          { question: "Second question?", answer: "Second answer text." },
        ],
      },
    },
  ],
} as unknown as CmsPage;

describe("FAQ markup for the ERP page editor", () => {
  it("builds deterministic ids from the scope and index", () => {
    expect(faqScope("cms-Services/FAQ Test-sec_1")).toBe("cms-services-faq-test-sec-1");
    expect(faqItemIds("houston", 2)).toEqual({ questionId: "faq-houston-2-q", answerId: "faq-houston-2" });
  });

  it("server-renders every CMS FAQ answer, closed ones included, linked by stable ids", () => {
    const render = () => renderToStaticMarkup(<CmsPageRenderer page={page} />);
    const html = render();
    expect(html).toBe(render());

    expect(html).toContain("First answer text.");
    expect(html).toContain("Second answer text.");

    const scope = "cms-services-faq-test-sec-1";
    for (const index of [0, 1]) {
      const { questionId, answerId } = faqItemIds(scope, index);
      expect(html).toMatch(new RegExp(`<button[^>]*id="${questionId}"[^>]*aria-controls="${answerId}"`));
      expect(html).toMatch(
        new RegExp(`id="${answerId}" role="region" aria-labelledby="${questionId}" class="faq-answer `),
      );
    }
    // first item open by default, second closed (hidden with CSS only)
    expect(html).toMatch(/id="faq-cms-services-faq-test-sec-1-0-q" aria-expanded="true"/);
    expect(html).toMatch(/id="faq-cms-services-faq-test-sec-1-1-q" aria-expanded="false"/);
    expect(html).not.toMatch(/:r[0-9a-z]+:/); // no useId() output
  });
});
