import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import SearchEmptyState from "@/src/components/blog/search-empty-state";
import type { SearchTagSuggestion } from "@/src/lib/types/search.types";

// The router context is not available in the node test environment, so the link
// is replaced by the anchor it renders.
vi.mock("next/link", async () => {
  const { createElement: create } = await import("react");

  return {
    default: ({
      href,
      children,
      className,
    }: {
      href: string;
      children?: ReactNode;
      className?: string;
    }) => create("a", { href, className }, children),
  };
});

const TAGS: SearchTagSuggestion[] = [
  { name: "نوشتن روزانه", slug: "نوشتن-روزانه" },
  { name: "دفترچه کاغذی", slug: "دفترچه-کاغذی" },
];

type EmptyProps = ComponentProps<typeof SearchEmptyState>;

function render(props: Partial<EmptyProps> = {}): string {
  return renderToStaticMarkup(
    createElement(SearchEmptyState, {
      query: "الگوریتم کوانتوم",
      suggestedTags: TAGS,
      ...props,
    }),
  );
}

describe("SearchEmptyState", () => {
  it("renders the message as an h2 and keeps the query in the title", () => {
    const html = render();

    expect(html).toContain("<h2");
    expect(html).not.toContain("<h1");
    expect(html).toContain("هیچ نوشته‌ای با عبارت «الگوریتم کوانتوم» پیدا نشد");
    expect(html).toContain("fill-surface-notebook");
  });

  it("offers the suggested tags and the archive link", () => {
    const html = render();

    expect(html).toContain("برچسب‌های پیشنهادی");
    expect(html).toContain("نوشتن روزانه");
    expect(html).toContain('href="/blog?tag=');
    expect(html).toContain("مرور همه نوشته‌ها");
    expect(html).toContain('href="/blog"');
  });

  it("hides the suggestion row when there are no tags", () => {
    const html = render({ suggestedTags: [] });

    expect(html).not.toContain("برچسب‌های پیشنهادی");
    expect(html).toContain("مرور همه نوشته‌ها");
  });
});
