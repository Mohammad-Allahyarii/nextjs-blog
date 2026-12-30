import { describe, expect, it } from "vitest";

import {
  DASHBOARD_PROFILE_PATH,
  navGroups,
  type NavGroup,
} from "@/src/lib/constants/dashboard.constants";
import { AUDIT_LOG_PATH } from "@/src/lib/constants/audit-log.constants";
import {
  NEW_POST_PATH,
  POSTS_PATH,
} from "@/src/lib/constants/post-routes.constants";
import { roles, type PermissionInput, type Role } from "@/src/lib/permissions";
import {
  DASHBOARD_COMMENTS_PATH,
  DASHBOARD_HOME_PATH,
  getRemainingNavGroups,
} from "@/src/lib/utils/bottom-nav.utils";
import { filterNavGroups } from "@/src/lib/utils/nav-visibility";

const AUDIT_LOG_LABEL = "گزارش فعالیت‌ها";
const OVERVIEW_LABEL = "نمای کلی";
const PROFILE_LABEL = "تنظیمات پروفایل";
const REMOVED_HREFS = [
  "/dashboard/analytics",
  "/dashboard/admin/curation",
];
const BOTTOM_BAR_HREFS = [
  DASHBOARD_HOME_PATH,
  POSTS_PATH,
  NEW_POST_PATH,
  DASHBOARD_COMMENTS_PATH,
];

function visibleItems(canSee: (permission?: PermissionInput) => boolean) {
  return filterNavGroups(navGroups, canSee).flatMap((group) => group.items);
}

// A panel user whose role does not include auditLog:read.
const withoutAuditLogRead = (permission?: PermissionInput) =>
  permission?.auditLog === undefined;

type AuthorizeRequest = Parameters<typeof roles.user.authorize>[0];

// Mirrors the permission check the dashboard layout runs for each role.
function canSeeFor(role: Role) {
  return (permission?: PermissionInput) =>
    permission === undefined ||
    roles[role].authorize(permission as unknown as AuthorizeRequest).success;
}

function groupKey(group: NavGroup): string {
  return group.label ?? "main";
}

function visibleMap(groups: readonly NavGroup[]): Record<string, string[]> {
  return Object.fromEntries(
    groups.map((group) => [
      groupKey(group),
      group.items.map((item) => item.label),
    ]),
  );
}

function sidebarGroups(role: Role): NavGroup[] {
  const groups = filterNavGroups(navGroups, canSeeFor(role));
  return getRemainingNavGroups(groups, [DASHBOARD_PROFILE_PATH]);
}

function sheetGroups(role: Role): NavGroup[] {
  const groups = filterNavGroups(navGroups, canSeeFor(role));
  return getRemainingNavGroups(groups, BOTTOM_BAR_HREFS);
}

const VISIBLE_BY_ROLE: Record<
  Role,
  {
    sidebar: Record<string, string[]>;
    sheet: Record<string, string[]>;
  }
> = {
  user: {
    sidebar: {
      main: ["پیشخوان", "پست‌های من", "نظرات"],
    },
    sheet: {
      "حساب": [PROFILE_LABEL],
    },
  },
  moderator: {
    sidebar: {
      main: ["پیشخوان", "پست‌های من", "نظرات"],
      "محتوا": ["همه‌ی پست‌ها", "مدیریت نظرات"],
      "مدیریت": ["نمای کلی", "لیست کاربران"],
    },
    sheet: {
      "محتوا": ["همه‌ی پست‌ها", "مدیریت نظرات"],
      "مدیریت": ["نمای کلی", "لیست کاربران"],
      "حساب": [PROFILE_LABEL],
    },
  },
  editor: {
    sidebar: {
      main: ["پیشخوان", "پست‌های من", "نظرات"],
      "محتوا": [
        "همه‌ی پست‌ها",
        "مدیریت نظرات",
        "دسته‌بندی‌ها",
        "برچسب‌ها",
      ],
      "مدیریت": ["نمای کلی"],
    },
    sheet: {
      "محتوا": [
        "همه‌ی پست‌ها",
        "مدیریت نظرات",
        "دسته‌بندی‌ها",
        "برچسب‌ها",
      ],
      "مدیریت": ["نمای کلی"],
      "حساب": [PROFILE_LABEL],
    },
  },
  admin: {
    sidebar: {
      main: ["پیشخوان", "پست‌های من", "نظرات"],
      "محتوا": [
        "همه‌ی پست‌ها",
        "مدیریت نظرات",
        "دسته‌بندی‌ها",
        "برچسب‌ها",
      ],
      "مدیریت": [
        OVERVIEW_LABEL,
        "لیست کاربران",
        AUDIT_LOG_LABEL,
        "تنظیمات",
      ],
    },
    sheet: {
      "محتوا": [
        "همه‌ی پست‌ها",
        "مدیریت نظرات",
        "دسته‌بندی‌ها",
        "برچسب‌ها",
      ],
      "مدیریت": [
        OVERVIEW_LABEL,
        "لیست کاربران",
        AUDIT_LOG_LABEL,
        "تنظیمات",
      ],
      "حساب": [PROFILE_LABEL],
    },
  },
};

