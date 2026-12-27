import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import NavLink from "@/src/components/dashboard/layout/nav-link";

const state = vi.hoisted(() => ({ pathname: "/dashboard/admin/posts" }));

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
}));

const HREF = "/dashboard/admin/posts";
const LABEL = "همه‌ی پست‌ها";

function render(count?: number): string {
  state.pathname = HREF;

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
    expect(html).toContain("ms-auto");
  });

  it("collapses a count above the limit in both labels", () => {
    const html = render(100);

    expect(html).toContain("۹۹+");
    expect(html).toContain("بیش از ۹۹ مقاله در انتظار بررسی");
    expect(html).not.toContain("۱۰۰");
  });
});

describe("NavLink row state", () => {
  it("marks the current page with the soft primary pill", () => {
    const html = render();

    expect(html).toContain('aria-current="page"');
    expect(html).toContain("bg-primary-soft");
    expect(html).toContain("text-primary-soft-foreground");
    // Sidebar rows render only at lg and up, so they keep the compact height.
    expect(html).toContain("h-9");
    expect(html).not.toContain("h-11");
    expect(html).toContain("rounded-control");
    expect(html).toContain("text-label-md");
    expect(html).toContain("focus-ring");
  });

  it("keeps the idle row muted and tinted on hover", () => {
    state.pathname = "/dashboard/posts";
    const html = renderToStaticMarkup(
      createElement(NavLink, {
        href: HREF,
        icon: "library_books",
        label: LABEL,
      }),
    );

    expect(html).not.toContain('aria-current');
    expect(html).toContain("text-muted-foreground");
    expect(html).toContain("hover:bg-surface-muted");
    expect(html).not.toContain("bg-primary-soft");
  });
});

describe("NavLink sheet tile", () => {
  function renderTile(count?: number): string {
    return renderToStaticMarkup(
      createElement(NavLink, {
        href: HREF,
        icon: "library_books",
        label: LABEL,
        variant: "sheet",
        ...(count === undefined ? {} : { count }),
      }),
    );
  }

  it("centres the icon and a label that wraps to two lines", () => {
    state.pathname = "/dashboard/posts";
    const html = renderTile();

    expect(html).toContain("flex-col");
    expect(html).toContain("items-center");
    expect(html).toContain("justify-center");
    expect(html).toContain("text-center");
    expect(html).toContain("line-clamp-2");
    expect(html).toContain("break-words");
    expect(html).toContain("min-h-19");
    expect(html).toContain("rounded-card");
    expect(html).toContain("bg-surface-muted");
  });

  it("marks the current tile with the soft primary state", () => {
    state.pathname = HREF;
    const html = renderTile();

    expect(html).toContain('aria-current="page"');
    expect(html).toContain("bg-primary-soft");
    expect(html).toContain("text-primary-soft-foreground");
  });

  it("puts the count on the tile corner", () => {
    state.pathname = "/dashboard/posts";
    const html = renderTile(3);

    expect(html).toContain("absolute end-1 top-1");
    expect(html).toContain("۳ مقاله در انتظار بررسی");
  });
});
