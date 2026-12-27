import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import SiteSearch from "@/src/components/site/site-search";
import type {
  SearchCategorySuggestion,
  SearchTagSuggestion,
} from "@/src/lib/types/search.types";

// The header trigger reads the address and navigates with the progress
// router, so both hooks need a stand-in in the node test environment.
vi.mock("next/navigation", () => ({
  usePathname: () => "/blog",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@bprogress/next/app", () => ({
  useRouter: () => ({ push: () => {} }),
}));

const TAGS: SearchTagSuggestion[] = [{ name: "ری‌اکت", slug: "ری-اکت" }];

const CATEGORIES: SearchCategorySuggestion[] = [
  { name: "برنامه‌نویسی", slug: "barname-nevisi", publishedPostCount: 12 },
];

type SearchProps = ComponentProps<typeof SiteSearch>;

function render(props: Partial<SearchProps> = {}): string {
  return renderToStaticMarkup(
    createElement(SiteSearch, {
      tags: TAGS,
      categories: CATEGORIES,
      ...props,
    }),
  );
}

function trigger(html: string): string {
  const match = html.match(/<button[^>]*>/);

  if (match === null) throw new Error("no trigger button");

  return match[0];
}

describe("SiteSearch", () => {
  it("renders a dialog trigger", () => {
    const attrs = trigger(render());

    expect(attrs).toContain('type="button"');
    expect(attrs).toContain('aria-label="جستجو در مقاله‌ها"');
    expect(attrs).toContain('aria-haspopup="dialog"');
    expect(attrs).toContain('aria-expanded="false"');
  });

  it("uses the bounded icon button style", () => {
    const attrs = trigger(render());

    expect(attrs).toContain("size-control-md");
    expect(attrs).toContain("max-lg:size-control-touch");
    expect(attrs).toContain("rounded-control");
    expect(attrs).toContain("border-border");
    expect(attrs).toContain("bg-surface");
    expect(attrs).toContain("focus-ring");
  });

  it("hides the header trigger below md, where the bottom bar has search", () => {
    const attrs = trigger(render());

    expect(attrs).toContain("hidden");
    expect(attrs).toContain("md:grid");
  });

  it("keeps the dialog closed at first", () => {
    expect(render()).not.toContain('role="dialog"');
  });
});
