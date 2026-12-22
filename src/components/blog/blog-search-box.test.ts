import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import BlogSearchBox from "@/src/components/blog/blog-search-box";

// The box submits with the progress router, which has no context in the node
// test environment.
vi.mock("@bprogress/next/app", () => ({
  useRouter: () => ({ push: () => {} }),
}));

type BoxProps = ComponentProps<typeof BlogSearchBox>;

function render(props: Partial<BoxProps> = {}): string {
  return renderToStaticMarkup(createElement(BlogSearchBox, props));
}

describe("BlogSearchBox", () => {
  it("is a search form with the new placeholder", () => {
    const html = render();

    expect(html).toContain('role="search"');
    expect(html).toContain("جستجو در عنوان، برچسب و دسته‌بندی…");
    expect(html).toContain("جستجو در مقاله‌ها</label>");
    expect(html).toContain('maxLength="60"');
  });

  it("shows the query of the address", () => {
    expect(render({ query: "ری‌اکت" })).toContain('value="ری‌اکت"');
  });

  it("starts empty without a query", () => {
    expect(render()).toContain('value=""');
  });

  it("offers a clear button only when there is text", () => {
    expect(render({ query: "ری‌اکت" })).toContain('aria-label="پاک کردن جستجو"');
    expect(render()).not.toContain('aria-label="پاک کردن جستجو"');
  });

  it("renders the large underlined field for the search page", () => {
    const html = render({ variant: "page", query: "ری‌اکت" });

    expect(html).toContain('role="search"');
    expect(html).toContain("جستجو در مقاله‌ها</label>");
    expect(html).toContain('placeholder="دنبال چه می‌گردی؟"');
    expect(html).toContain('value="ری‌اکت"');
    expect(html).toContain("border-b-2 border-primary");
    expect(html).toContain("text-title-lg");
    expect(html).toContain("focus-ring");
    expect(html).toContain('aria-label="پاک کردن جستجو"');
  });

  it("keeps the clear button off the empty page field", () => {
    const html = render({ variant: "page" });

    expect(html).toContain('value=""');
    expect(html).not.toContain('aria-label="پاک کردن جستجو"');
  });
});
