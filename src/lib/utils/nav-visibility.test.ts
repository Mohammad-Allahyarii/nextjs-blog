import { describe, expect, it } from "vitest";

import { navGroups } from "@/src/lib/constants/dashboard.constants";
import { AUDIT_LOG_PATH } from "@/src/lib/constants/audit-log.constants";
import type { PermissionInput } from "@/src/lib/permissions";
import { filterNavGroups } from "@/src/lib/utils/nav-visibility";

const AUDIT_LOG_LABEL = "گزارش فعالیت‌ها";

function visibleItems(canSee: (permission?: PermissionInput) => boolean) {
  return filterNavGroups(navGroups, canSee).flatMap((group) => group.items);
}

// A panel user whose role does not include auditLog:read.
const withoutAuditLogRead = (permission?: PermissionInput) =>
  permission?.auditLog === undefined;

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
});
