import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import HomeSearch from "@/src/components/home/home-search";

function render(): string {
  return renderToStaticMarkup(createElement(HomeSearch));
}

describe("HomeSearch", () => {
  it("posts the query to the blog archive search", () => {
    const html = render();

    expect(html).toContain('role="search"');
    expect(html).toContain('action="/blog"');
    expect(html).toContain('method="get"');
    expect(html).toContain('name="q"');
  });

  it("uses a search field with an accessible label", () => {
    const html = render();

    expect(html).toContain('type="search"');
    expect(html).toContain("جستجو در مقاله‌ها");
    expect(html).toContain('placeholder="دنبال چه می‌گردی؟"');
  });

  it("has a submit button", () => {
    const html = render();

    expect(html).toContain('type="submit"');
    expect(html).toContain(">جستجو</button>");
  });
});
