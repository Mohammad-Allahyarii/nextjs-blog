import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import PostCardSkeleton from "@/src/components/blog/post-card-skeleton";

describe("PostCardSkeleton", () => {
  it("keeps the default card skeleton on its 16:10 stacked layout", () => {
    const html = renderToStaticMarkup(createElement(PostCardSkeleton));

    expect(html).toContain("aspect-16/10");
    expect(html).not.toContain("lg:grid-cols-12");
  });

  it("mirrors the featured card at 16:9 below lg and full height at lg", () => {
    const html = renderToStaticMarkup(
      createElement(PostCardSkeleton, { variant: "featured" }),
    );

    expect(html).toContain("lg:grid lg:grid-cols-12");
    expect(html).toContain(
      "aspect-video w-full overflow-hidden bg-surface-muted lg:order-2 lg:col-span-5 lg:aspect-auto lg:self-stretch",
    );
    expect(html).toContain("lg:order-1 lg:col-span-7 lg:p-featured");
    expect(html).not.toContain("lg:self-center");
  });
});
