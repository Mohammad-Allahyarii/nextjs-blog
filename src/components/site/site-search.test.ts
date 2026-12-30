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

function triggers(html: string): string[] {
  return Array.from(html.matchAll(/<button[^>]*>/g), (match) => match[0]);
}

function trigger(html: string): string {
  const match = triggers(html)[0];

  if (match === undefined) throw new Error("no trigger button");

  return match;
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

  it("shows a dialog trigger below md and from md up", () => {
    const html = render();
    const [mobile, desktop] = triggers(html);

    expect(mobile).toContain("md:hidden");
    expect(mobile).toContain('aria-label="جستجو در مقاله‌ها"');
    expect(mobile).toContain('aria-haspopup="dialog"');
    expect(mobile).toContain("max-lg:size-control-touch");
    expect(mobile).toContain("focus-ring");
    expect(desktop).toContain("hidden shrink-0 md:grid");
    expect(desktop).toContain('aria-label="جستجو در مقاله‌ها"');
    expect(desktop).toContain('aria-haspopup="dialog"');
    expect(desktop).toContain("focus-ring");
  });

  it("renders both header triggers as dialog buttons, not links", () => {
    const html = render();

    expect(triggers(html)).toHaveLength(2);
    expect(html).not.toContain("<a");
    expect(html).not.toContain('href="/search"');
  });

  it("keeps the dialog closed at first", () => {
    expect(render()).not.toContain('role="dialog"');
  });
});
