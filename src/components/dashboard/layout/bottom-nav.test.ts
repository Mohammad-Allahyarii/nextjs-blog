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
    items: [{ label: "نمای کلی", href: "/dashboard/admin", icon: "dashboard" }],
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
    expect(linkTag(html, NEW_POST_PATH)).toContain("ring-[5px]");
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
    expect(html).not.toContain("size-2");
  });

  it("shows a dot with screen-reader text for pending posts", () => {
    const html = render({ badgeCounts: { pendingPosts: 3 } });

    expect(html).toContain("کارهای در انتظار بررسی");
    expect(html).toContain("size-2");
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
    expect(html).not.toContain("size-2");
  });
});

describe("Dashboard more sheet", () => {
  it("holds the remaining groups and the user card", () => {
    const html = render();

    expect(html).toContain("<dialog");
    expect(html).toContain('data-bottom-sheet=""');
    expect(html).toContain("حساب کاربری");
    expect(html).toContain("مدیریت کلان");
    expect(html).toContain("نمای کلی");
    expect(html).toContain("کارت کاربر");
    expect(html).toContain('aria-labelledby=');
  });

  it("does not repeat the bar links inside the sheet", () => {
    const html = render();
    const sheet = html.slice(html.indexOf("<dialog"));

    expect(sheet).toContain("تنظیمات پروفایل");
    expect(sheet).toContain("مدیریت کلان");
    expect(sheet).not.toContain("پست‌های من");
    expect(sheet).not.toContain("نظرات");
    expect(sheet).not.toContain(`href="/dashboard/posts"`);
    expect(sheet).not.toContain(`href="${NEW_POST_PATH}"`);
    expect(sheet).not.toContain('href="/dashboard/comments"');
  });
});
