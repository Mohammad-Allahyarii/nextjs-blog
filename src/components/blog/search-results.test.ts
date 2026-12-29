import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import SearchResults from "@/src/components/blog/search-results";
import type { PublicPostListItem } from "@/src/lib/types/public-post.types";

// The router context is not available in the node test environment, so the link
// is replaced by the anchor it renders.
vi.mock("next/link", async () => {
  const { createElement: create } = await import("react");

  return {
    default: ({
      href,
      children,
      className,
      ...rest
    }: {
      href: string;
      children?: ReactNode;
      className?: string;
    } & Record<string, unknown>) => create("a", { href, className, ...rest }, children),
  };
});

const POST: PublicPostListItem = {
  id: 7,
  title: "هنر نوشتن روزانه",
  slug: "daily-writing",
  excerpt: "ریتم نوشتن روزانه",
  coverImage: null,
  publishedAt: new Date("2026-02-01T00:00:00.000Z"),
  authorName: "سارا احمدی",
  authorImage: null,
  categoryName: "React",
  categorySlug: "react",
  readingTimeMinutes: 5,
};

type ResultsProps = ComponentProps<typeof SearchResults>;

function render(props: Partial<ResultsProps> = {}): string {
  return renderToStaticMarkup(
    createElement(SearchResults, {
      posts: [POST],
      words: ["نوشتن"],
      cloudName: undefined,
      ...props,
    }),
  );
}

describe("SearchResults", () => {
  it("renders the results as a list of h2 cards", () => {
    const html = render();

    expect(html).toContain('aria-label="فهرست نتایج"');
    expect(html).toContain("<ul");
    expect(html).toContain("<li");
    expect(html).toContain("<h2");
    expect(html).toContain('href="/blog/daily-writing"');
  });

  it("passes the search words to the cards for highlighting", () => {
    const html = render();

    expect(html).toContain(
      '<mark class="rounded-sm bg-primary-soft px-1 text-primary-soft-foreground">نوشتن</mark>',
    );
  });
});
