import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import BlogPageHeader from "@/src/components/blog/blog-page-header";

type HeaderProps = ComponentProps<typeof BlogPageHeader>;

function render(props: Partial<HeaderProps> = {}): string {
  return renderToStaticMarkup(createElement(BlogPageHeader, props));
}

describe("BlogPageHeader", () => {
  it("renders the single h1 and the short description", () => {
    const html = render();

    expect(html).toContain("<h1");
    expect(html).toContain("مقاله‌ها");
    expect(html).toContain(
      "کاوشی در هندسه کلمات، هنر تامل و بازخوانی شیوه‌های ماندگار نوشتن",
    );
  });

  it("shows the published count in Persian digits", () => {
    expect(render({ total: 72 })).toContain("۷۲ نوشته منتشرشده");
  });

  it("uses the found wording for a filtered or search view", () => {
    expect(render({ total: 0, filtered: true })).toContain("۰ نوشته یافت شد");
    expect(render({ total: 35, filtered: true })).toContain("۳۵ نوشته یافت شد");
  });

  it("omits the count while it is unknown", () => {
    const html = render();

    expect(html).not.toContain("نوشته منتشرشده");
    expect(html).not.toContain("نوشته یافت شد");
  });

  it("renders the search field under the description", () => {
    const html = render({ search: createElement("form", { role: "search" }) });

    expect(html).toContain('role="search"');
  });
});
