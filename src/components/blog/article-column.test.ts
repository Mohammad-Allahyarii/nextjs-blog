import fs from "node:fs";
import path from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import ArticleBody from "@/src/components/blog/article-body";
import ArticleCover from "@/src/components/blog/article-cover";
import ArticleHeader from "@/src/components/blog/article-header";

vi.mock("next/link", async () => {
  const { createElement: create } = await import("react");

  return {
    default: ({
      href,
      children,
      ...rest
    }: {
      href: string;
      children?: ReactNode;
    } & Record<string, unknown>) => create("a", { href, ...rest }, children),
  };
});

const COVER =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/abc123.jpg";

describe("Article reading column", () => {
  it("keeps the header inside the shared column without its own width cap", () => {
    const html = renderToStaticMarkup(
      createElement(ArticleHeader, {
        title: "عنوان مقاله",
        excerpt: "متن معرفی",
        categoryName: "React",
        categorySlug: "react",
        authorName: null,
        publishedAt: new Date("2026-02-01T00:00:00.000Z"),
        readingTimeMinutes: 4,
      }),
    );

    expect(html).not.toContain("max-w-reading");
    expect(html).toContain("w-full");
    expect(html).toContain("font-sans");
  });

  it("lets the cover fill the column and drops the wide cap", () => {
    const html = renderToStaticMarkup(
      createElement(ArticleCover, {
        coverImage: COVER,
        cloudName: "demo",
        alt: "عنوان مقاله",
      }),
    );

    expect(html).toContain("aspect-video w-full");
    expect(html).not.toContain("max-w-5xl");
  });

  it("measures the body in the article font and applies the 66ch token", () => {
    const html = renderToStaticMarkup(
      createElement(ArticleBody, { source: "متن مقاله", cloudName: undefined }),
    );

    expect(html).toContain("max-w-article");
    expect(html).toContain("font-article");
    expect(html).toContain("text-body-article");
    expect(html).not.toContain("max-w-reading");
    // The published wrapper swaps the default body size for the article size.
    expect(html).not.toContain("text-body-lg");
  });

  it("uses the 19px article body token and keeps the 66ch column", () => {
    const globalsCss = fs.readFileSync(
      path.join(process.cwd(), "src/app/globals.css"),
      "utf8",
    );

    expect(globalsCss).toMatch(/--text-body-article:\s*1\.1875rem;/);
    expect(globalsCss).toMatch(/--container-article:\s*66ch;/);

    const html = renderToStaticMarkup(
      createElement(ArticleBody, { source: "متن مقاله", cloudName: undefined }),
    );
    const wrapper = html.match(/<div class="([^"]*max-w-article[^"]*)"/)?.[1] ?? "";

    expect(wrapper).toContain("font-article");
    expect(wrapper).toContain("text-body-article");
  });
});
