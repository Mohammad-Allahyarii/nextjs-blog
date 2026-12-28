import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import Chip, { type ChipProps } from "@/src/components/ui/chip";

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

function render(props: Partial<ChipProps>, children: ReactNode): string {
  return renderToStaticMarkup(
    createElement(Chip, { children, ...props } as ChipProps),
  );
}

describe("Chip", () => {
  it("renders a link chip and marks the active one as current", () => {
    const html = render(
      { href: "/blog?category=react", active: true },
      "ری‌اکت",
    );

    expect(html).toContain('href="/blog?category=react"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain("bg-primary");
    expect(html).toContain("min-h-9");
    expect(html).toContain("max-lg:min-h-11");
    expect(html).toContain("rounded-chip");
  });

  it("renders an inactive link chip without aria-current", () => {
    const html = render({ href: "/blog" }, "همه");

    expect(html).not.toContain("aria-current");
    expect(html).toContain("bg-primary-soft");
  });

  it("renders a toggle button without href", () => {
    const html = render(
      {
        active: false,
        onClick: () => {},
        icon: createElement("span", null, "#"),
      },
      "برچسب",
    );

    expect(html).toContain("<button");
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('aria-hidden="true"');
  });

  it("renders an input chip with a labelled remove button", () => {
    const html = render(
      {
        variant: "input",
        onRemove: () => {},
        removeLabel: "حذف برچسب ری‌اکت",
      },
      "ری‌اکت",
    );

    expect(html).toContain("<span");
    expect(html).toContain('aria-label="حذف برچسب ری‌اکت"');
    expect(html).toContain("<svg");
    expect(html).toContain("min-h-8");
    expect(html).toContain("max-lg:min-h-10");
  });

  it("gives the remove button a 24px visual square and a 44px touch hit area", () => {
    const html = render(
      {
        variant: "input",
        onRemove: () => {},
        removeLabel: "حذف برچسب ری‌اکت",
      },
      "ری‌اکت",
    );
    const button = html.match(/<button[^>]*aria-label="حذف برچسب ری‌اکت"[^>]*>/)?.[0] ?? "";

    expect(button).toContain("size-6");
    expect(button).toContain("max-lg:size-6");
    expect(button).toContain("max-lg:after:-inset-2.5");
    expect(button).not.toContain("max-lg:size-control-touch");
  });

  it("does not override the chip height for desktop or touch", () => {
    const html = render({ href: "/blog" }, "همه");

    expect(html).not.toContain("md:min-h-9");
  });

  it("renders no remove button without onRemove", () => {
    const html = render({ variant: "input" }, "ری‌اکت");

    expect(html).not.toContain("<button");
  });
});
