import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import Breadcrumb from "@/src/components/ui/breadcrumb";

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

describe("Breadcrumb", () => {
  it("renders nothing for an empty list", () => {
    expect(renderToStaticMarkup(createElement(Breadcrumb, { items: [] }))).toBe(
      "",
    );
  });

  it("renders an accessible navigation landmark with a list", () => {
    const html = renderToStaticMarkup(
      createElement(Breadcrumb, {
        items: [
          { label: "خانه", href: "/" },
          { label: "دسته‌بندی‌ها", href: "/categories" },
          { label: "تجربه نوشتن" },
        ],
      }),
    );

    expect(html).toContain('<nav aria-label="مسیر صفحه"');
    expect(html).toContain("<ol");
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/categories"');
  });

  it("marks only the last item as the current page", () => {
    const html = renderToStaticMarkup(
      createElement(Breadcrumb, {
        items: [
          { label: "خانه", href: "/" },
          { label: "تجربه نوشتن" },
        ],
      }),
    );

    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(html).toContain(
      '<span aria-current="page" class="text-label-md text-primary">تجربه نوشتن</span>',
    );
  });

  it("puts an end-pointing chevron between the items only", () => {
    const html = renderToStaticMarkup(
      createElement(Breadcrumb, {
        items: [
          { label: "خانه", href: "/" },
          { label: "دسته‌بندی‌ها", href: "/categories" },
          { label: "تجربه نوشتن" },
        ],
      }),
    );

    expect(html.match(/<svg/g)).toHaveLength(2);
    expect(html).toContain("rtl:rotate-0");
  });

  it("uses a custom label", () => {
    const html = renderToStaticMarkup(
      createElement(Breadcrumb, {
        label: "مسیر",
        items: [{ label: "خانه", href: "/" }],
      }),
    );

    expect(html).toContain('aria-label="مسیر"');
  });
});
