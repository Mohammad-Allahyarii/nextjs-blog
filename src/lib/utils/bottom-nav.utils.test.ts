import { describe, expect, it } from "vitest";

import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import {
  DASHBOARD_COMMENTS_PATH,
  DASHBOARD_HOME_PATH,
  findNavItemByHref,
  getDashboardBottomNavState,
  getRemainingNavGroups,
  hasPendingWork,
} from "@/src/lib/utils/bottom-nav.utils";
import { NEW_POST_PATH, POSTS_PATH } from "@/src/lib/constants/post-routes.constants";

const GROUPS: NavGroup[] = [
  {
    label: "نگارش و محتوا",
    items: [
      { label: "پست‌های من", href: POSTS_PATH, icon: "article" },
      { label: "نوشته‌ی جدید", href: NEW_POST_PATH, icon: "edit_square" },
      {
        label: "نظرات",
        href: DASHBOARD_COMMENTS_PATH,
        icon: "chat_bubble",
        permission: { post: ["create"] },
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
  {
    label: "مدیریت کلان",
    permission: { adminPanel: ["access"] },
    items: [{ label: "نمای کلی", href: "/dashboard/admin", icon: "dashboard" }],
  },
];

describe("findNavItemByHref", () => {
  it("finds an item inside any group", () => {
    expect(findNavItemByHref(GROUPS, POSTS_PATH)?.label).toBe("پست‌های من");
    expect(findNavItemByHref(GROUPS, "/dashboard/admin")?.label).toBe(
      "نمای کلی",
    );
  });

  it("returns null when no item has the link", () => {
    expect(findNavItemByHref(GROUPS, "/dashboard/missing")).toBeNull();
  });
});

describe("getRemainingNavGroups", () => {
  it("removes the bar links and drops a group that loses all its items", () => {
    const remaining = getRemainingNavGroups(GROUPS, [
      DASHBOARD_HOME_PATH,
      POSTS_PATH,
      NEW_POST_PATH,
      DASHBOARD_COMMENTS_PATH,
    ]);

    expect(remaining.map((group) => group.label)).toEqual([
      "حساب کاربری",
      "مدیریت کلان",
    ]);
    expect(remaining[1].permission).toEqual({ adminPanel: ["access"] });
  });

  it("keeps the rest of a partly shown group", () => {
    const remaining = getRemainingNavGroups(GROUPS, [POSTS_PATH]);

    expect(remaining[0].label).toBe("نگارش و محتوا");
    expect(remaining[0].items.map((item) => item.href)).toEqual([
      NEW_POST_PATH,
      DASHBOARD_COMMENTS_PATH,
    ]);
  });

  it("does not change the input", () => {
    getRemainingNavGroups(GROUPS, [POSTS_PATH]);

    expect(GROUPS[0].items).toHaveLength(3);
  });
});

describe("getDashboardBottomNavState", () => {
  it("matches the dashboard home only on its own page", () => {
    expect(getDashboardBottomNavState("/dashboard", "/dashboard", NEW_POST_PATH)).toBe(
      "exact",
    );
    expect(
      getDashboardBottomNavState("/dashboard/posts", "/dashboard", NEW_POST_PATH),
    ).toBeNull();
  });

  it("matches a section on its page and the pages under it", () => {
    expect(
      getDashboardBottomNavState(POSTS_PATH, POSTS_PATH, NEW_POST_PATH),
    ).toBe("exact");
    expect(
      getDashboardBottomNavState("/dashboard/posts/12/edit", POSTS_PATH, NEW_POST_PATH),
    ).toBe("parent");
  });

  it("gives the new post page to the write action", () => {
    expect(getDashboardBottomNavState(NEW_POST_PATH, POSTS_PATH, NEW_POST_PATH)).toBeNull();
  });

  it("does not match a path that only shares the first letters", () => {
    expect(
      getDashboardBottomNavState("/dashboard/posts-old", POSTS_PATH, NEW_POST_PATH),
    ).toBeNull();
  });
});

describe("hasPendingWork", () => {
  it("is true when a count is above zero", () => {
    expect(hasPendingWork({ pendingPosts: 1 })).toBe(true);
    expect(hasPendingWork({ pendingComments: 2 })).toBe(true);
  });

  it("is false when the counts are zero, missing or not loaded", () => {
    expect(hasPendingWork({ pendingPosts: 0, pendingComments: 0 })).toBe(false);
    expect(hasPendingWork({})).toBe(false);
    expect(hasPendingWork(undefined)).toBe(false);
  });
});
