import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import PostMeta from "@/src/components/blog/post-meta";
import { formatDate } from "@/src/lib/utils/format-date";

type MetaProps = ComponentProps<typeof PostMeta>;

const PUBLISHED_AT = new Date("2026-02-01T00:00:00.000Z");
const DATE_TEXT = formatDate(PUBLISHED_AT.toISOString());

function render(props: MetaProps): string {
  return renderToStaticMarkup(createElement(PostMeta, props));
}

describe("PostMeta", () => {
  it("renders the author, the category and the date", () => {
    const html = render({
      authorName: "سارا احمدی",
      categoryName: "React",
      publishedAt: PUBLISHED_AT,
    });

    expect(html).toContain("نویسنده: سارا احمدی");
    expect(html).toContain("React");
    expect(html).toContain(DATE_TEXT);
    expect(html).toContain("text-body-sm text-muted-foreground");
  });

  it("omits the author and the category when they are null", () => {
    const html = render({
      authorName: null,
      categoryName: null,
      publishedAt: PUBLISHED_AT,
    });

    expect(html).not.toContain("نویسنده:");
    expect(html).toContain(DATE_TEXT);
  });

  it("escapes the names it renders", () => {
    const html = render({
      authorName: "<script>alert(1)</script>",
      categoryName: null,
      publishedAt: PUBLISHED_AT,
    });

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });
});
