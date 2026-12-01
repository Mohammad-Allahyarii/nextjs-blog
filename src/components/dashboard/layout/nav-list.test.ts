import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import NavList from "@/src/components/dashboard/layout/nav-list";
import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import type { NavBadgeCounts } from "@/src/lib/types/dashboardUi.types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/posts",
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

function render(badgeCounts?: NavBadgeCounts): string {
  return renderToStaticMarkup(
    createElement(NavList, {
      groups: GROUPS,
      ...(badgeCounts === undefined ? {} : { badgeCounts }),
    }),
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
});
