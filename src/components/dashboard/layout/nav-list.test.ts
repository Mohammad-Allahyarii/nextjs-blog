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
  {
    label: "حساب کاربری",
    items: [
      {
        label: "تنظیمات پروفایل",
        href: "/dashboard/settings/profile",
        icon: "user",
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

  it("stacks the groups as sidebar rows with a rule between them", () => {
    const html = render({ pendingPosts: 2 });

    // The sidebar list renders only at lg and up, so rows keep the compact height.
    expect(html).toContain("h-9");
    expect(html).not.toContain("h-11");
    expect(html).toContain("text-label-sm");
    expect(html).toContain("border-t border-border");
    expect(html).not.toContain("grid-cols-3");
  });

  it("lays the sheet variant out as a three-column tile grid", () => {
    const html = renderToStaticMarkup(
      createElement(NavList, {
        groups: GROUPS,
        badgeCounts: { pendingPosts: 2 },
        variant: "sheet",
      }),
    );

    expect(html).toContain("grid grid-cols-3");
    expect(html).toContain("مدیریت کلان");
    expect(html).toContain("همه‌ی پست‌ها");
    expect(html).toContain("لیست کاربران");
    expect(html).not.toContain("border-t border-border");
  });

  it("renders an untitled group without a heading", () => {
    const html = renderToStaticMarkup(
      createElement(NavList, {
        groups: [
          {
            items: [
              {
                label: "پیشخوان",
                href: "/dashboard",
                icon: "dashboard",
              },
            ],
          },
        ],
      }),
    );

    expect(html).toContain("پیشخوان");
    expect(html).not.toContain("text-subtle-foreground");
  });

  it("marks the current page row and leaves the others idle", () => {
    state.pathname = "/dashboard/admin/posts";
    const html = render();

    const active = linkTag(html, "/dashboard/admin/posts");
    expect(active).toContain('aria-current="page"');
    expect(active).toContain("bg-primary-soft");
    expect(active).toContain("text-primary-soft-foreground");

    const idle = linkTag(html, "/dashboard/admin/users");
    expect(idle).not.toContain("aria-current");
    expect(idle).toContain("text-muted-foreground");
    expect(idle).not.toContain("bg-primary-soft");
  });
});