describe("filterNavGroups", () => {
  it("shows the audit log item to a user with auditLog:read", () => {
    const item = visibleItems(() => true).find(
      (entry) => entry.href === AUDIT_LOG_PATH,
    );

    expect(item?.label).toBe(AUDIT_LOG_LABEL);
    expect(item?.permission).toEqual({ auditLog: ["read"] });
  });

  it("hides the audit log item from a user without auditLog:read", () => {
    const labels = visibleItems(withoutAuditLogRead).map(
      (entry) => entry.label,
    );

    expect(labels).not.toContain(AUDIT_LOG_LABEL);
    // The other admin items stay visible when that permission is granted.
    expect(labels).toContain("تنظیمات");
  });

  it("drops a group whose items are all hidden", () => {
    const groups = filterNavGroups(navGroups, () => false);

    expect(groups).toEqual([]);
  });

  it("starts with an untitled group whose first row is the dashboard home", () => {
    expect(navGroups[0].label).toBeUndefined();
    expect(navGroups[0].items[0]).toMatchObject({
      label: "پیشخوان",
      href: DASHBOARD_HOME_PATH,
    });
  });

  it("puts the overview first in the management group", () => {
    const managementGroup = navGroups.find(
      (group) => group.label === "مدیریت",
    );

    expect(managementGroup?.items[0]).toEqual({
      label: OVERVIEW_LABEL,
      href: "/dashboard/admin",
      icon: "bar_chart",
    });
  });

  it("gives the overview a different icon than the dashboard home", () => {
    const home = navGroups[0].items[0];
    const overview = navGroups
      .find((group) => group.label === "مدیریت")
      ?.items[0];

    expect(home?.label).toBe("پیشخوان");
    expect(home?.icon).toBe("dashboard");
    expect(overview?.icon).toBe("bar_chart");
    expect(overview?.icon).not.toBe(home?.icon);
  });

  it("gates both admin groups behind adminPanel:access", () => {
    for (const label of ["محتوا", "مدیریت"]) {
      const group = navGroups.find((entry) => entry.label === label);

      expect(group?.permission).toEqual({ adminPanel: ["access"] });
    }
  });

  it("hides the overview from a user without adminPanel:access", () => {
    const labels = filterNavGroups(navGroups, (permission) =>
      permission?.adminPanel === undefined,
    ).flatMap((group) => group.items.map((item) => item.label));

    expect(labels).not.toContain(OVERVIEW_LABEL);
  });

  it("keeps no dead dashboard href and no new-post row", () => {
    const hrefs = navGroups.flatMap((group) =>
      group.items.map((item) => item.href),
    );

    for (const href of REMOVED_HREFS) {
      expect(hrefs).not.toContain(href);
    }

    expect(hrefs).toContain("/dashboard/admin");
    expect(hrefs).toContain(DASHBOARD_HOME_PATH);
    expect(hrefs).not.toContain(NEW_POST_PATH);
    expect(hrefs).not.toContain("/dashboard/notifications");
  });

  it("keeps badges only on the two pending queues", () => {
    const badged = navGroups
      .flatMap((group) => group.items)
      .filter((item) => item.badge !== undefined);

    expect(badged.map((item) => [item.href, item.badge])).toEqual([
      ["/dashboard/admin/posts", "pendingPosts"],
      ["/dashboard/admin/comments", "pendingComments"],
    ]);
  });
});

describe("visible groups per role", () => {
  for (const role of Object.keys(VISIBLE_BY_ROLE) as Role[]) {
    it(`shows the expected sidebar groups for ${role}`, () => {
      expect(visibleMap(sidebarGroups(role))).toEqual(
        VISIBLE_BY_ROLE[role].sidebar,
      );
    });

    it(`shows the expected more sheet groups for ${role}`, () => {
      expect(visibleMap(sheetGroups(role))).toEqual(
        VISIBLE_BY_ROLE[role].sheet,
      );
    });
  }

  it("never shows profile settings as a sidebar row", () => {
    for (const role of Object.keys(VISIBLE_BY_ROLE) as Role[]) {
      const hrefs = sidebarGroups(role).flatMap((group) =>
        group.items.map((item) => item.href),
      );

      expect(hrefs).not.toContain(DASHBOARD_PROFILE_PATH);
    }
  });

  it("gives a plain user a non-empty more sheet", () => {
    const groups = sheetGroups("user");

    expect(groups).toHaveLength(1);
    expect(groups[0].label).toBe("حساب");
    expect(groups[0].items.map((item) => item.label)).toEqual([
      PROFILE_LABEL,
    ]);
  });
});
