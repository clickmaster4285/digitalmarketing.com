import type { SyntheticEvent } from "react";

/**
 * Stable, deterministic ids for FAQ question/answer pairs.
 *
 * The ERP page editor generates CSS selectors against the server HTML, so these
 * ids must be identical on the server and the client and across reloads. Never
 * use useId() or random values here.
 */
export function faqScope(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 120) || "page"
  );
}

export function faqItemIds(scope: string, index: number) {
  const base = `faq-${scope}-${index}`;
  return { questionId: `${base}-q`, answerId: base };
}

/**
 * onToggle handler for <details> based FAQs: mirrors the native open state onto
 * the <summary>'s aria-expanded attribute. Only touches the attribute, so the
 * answer's text nodes (and any ERP edits applied to them) are never replaced.
 */
export function syncFaqExpanded(event: SyntheticEvent<HTMLDetailsElement>) {
  const details = event.currentTarget;
  details
    .querySelector(":scope > summary")
    ?.setAttribute("aria-expanded", details.open ? "true" : "false");
}
