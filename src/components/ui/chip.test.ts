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
  });

  it("renders no remove button without onRemove", () => {
    const html = render({ variant: "input" }, "ری‌اکت");

    expect(html).not.toContain("<button");
  });
});
