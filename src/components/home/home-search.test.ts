import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import HomeSearch from "@/src/components/home/home-search";

// The shared search field reads the progress router; the hero itself submits
// a plain GET form.
vi.mock("@bprogress/next/app", () => ({
  useRouter: () => ({ push: () => {} }),
}));

function render(): string {
  return renderToStaticMarkup(createElement(HomeSearch));
}

function inputTag(html: string): string {
  return /<input[^>]*>/.exec(html)?.[0] ?? "";
}

function shellClass(html: string): string {
  return /<div class="([^"]*items-center[^"]*)"/.exec(html)?.[1] ?? "";
}

describe("HomeSearch", () => {
  it("posts the query to the search page", () => {
    const html = render();

    expect(html).toContain('role="search"');
    expect(html).toContain('action="/search"');
    expect(html).toContain('method="get"');
    expect(html).toContain('name="q"');
  });

  it("uses a search field with an accessible label", () => {
    const html = render();

    expect(html).toContain('type="search"');
    expect(html).toContain("جستجو در مقاله‌ها");
    expect(html).toContain('placeholder="دنبال چه می‌گردی؟"');
  });

  it("makes the magnifier the submit button with an accessible name", () => {
    const html = render();
    const submit = /<button[^>]*type="submit"[^>]*>/.exec(html)?.[0] ?? "";

    expect(submit).toContain('aria-label="جستجو"');
    expect(submit).toContain("size-control-md");
    expect(submit).toContain("max-lg:size-control-touch");
    expect(submit).toContain("focus-ring");
    expect(html).toContain("<svg");
    expect(html).not.toContain(">جستجو</button>");
  });

  it("draws a border-strong underline that turns primary on focus-within", () => {
    const html = render();
    const shell = shellClass(html);
    const tokens = shell.split(/\s+/);
    const input = inputTag(html);

    expect(tokens).toContain("border-b-2");
    expect(tokens).toContain("border-border-strong");
    expect(tokens).toContain("focus-within:border-primary");
    expect(tokens).not.toContain("border-primary");
    expect(tokens).toContain("rounded-none");
    expect(tokens).toContain("bg-transparent");
    expect(tokens).not.toContain("bg-surface");
    expect(tokens).not.toContain("rounded-control");
    expect(shell).not.toContain("field-ring");
    expect(shell).not.toContain("hover:not-focus-within");
    expect(html).toContain("search-clearable");
    expect(input).toContain("bg-transparent");
    expect(input).toContain("caret-primary");
    expect(input).toContain("outline-none");
    expect(input).not.toContain("outline-2");
    expect(input).not.toContain("ring");
  });

  it("shows no clear button while the field is empty", () => {
    expect(render()).not.toContain('aria-label="پاک کردن جستجو"');
  });
});
