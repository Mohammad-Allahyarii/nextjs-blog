import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CategoriesPageSkeleton } from "@/src/components/blog/blog-skeletons";

describe("CategoriesPageSkeleton", () => {
  const html = renderToStaticMarkup(createElement(CategoriesPageSkeleton));

  it("announces the loading state for assistive tech", () => {
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("در حال بارگذاری دسته‌بندی‌ها");
  });

  it("mirrors the ruled header and the responsive tile grid", () => {
    expect(html).toContain("bg-surface-notebook");
    expect(html).toContain("sm:grid-cols-2");
    expect(html).toContain("lg:grid-cols-3");
    expect(html.match(/aspect-16\/10/g)).toHaveLength(6);
  });
});
