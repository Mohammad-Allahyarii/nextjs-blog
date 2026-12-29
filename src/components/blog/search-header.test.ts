import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import SearchHeader from "@/src/components/blog/search-header";
import { SITE_NAME } from "@/src/lib/constants/site.constants";

// The search field submits with the progress router, which has no context in
// the node test environment.
vi.mock("@bprogress/next/app", () => ({
  useRouter: () => ({ push: () => {} }),
}));

type HeaderProps = ComponentProps<typeof SearchHeader>;

function render(props: Partial<HeaderProps> = {}): string {
  return renderToStaticMarkup(createElement(SearchHeader, props));
}

describe("SearchHeader", () => {
  it("renders one h1 with the site name and the shared search field", () => {
    const html = render({ query: "نوشتن روزانه" });
    const shell =
      /<div class="([^"]*items-center[^"]*)"/.exec(html)?.[1] ?? "";
    const tokens = shell.split(/\s+/);

    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain(`جستجو در ${SITE_NAME}`);
    expect(tokens).toContain("border-b-2");
    expect(tokens).toContain("border-border-strong");
    expect(tokens).toContain("focus-within:border-primary");
    expect(shell).not.toContain("field-ring");
    expect(html).toContain('value="نوشتن روزانه"');
    expect(html).toContain('role="search"');
  });

  it("announces the result count politely in Persian digits", () => {
    const html = render({ query: "نوشتن", total: 12 });

    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("۱۲ نتیجه");
    expect(html).toContain("برای «نوشتن» یافت شد");
  });

  it("omits the count without a query or while the search is not counted", () => {
    expect(render()).not.toContain('role="status"');
    expect(render({ query: "نوشتن" })).not.toContain('role="status"');
  });
});
