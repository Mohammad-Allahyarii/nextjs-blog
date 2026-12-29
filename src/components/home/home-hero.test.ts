import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import HomeHero from "@/src/components/home/home-hero";
import { SITE_NAME } from "@/src/lib/constants/site.constants";

// The router context is not available in the node test environment, so the link
// is replaced by the anchor it renders.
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

// The session-aware button is a client component with an auth hook; the hero
// test only checks the surrounding structure.
vi.mock("@/src/components/home/write-cta-button", () => ({
  default: () => createElement("a", { href: "/auth" }, "نوشتن"),
}));

vi.mock("@bprogress/next/app", () => ({
  useRouter: () => ({ push: () => {} }),
}));

const LABEL = "یادداشت روزانه · صفحه ۴۲";
const QUOTE_LINES = [
  "«نوشتن یعنی آهسته\u200cتر فکر کردن؛",
  "آنجا که کلمات، ایده\u200cهای پراکنده را",
  "به گفت\u200cوگویی ماندگار تبدیل می\u200cکنند.»",
];
const SIGNATURE = `— از دفترچه تحریریه ${SITE_NAME}`;

type HeroProps = ComponentProps<typeof HomeHero>;

function render(props: Partial<HeroProps> = {}): string {
  return renderToStaticMarkup(
    createElement(HomeHero, { suggestedTags: [], ...props }),
  );
}

describe("HomeHero", () => {
  it("renders exactly one h1", () => {
    const html = render();

    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("جایی برای");
    expect(html).toContain("نوشتن");
  });

  it("draws the marker underline as a static decorative svg", () => {
    const html = render();

    expect(html).toContain("text-marker");
    expect(html).toContain('aria-hidden="true"');
  });

  it("links to the blog archive and renders one search form", () => {
    const html = render();

    expect(html).toContain('href="/blog"');
    expect(html).toContain("شروع مطالعه");
    expect(html.match(/<form/g)).toHaveLength(1);
    expect(html).toContain('action="/search"');
    expect(html).toContain('name="q"');
    expect(html).toContain("rtl:rotate-0");
  });

  it("renders the note card as a figure with the label, quote and caption", () => {
    const html = render({ suggestedTags: [] });

    expect(html).toContain("bg-surface-notebook");
    expect(html).toContain("-rotate-1");
    expect(html).toContain("md:-rotate-2");
    expect(html).toContain("bg-margin-rule");
    expect(html).toContain("border-rule-line");
    expect(html).toContain("<figure");
    expect(html).toContain("<blockquote");
    expect(html).toContain("<figcaption");
    expect(html).toContain(LABEL);

    for (const line of QUOTE_LINES) {
      expect(html).toContain(line);
    }

    expect(html).toContain(SIGNATURE);
  });

  it("does not bake a date into the cached server markup", () => {
    const html = render();

    expect(html).not.toContain("۲۴ آذر");
    expect(html).not.toContain("<time");
  });

  it("hides the chips row and keeps the rest of the card without suggested tags", () => {
    const html = render({ suggestedTags: [] });

    expect(html).toContain(LABEL);
    expect(html).toContain(SIGNATURE);
    expect(html).not.toContain("موضوعات پیشنهادی");
    expect(html).not.toContain("/blog?tag=");
    expect(html).not.toContain("<ul");
  });

  it("puts suggested tag chips at the bottom of the card when tags exist", () => {
    const html = render({
      suggestedTags: [
        { name: "ری‌اکت", slug: "react" },
        { name: "سی‌اس‌اس", slug: "c s s" },
      ],
    });

    expect(html).toContain('aria-label="موضوعات پیشنهادی"');
    expect(html).toContain('href="/blog?tag=react"');
    expect(html).toContain('href="/blog?tag=c%20s%20s"');
    expect(html).toContain("ری‌اکت");
    expect(html).toContain("bg-primary-soft");
    expect(html.match(/<li/g)).toHaveLength(2);
    // The chips row sits after the quote and the caption.
    expect(html.indexOf("موضوعات پیشنهادی")).toBeGreaterThan(
      html.indexOf(SIGNATURE),
    );
  });
});
