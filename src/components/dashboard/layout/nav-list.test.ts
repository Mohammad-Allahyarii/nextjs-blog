import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import NavList from "@/src/components/dashboard/layout/nav-list";
import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import type { NavBadgeCounts } from "@/src/lib/types/dashboardUi.types";

const state = vi.hoisted(() => ({ pathname: "/dashboard/posts" }));

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
}));

const GROUPS: NavGroup[] = [
  {
    label: "مدیریت کلان",
    items: [
      {
        label: "همه‌ی پست‌ها",
        href: "/dashboard/admin/posts",
        icon: "library_books",
        permission: { post: ["review"] },
        badge: "pendingPosts",
      },
      {
        label: "لیست کاربران",
        href: "/dashboard/admin/users",
        icon: "group",
      },
    ],
  },
];

beforeEach(() => {
  state.pathname = "/dashboard/posts";
});

function render(badgeCounts?: NavBadgeCounts): string {
  return renderToStaticMarkup(
    createElement(NavList, {
      groups: GROUPS,
      ...(badgeCounts === undefined ? {} : { badgeCounts }),
    }),
  );
}

function renderSheet(badgeCounts?: NavBadgeCounts): string {
  return renderToStaticMarkup(
    createElement(NavList, {
      groups: GROUPS,
      variant: "sheet",
      ...(badgeCounts === undefined ? {} : { badgeCounts }),
    }),
  );
}

function linkTag(html: string, href: string): string {
  return (
    html.match(
      new RegExp(
        `<a[^>]*href="${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`,
      ),
    )?.[0] ?? ""
  );
}

describe("NavList badges", () => {
  it("renders the loaded count beside the badged item", () => {
    const html = render({ pendingPosts: 4 });

    expect(html).toContain("۴ مقاله در انتظار بررسی");
  });

  it("renders no badge when the counts are not loaded", () => {
    expect(render()).not.toContain("در انتظار بررسی");
  });

  it("renders no badge for a zero count", () => {
    expect(render({ pendingPosts: 0 })).not.toContain("در انتظار بررسی");
  });

  it("still renders every label", () => {
    const html = render({ pendingPosts: 2 });

    expect(html).toContain("همه‌ی پست‌ها");
    expect(html).toContain("لیست کاربران");
    expect(html).toContain("مدیریت کلان");
  });

  it("keeps the sidebar layout by default", () => {
    const html = render({ pendingPosts: 2 });

    expect(html).toContain("h-11");
    expect(html).not.toContain("grid-cols-3");
  });
});

describe("NavList sheet variant", () => {
  it("renders the items as a three-column tile grid", () => {
    const html = renderSheet({ pendingPosts: 4 });

    expect(html).toContain("grid grid-cols-3");
    expect(html).toContain("rounded-card");
    expect(html).toContain("bg-surface-muted");
    expect(html).toContain("min-h-[76px]");
    expect(html).toContain("line-clamp-2");
    expect(html).toContain("active:scale-[0.97]");
    expect(html).toContain("focus-ring");
    expect(html).toContain("مدیریت کلان");
    expect(html).toContain("همه‌ی پست‌ها");
    expect(html).toContain("لیست کاربران");
  });

  it("moves the badge to the tile corner and keeps its label", () => {
    const html = renderSheet({ pendingPosts: 4 });

    expect(html).toContain("absolute end-1 top-1");
    expect(html).toContain("۴ مقاله در انتظار بررسی");
  });

  it("marks the current page tile and leaves the others idle", () => {
    state.pathname = "/dashboard/admin/posts";
    const html = renderSheet();

    const active = linkTag(html, "/dashboard/admin/posts");
    expect(active).toContain('aria-current="page"');
    expect(active).toContain("bg-primary-soft");
    expect(active).toContain("text-primary-soft-foreground");

    const idle = linkTag(html, "/dashboard/admin/users");
    expect(idle).not.toContain("aria-current");
    expect(idle).toContain("bg-surface-muted");
    expect(idle).not.toContain("bg-primary-soft");
  });
});
