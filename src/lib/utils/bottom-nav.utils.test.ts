import { describe, expect, it } from "vitest";

import type { NavGroup } from "@/src/lib/constants/dashboard.constants";
import {
  DASHBOARD_COMMENTS_PATH,
  DASHBOARD_HOME_PATH,
  findNavItemByHref,
  getBottomNavIndicatorKey,
  getBottomNavIndicatorKeyframes,
  getDashboardBottomNavState,
  getRemainingNavGroups,
  hasPendingWork,
  isPlainBottomNavClick,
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

describe("getBottomNavIndicatorKey", () => {
  const ITEMS = [
    { key: "home" },
    { key: "posts", active: true },
    { key: "write", primary: true },
    { key: "more" },
  ];

  it("uses the active route item by default", () => {
    expect(getBottomNavIndicatorKey(ITEMS, null)).toBe("posts");
  });

  it("lets an optimistic tap move ahead of the route", () => {
    expect(getBottomNavIndicatorKey(ITEMS, "home")).toBe("home");
  });

  it("returns no key when the route or tap targets the primary action", () => {
    expect(
      getBottomNavIndicatorKey(
        [{ key: "write", primary: true, active: true }],
        null,
      ),
    ).toBeNull();
    expect(getBottomNavIndicatorKey(ITEMS, "write")).toBeNull();
  });

  it("falls back to the route when the optimistic key is gone", () => {
    expect(getBottomNavIndicatorKey(ITEMS, "missing")).toBe("posts");
  });

  it("returns no key for a page with no bar owner", () => {
    expect(getBottomNavIndicatorKey([{ key: "home" }, { key: "more" }], null)).toBeNull();
  });
});

describe("getBottomNavIndicatorKeyframes", () => {
  it("moves the leading right edge first when the target is to the right", () => {
    const frames = getBottomNavIndicatorKeyframes(
      { x: 10, width: 50 },
      { x: 110, width: 60 },
    );

    expect(frames.x).toEqual([10, 10, 110]);
    expect(frames.width).toEqual([50, 160, 60]);
  });

  it("moves the leading left edge first when the target is to the left", () => {
    const frames = getBottomNavIndicatorKeyframes(
      { x: 110, width: 60 },
      { x: 10, width: 50 },
    );

    expect(frames.x).toEqual([110, 10, 10]);
    expect(frames.width).toEqual([60, 160, 50]);
  });

  it("continues from the current in-flight box on a rapid tap", () => {
    const frames = getBottomNavIndicatorKeyframes(
      { x: 55, width: 70 },
      { x: 180, width: 40 },
    );

    expect(frames.x[0]).toBe(55);
    expect(frames.width[0]).toBe(70);
    expect(frames.x[2]).toBe(180);
    expect(frames.width[2]).toBe(40);
  });
});

describe("isPlainBottomNavClick", () => {
  const click = {
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
  };

  it("accepts an unmodified left click", () => {
    expect(isPlainBottomNavClick(click)).toBe(true);
  });

  it.each([
    { metaKey: true },
    { ctrlKey: true },
    { shiftKey: true },
    { altKey: true },
    { button: 1 },
    { defaultPrevented: true },
  ])("ignores a modified click: %j", (override) => {
    expect(isPlainBottomNavClick({ ...click, ...override })).toBe(false);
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
