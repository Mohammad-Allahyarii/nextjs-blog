import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import BottomNav from "@/src/components/dashboard/layout/bottom-nav";
import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import { NEW_POST_PATH } from "@/src/lib/constants/post-routes.constants";
import type {
  NavBadgeCounts,
  NavItem,
} from "@/src/lib/types/dashboardUi.types";

const state = vi.hoisted(() => ({ pathname: "/dashboard" }));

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

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
}));

const POSTS: NavItem = {
  label: "پست‌های من",
  href: "/dashboard/posts",
  icon: "article",
};

const COMMENTS: NavItem = {
  label: "نظرات",
  href: "/dashboard/comments",
  icon: "chat_bubble",
  permission: { post: ["create"] },
};

const MORE_GROUPS: NavGroup[] = [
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
  {
    label: "مدیریت کلان",
    permission: { adminPanel: ["access"] },
    items: [
      {
        label: "نمای کلی",
        href: "/dashboard/admin",
        icon: "dashboard",
        badge: "pendingPosts",
      },
    ],
  },
];

beforeEach(() => {
  state.pathname = "/dashboard";
});

function render(
  overrides: {
    posts?: NavItem | null;
    comments?: NavItem | null;
    badgeCounts?: NavBadgeCounts;
  } = {},
): string {
  return renderToStaticMarkup(
    createElement(BottomNav, {
      posts: overrides.posts === undefined ? POSTS : overrides.posts,
      comments: overrides.comments === undefined ? COMMENTS : overrides.comments,
      moreGroups: MORE_GROUPS,
      badgeCounts: overrides.badgeCounts ?? {},
      userCard: createElement("div", {}, "کارت کاربر"),
    }),
  );
}

function linkTag(html: string, href: string): string {
  return (
    html.match(
      new RegExp(`<a[^>]*href="${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>`),
    )?.[0] ?? ""
  );
}

function moreButton(html: string): string {
  return html.match(/<button[^>]*aria-haspopup="dialog"[^>]*>/)?.[0] ?? "";
}

describe("Dashboard bottom nav", () => {
  it("shows the five dashboard actions and hides itself from lg up", () => {
    const html = render();

    expect(html).toContain('aria-label="ناوبری پایین"');
    expect(html).toContain("lg:hidden");
    expect(html).toContain("پیشخوان");
    expect(html).toContain("پست‌های من");
    expect(html).toContain("نظرات");
    expect(html).toContain("بیشتر");
    expect(html).toContain('href="/dashboard"');
    expect(html).toContain('href="/dashboard/posts"');
    expect(html).toContain('href="/dashboard/comments"');
  });

  it("marks the dashboard home only on its own page", () => {
    expect(linkTag(render(), "/dashboard")).toContain('aria-current="page"');

    state.pathname = "/dashboard/posts";
    const html = render();

    expect(linkTag(html, "/dashboard")).not.toContain("aria-current");
    expect(linkTag(html, "/dashboard/posts")).toContain('aria-current="page"');
    expect(html).toContain("data-bottom-nav-pill");
  });

  it("keeps my posts active on a child page", () => {
    state.pathname = "/dashboard/posts/12/edit";

    const html = render();

    expect(linkTag(html, "/dashboard/posts")).toContain('aria-current="true"');
  });

  it("leaves the new post page to the write action", () => {
    state.pathname = NEW_POST_PATH;

    const html = render();

    expect(linkTag(html, NEW_POST_PATH)).toContain('aria-label="نوشتن"');
    expect(linkTag(html, NEW_POST_PATH)).toContain("ring-4");
    expect(linkTag(html, "/dashboard/posts")).not.toContain("aria-current");
    expect(html).not.toContain("data-bottom-nav-pill");
  });

  it("drops a bar item that the user may not see", () => {
    const html = render({ comments: null });

    expect(html).not.toContain("نظرات");
    expect(html).not.toContain('href="/dashboard/comments"');
    expect(html).toContain("پست‌های من");
    expect(html).toContain("بیشتر");
  });
});

