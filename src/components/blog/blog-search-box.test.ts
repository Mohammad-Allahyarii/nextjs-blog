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

  it("offers one text-only clear button with a 44px touch target when there is text", () => {
    const html = render({ query: "ری‌اکت" });
    const clear = /<button[^>]*aria-label="پاک کردن جستجو"[^>]*>/.exec(html)?.[0] ?? "";

    expect(clear).not.toBe("");
    expect(clear).toContain("text-muted-foreground");
    expect(clear).toContain("bg-transparent");
    expect(clear).toContain("hover:bg-transparent");
    expect(clear).toContain("max-lg:size-control-touch");
    expect(clear).not.toContain("bg-surface-muted");
    expect(html).toContain("search-clearable");
    expect(render()).not.toContain('aria-label="پاک کردن جستجو"');
  });

  it("uses the shared underline field without a box or focus ring on the archive", () => {
    const html = render();
    const shell =
      /<div class="([^"]*items-center[^"]*)"/.exec(html)?.[1] ?? "";
    const tokens = shell.split(/\s+/);
    const input = /<input[^>]*>/.exec(html)?.[0] ?? "";

    expect(tokens).toContain("border-b-2");
    expect(tokens).toContain("border-border-strong");
    expect(tokens).toContain("focus-within:border-primary");
    expect(tokens).not.toContain("border-primary");
    expect(tokens).toContain("rounded-none");
    expect(tokens).toContain("bg-transparent");
    expect(tokens).not.toContain("bg-surface");
    expect(tokens).not.toContain("rounded-control");
    expect(tokens).not.toContain("border-border");
    expect(shell).not.toContain("field-ring");
    expect(shell).not.toContain("hover:not-focus-within");
    expect(html).toContain("search-clearable");
    expect(input).toContain("bg-transparent");
    expect(input).toContain("caret-primary");
    expect(input).toContain("outline-none");
  });

  it("uses the same shared underline field on the search page", () => {
    const html = render({ variant: "page", query: "ری‌اکت" });
    const shell =
      /<div class="([^"]*items-center[^"]*)"/.exec(html)?.[1] ?? "";
    const tokens = shell.split(/\s+/);

    expect(html).toContain('role="search"');
    expect(html).toContain("جستجو در مقاله‌ها</label>");
    expect(html).toContain('placeholder="دنبال چه می‌گردی؟"');
    expect(html).toContain('value="ری‌اکت"');
    expect(tokens).toContain("border-b-2");
    expect(tokens).toContain("border-border-strong");
    expect(tokens).toContain("focus-within:border-primary");
    expect(shell).not.toContain("field-ring");
    expect(html).toContain('aria-label="پاک کردن جستجو"');
  });

  it("keeps the clear button off the empty page field", () => {
    const html = render({ variant: "page" });

    expect(html).toContain('value=""');
    expect(html).not.toContain('aria-label="پاک کردن جستجو"');
  });
});
