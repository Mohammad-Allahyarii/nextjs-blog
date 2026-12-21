import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import ArticleToc from "@/src/components/blog/article-toc";

const HEADINGS = [
  { id: "article-heading-1", text: "بخش اول", depth: 0 as const },
  { id: "article-heading-2", text: "زیربخش", depth: 1 as const },
  { id: "article-heading-3", text: "بخش دوم", depth: 0 as const },
];

describe("ArticleToc", () => {
  it("renders a link for every heading in order", () => {
    const html = renderToStaticMarkup(
      createElement(ArticleToc, { headings: HEADINGS }),
    );

    expect(html).toContain('href="#article-heading-1"');
    expect(html).toContain('href="#article-heading-2"');
    expect(html).toContain('href="#article-heading-3"');
    expect(html.indexOf("بخش اول")).toBeLessThan(html.indexOf("زیربخش"));
  });

  it("marks the first heading as current and the toggle as closed", () => {
    const html = renderToStaticMarkup(
      createElement(ArticleToc, { headings: HEADINGS }),
    );

    const current = html.match(/aria-current="location"/g) ?? [];
    expect(current).toHaveLength(1);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-label="فهرست مطالب"');
    expect(html).toContain("min-h-11");
  });

  it("links the toggle to the heading panel", () => {
    const html = renderToStaticMarkup(
      createElement(ArticleToc, { headings: HEADINGS }),
    );
    const controls = /aria-controls="([^"]+)"/.exec(html)?.[1];

    expect(controls).toBeDefined();
    expect(html).toContain(`id="${controls ?? ""}"`);
  });

  it("renders nothing without headings", () => {
    expect(
      renderToStaticMarkup(createElement(ArticleToc, { headings: [] })),
    ).toBe("");
  });
});