describe("Dashboard bottom nav more button", () => {
  it("opens a dialog and has no dot without pending work", () => {
    const html = render();
    const button = moreButton(html);

    expect(button).toContain('type="button"');
    expect(button).toContain('aria-expanded="false"');
    expect(html).not.toContain("کارهای در انتظار بررسی");
    expect(html).not.toContain("-end-0.5");
  });

  it("shows a dot with screen-reader text for pending posts", () => {
    const html = render({ badgeCounts: { pendingPosts: 3 } });

    expect(html).toContain("کارهای در انتظار بررسی");
    expect(html).toContain("-end-0.5");
  });

  it("shows the dot for pending comments too", () => {
    const html = render({ badgeCounts: { pendingComments: 1 } });

    expect(html).toContain("کارهای در انتظار بررسی");
  });

  it("shows no dot for zero counts", () => {
    const html = render({
      badgeCounts: { pendingPosts: 0, pendingComments: 0 },
    });

    expect(html).not.toContain("کارهای در انتظار بررسی");
    expect(html).not.toContain("-end-0.5");
  });
});

describe("Dashboard more drawer", () => {
  it("holds the remaining groups and the user card", () => {
    const html = render();
    const drawer = html.slice(html.indexOf("<dialog"));

    expect(drawer).toContain('data-drawer=""');
    expect(drawer).toContain('id="dashboard-drawer"');
    expect(drawer).toContain('aria-label="بیشتر"');
    expect(drawer).not.toContain("aria-labelledby=");
    expect(drawer).toContain("مدیریت کلان");
    expect(drawer).toContain("نمای کلی");
    expect(drawer).toContain("کارت کاربر");
    expect(drawer).not.toContain("حساب کاربری");
  });

  it("does not repeat the bar links inside the drawer", () => {
    const html = render();
    const drawer = html.slice(html.indexOf("<dialog"));

    expect(drawer).not.toContain("تنظیمات پروفایل");
    expect(drawer).not.toContain('href="/dashboard/settings/profile"');
    expect(drawer).toContain("مدیریت کلان");
    expect(drawer).not.toContain("پست‌های من");
    expect(drawer).not.toContain("نظرات");
    expect(drawer).not.toContain(`href="/dashboard/posts"`);
    expect(drawer).not.toContain(`href="${NEW_POST_PATH}"`);
    expect(drawer).not.toContain('href="/dashboard/comments"');
  });

  it("uses the side drawer style with the user card on top of the rows", () => {
    const html = render();
    const drawer = html.slice(html.indexOf("<dialog"));

    expect(drawer).toContain("fixed inset-y-0 start-0");
    expect(drawer).toContain("w-70");
    expect(drawer).toContain("bg-surface-notebook");
    expect(drawer).toContain("border-e border-border");
    expect(drawer).toContain("backdrop:bg-foreground/40");
    expect(drawer).not.toContain("backdrop-blur");
    expect(drawer).not.toContain("rounded-[28px]");
    expect(drawer).not.toContain("grid grid-cols-3");
    expect(drawer).toContain("overflow-y-auto");
    expect(drawer.indexOf("کارت کاربر")).toBeGreaterThan(-1);
    expect(drawer.indexOf("کارت کاربر")).toBeLessThan(
      drawer.indexOf("مدیریت کلان"),
    );
    expect(drawer).toContain("h-px bg-border");
  });

  it("shows the brand header and a close button", () => {
    const html = render();
    const drawer = html.slice(html.indexOf("<dialog"));

    expect(drawer).toContain("نام‌بلاگ");
    expect(drawer).toContain("تحریریه");
    expect(drawer).toContain('aria-label="بستن منو"');
    expect(drawer).toContain("size-11");
    expect(drawer).toContain("focus-ring");
  });

  it("marks the current page row with the primary soft state", () => {
    state.pathname = "/dashboard/admin";
    const html = render();
    const row = linkTag(html, "/dashboard/admin");

    expect(row).toContain('aria-current="page"');
    expect(row).toContain("bg-primary-soft");
    expect(row).toContain("text-primary-soft-foreground");
    expect(row).toContain("h-11");
    expect(row).toContain("rounded-control");
    expect(row).toContain("focus-ring");
  });

  it("shows the pending count badge beside the label", () => {
    const html = render({ badgeCounts: { pendingPosts: 3 } });
    const drawer = html.slice(html.indexOf("<dialog"));

    expect(drawer).toContain("ms-auto");
    expect(drawer).toContain("۳ مقاله در انتظار بررسی");
  });
});
