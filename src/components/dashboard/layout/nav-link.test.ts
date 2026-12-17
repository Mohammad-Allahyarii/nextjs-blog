import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import NavLink from "@/src/components/dashboard/layout/nav-link";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/admin/posts",
}));

const HREF = "/dashboard/admin/posts";
const LABEL = "همه‌ی پست‌ها";

function render(count?: number): string {
  return renderToStaticMarkup(
    createElement(NavLink, {
      href: HREF,
      icon: "library_books",
      label: LABEL,
      ...(count === undefined ? {} : { count }),
    }),
  );
}

describe("NavLink badge", () => {
  it("keeps the label and the href without a count", () => {
    const html = render();

    expect(html).toContain(LABEL);
    expect(html).toContain(`href="${HREF}"`);
  });

  it("renders nothing extra for an undefined count", () => {
    expect(render()).not.toContain("در انتظار بررسی");
  });

  it("renders nothing extra for a zero count", () => {
    expect(render(0)).not.toContain("در انتظار بررسی");
  });

  it("shows the count in a hidden pill and spells it out for assistive tech", () => {
    const html = render(7);

    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("sr-only");
    expect(html).toContain("۷ مقاله در انتظار بررسی");
    expect(html).toContain(LABEL);
  });

  it("collapses a count above the limit in both labels", () => {
    const html = render(100);

    expect(html).toContain("۹۹+");
    expect(html).toContain("بیش از ۹۹ مقاله در انتظار بررسی");
    expect(html).not.toContain("۱۰۰");
  });
});

describe("NavLink sheet variant", () => {
  it("renders a tile with the active state and the badge on the corner", () => {
    const html = renderToStaticMarkup(
      createElement(NavLink, {
        href: HREF,
        icon: "library_books",
        label: LABEL,
        variant: "sheet",
        count: 7,
      }),
    );

    expect(html).toContain("min-h-[76px]");
    expect(html).toContain("rounded-card");
    expect(html).toContain("active:scale-[0.97]");
    expect(html).toContain("focus-ring");
    expect(html).toContain("line-clamp-2");
    expect(html).toContain('aria-current="page"');
    expect(html).toContain("bg-primary-soft");
    expect(html).toContain("text-primary-soft-foreground");
    expect(html).toContain("absolute end-1 top-1");
    expect(html).toContain("۷ مقاله در انتظار بررسی");
  });
});
