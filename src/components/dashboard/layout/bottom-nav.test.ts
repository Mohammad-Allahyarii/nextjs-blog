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
    label: "حساب",
    items: [
      {
        label: "تنظیمات پروفایل",
        href: "/dashboard/settings/profile",
        icon: "user",
      },
    ],
  },
  {
    label: "مدیریت",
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
    moreGroups?: NavGroup[];
  } = {},
): string {
  return renderToStaticMarkup(
    createElement(BottomNav, {
      posts: overrides.posts === undefined ? POSTS : overrides.posts,
      comments: overrides.comments === undefined ? COMMENTS : overrides.comments,
      moreGroups: overrides.moreGroups ?? MORE_GROUPS,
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

function indicatorTag(html: string): string {
  return html.match(/<span[^>]*data-bottom-nav-pill=""[^>]*>/)?.[0] ?? "";
}

function barMarkup(html: string): string {
  const dialogIndex = html.indexOf("<dialog");
  return dialogIndex === -1 ? html : html.slice(0, dialogIndex);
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
    expect(html).toContain("h-bottom-bar");
    expect(html).toContain("min-h-11");
    expect(html).toContain("min-w-11");
    expect(html).toContain("start-3.5");
    expect(html).toContain("end-3.5");
    expect(html).toContain("bottom-[calc(16px+env(safe-area-inset-bottom))]");
    expect(html).not.toContain("data-variant");
    expect(html).toContain("bottom-nav-glass");
  });

  it("marks the dashboard home only on its own page", () => {
    const homeHtml = render();
    const home = linkTag(homeHtml, "/dashboard");
    expect(home).toContain('aria-current="page"');
    expect(home).toContain("text-primary-soft-foreground");
    expect(home).not.toContain("text-background");
    expect(home).not.toContain("bg-primary-soft");
    expect(home).not.toContain("dark:");
    expect(indicatorTag(homeHtml)).toContain('data-visible="true"');
    expect(indicatorTag(homeHtml)).toContain("bg-primary-soft");
    expect(indicatorTag(homeHtml)).not.toContain("bg-foreground");

    state.pathname = "/dashboard/posts";
    const html = render();

    expect(linkTag(html, "/dashboard")).not.toContain("aria-current");
    expect(linkTag(html, "/dashboard/posts")).toContain('aria-current="page"');
    expect(linkTag(html, "/dashboard/posts")).toContain(
      "text-primary-soft-foreground",
    );
    expect(linkTag(html, "/dashboard/posts")).not.toContain("text-background");
    expect(linkTag(html, "/dashboard/posts")).not.toContain("bg-primary-soft");
    expect(indicatorTag(html)).toContain('data-visible="true"');
    expect(indicatorTag(html)).toContain("bg-primary-soft");
    expect(indicatorTag(html)).not.toContain("bg-foreground");
  });

  it("keeps my posts active on a child page", () => {
    state.pathname = "/dashboard/posts/12/edit";

    const html = render();
    const posts = linkTag(html, "/dashboard/posts");

    expect(posts).toContain('aria-current="page"');
    expect(posts).toContain("text-primary-soft-foreground");
    expect(posts).not.toContain("text-background");
    expect(posts).not.toContain("bg-primary-soft");
    expect(indicatorTag(html)).toContain('data-visible="true"');
    expect(indicatorTag(html)).toContain("bg-primary-soft");
    expect(indicatorTag(html)).not.toContain("bg-foreground");
    expect(linkTag(html, "/dashboard")).not.toContain("aria-current");
  });

  it("leaves the new post page to the write action", () => {
    state.pathname = NEW_POST_PATH;

    const html = render();
    const write = linkTag(html, NEW_POST_PATH);

    expect(write).toContain('aria-label="نوشتن"');
    expect(write).toContain("ring-[5px]");
    expect(write).toContain("ring-primary-soft");
    expect(write).toContain("rotate-6");
    expect(write).toContain('aria-current="page"');
    expect(write).not.toContain("bg-primary-soft");
    expect(indicatorTag(html)).toContain('data-visible="false"');
    expect(html.match(/data-bottom-nav-pill/g)).toHaveLength(1);
    expect(linkTag(html, "/dashboard/posts")).not.toContain("aria-current");
  });

  it("shows no active bar item or indicator on pages inside the more sheet", () => {
    for (const pathname of ["/dashboard/settings/profile", "/dashboard/admin"]) {
      state.pathname = pathname;
      const html = render();
      const bar = barMarkup(html);
      const more = moreButton(bar);

      expect(bar).not.toContain("aria-current");
      expect(more).not.toContain("aria-current");
      expect(more).not.toContain("bg-primary-soft");
      expect(more).not.toContain("text-primary-soft-foreground");
      expect(indicatorTag(bar)).toContain('data-visible="false"');
      expect(bar.match(/data-bottom-nav-pill/g)).toHaveLength(1);
      expect(linkTag(bar, "/dashboard")).not.toContain("aria-current");
      expect(linkTag(bar, "/dashboard/posts")).not.toContain("aria-current");
      expect(linkTag(bar, "/dashboard/comments")).not.toContain("aria-current");
    }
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

describe("Dashboard more sheet", () => {
  it("holds the remaining groups and the user card", () => {
    const html = render();
    const sheet = html.slice(html.indexOf("<dialog"));

    expect(sheet).toContain('data-bottom-sheet=""');
    expect(sheet).toContain('id="dashboard-more-sheet"');
    expect(sheet).toContain('aria-label="بیشتر"');
    expect(sheet).not.toContain("aria-labelledby=");
    expect(sheet).toContain("مدیریت");
    expect(sheet).toContain("نمای کلی");
    expect(sheet).toContain("کارت کاربر");
    expect(sheet).toContain("حساب");
    expect(sheet).toContain("تنظیمات پروفایل");
  });

  it("shows the profile settings tile but does not repeat the bar links", () => {
    const html = render();
    const sheet = html.slice(html.indexOf("<dialog"));

    expect(sheet).toContain("تنظیمات پروفایل");
    expect(sheet).toContain('href="/dashboard/settings/profile"');
    expect(sheet).toContain("مدیریت");
    expect(sheet).not.toContain("پست‌های من");
    expect(sheet).not.toContain("نظرات");
    expect(sheet).not.toContain(`href="/dashboard/posts"`);
    expect(sheet).not.toContain(`href="${NEW_POST_PATH}"`);
    expect(sheet).not.toContain('href="/dashboard/comments"');
  });

  it("keeps the sheet non-empty for a plain user", () => {
    const html = render({ moreGroups: [MORE_GROUPS[0]] });
    const sheet = html.slice(html.indexOf("<dialog"));

    expect(sheet).toContain("حساب");
    expect(sheet).toContain("تنظیمات پروفایل");
    expect(sheet).toContain('href="/dashboard/settings/profile"');
    expect(sheet).toContain("grid grid-cols-3");
  });

  it("uses the bottom sheet with a three-column tile grid and scrolls inside", () => {
    const html = render();
    const sheet = html.slice(html.indexOf("<dialog"));

    expect(sheet).toContain("inset-x-0 bottom-0");
    expect(sheet).toContain("rounded-t-card");
    expect(sheet).toContain("max-h-sheet-max");
    expect(sheet).toContain("overflow-y-auto");
    expect(sheet).toContain("pb-safe");
    expect(sheet).toContain("grid grid-cols-3");
    expect(sheet).toContain("data-bottom-sheet");
    expect(sheet).not.toContain('data-drawer=""');
    expect(sheet).not.toContain("fixed inset-y-0 start-0");
    expect(sheet).toContain("backdrop:bg-foreground/40");
    expect(sheet).not.toContain("backdrop-blur");
    expect(sheet.indexOf("کارت کاربر")).toBeGreaterThan(-1);
    expect(sheet.indexOf("کارت کاربر")).toBeLessThan(
      sheet.indexOf("grid grid-cols-3"),
    );
    expect(sheet).toContain("h-px bg-border");
  });

  it("shows the brand header and a close button without a role badge", () => {
    const html = render();
    const sheet = html.slice(html.indexOf("<dialog"));

    expect(sheet).toContain("نام‌بلاگ");
    expect(sheet).not.toContain("نویسنده / مدیر سامانه");
    expect(sheet).not.toContain("تحریریه");
    expect(sheet).toContain('aria-label="بستن منو"');
    expect(sheet).toContain("max-lg:size-control-touch");
    expect(sheet).toContain("focus-ring");
  });

  it("marks the current page tile with the primary soft state", () => {
    state.pathname = "/dashboard/admin";
    const html = render();
    const tile = linkTag(html, "/dashboard/admin");

    expect(tile).toContain('aria-current="page"');
    expect(tile).toContain("bg-primary-soft");
    expect(tile).toContain("text-primary-soft-foreground");
    expect(tile).toContain("min-h-19");
    expect(tile).toContain("rounded-card");
    expect(tile).toContain("active:scale-[0.97]");
    expect(tile).toContain("focus-ring");
  });

  it("centres a label that wraps to two lines", () => {
    const html = render();
    const tile = linkTag(html, "/dashboard/admin");
    const sheet = html.slice(html.indexOf("<dialog"));

    expect(tile).toContain("text-center");
    expect(tile).toContain("items-center");
    expect(tile).toContain("justify-center");
    expect(sheet).toContain("line-clamp-2");
    expect(sheet).toContain("text-center");
  });

  it("puts the pending count badge on the tile corner", () => {
    const html = render({ badgeCounts: { pendingPosts: 3 } });
    const sheet = html.slice(html.indexOf("<dialog"));

    expect(sheet).toContain("absolute end-1 top-1");
    expect(sheet).toContain("۳ مقاله در انتظار بررسی");
  });
});
